import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import dns from 'dns';
import mongoose from 'mongoose';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from backend/.env, anchored to this project root.
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

// Configure DNS servers from .env (same convention as backend/config/db.js)
const DNS_SERVERS = String(process.env.DNS_SERVERS || '8.8.8.8,1.1.1.1')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

if (DNS_SERVERS.length > 0) {
  try {
    dns.setServers(DNS_SERVERS);
    console.log(`[MIGRATE] Using DNS servers: ${DNS_SERVERS.join(', ')}`);
  } catch (err) {
    console.warn(`[MIGRATE] Failed to set DNS servers: ${err.message}`);
  }
}

const TARGET_USER_ID = '6b2635d5952895f9905498e1';
const SOURCE_DB = 'test';
const DEST_DB = 'ace_associates';
const COLLECTION = 'users';

const buildUriForDb = (uri, dbName) => {
  const uriStr = String(uri);
  const queryStart = uriStr.indexOf('?');
  const base = queryStart === -1 ? uriStr : uriStr.slice(0, queryStart);
  const query = queryStart === -1 ? '' : uriStr.slice(queryStart);
  const lastSlash = base.lastIndexOf('/');
  const baseWithoutDb = lastSlash === -1 ? base : base.slice(0, lastSlash + 1);
  return `${baseWithoutDb}${dbName}${query}`;
};

const redactUri = (uri) => String(uri || '').replace(/\/\/([^:/\s]+):([^@/\s]+)@/g, '//***:***@');

const runMigration = async () => {
  const MONGO_URI = process.env.MONGO_URI;

  if (!MONGO_URI || !MONGO_URI.includes('mongodb+srv://')) {
    console.error('[MIGRATE] MONGO_URI is not configured.');
    process.exit(1);
  }

  console.log(`[MIGRATE] Migrating admin account from ${SOURCE_DB}.${COLLECTION} to ${DEST_DB}.${COLLECTION}`);
  console.log(`[MIGRATE] Target user ID: ${TARGET_USER_ID}`);

  const sourceUri = buildUriForDb(MONGO_URI, SOURCE_DB);
  const destUri = buildUriForDb(MONGO_URI, DEST_DB);

  console.log(`[MIGRATE] Source: ${redactUri(sourceUri)}`);
  console.log(`[MIGRATE] Destination: ${redactUri(destUri)}`);

  const sourceConn = mongoose.createConnection(sourceUri, {
    serverSelectionTimeoutMS: 8000,
  });
  const destConn = mongoose.createConnection(destUri, {
    serverSelectionTimeoutMS: 8000,
  });

  try {
    await sourceConn.asPromise();
    await destConn.asPromise();

    // Read source document
    const SourceUser = sourceConn.model(
      'User',
      new mongoose.Schema(
        {
          email: { type: String },
          passwordHash: { type: String },
          role: { type: String },
          isActive: { type: Boolean },
          name: { type: String },
          createdAt: { type: Date },
          updatedAt: { type: Date },
        },
        { collection: COLLECTION, versionKey: false }
      )
    );

    const sourceDoc = await SourceUser.findById(TARGET_USER_ID).lean();

    if (!sourceDoc) {
      console.error(`[MIGRATE] ERROR: No document found in ${SOURCE_DB}.${COLLECTION} with _id ${TARGET_USER_ID}`);
      process.exit(1);
    }

    // Verify role and active status
    if (sourceDoc.role !== 'admin') {
      console.error(`[MIGRATE] ERROR: Document role is "${sourceDoc.role}", expected "admin". Aborting.`);
      process.exit(1);
    }

    if (sourceDoc.isActive !== true) {
      console.error(`[MIGRATE] ERROR: Document isActive is "${sourceDoc.isActive}", expected true. Aborting.`);
      process.exit(1);
    }

    console.log(`[MIGRATE] Source document verified:`);
    console.log(`[MIGRATE]   _id: ${sourceDoc._id}`);
    console.log(`[MIGRATE]   email: ${sourceDoc.email}`);
    console.log(`[MIGRATE]   role: ${sourceDoc.role}`);
    console.log(`[MIGRATE]   isActive: ${sourceDoc.isActive}`);
    console.log(`[MIGRATE]   createdAt: ${sourceDoc.createdAt}`);
    console.log(`[MIGRATE]   updatedAt: ${sourceDoc.updatedAt}`);

    // Check destination for existing document with same _id or email
    const DestUser = destConn.model(
      'User',
      new mongoose.Schema(
        {
          email: { type: String },
          passwordHash: { type: String },
          role: { type: String },
          isActive: { type: Boolean },
          name: { type: String },
          createdAt: { type: Date },
          updatedAt: { type: Date },
        },
        { collection: COLLECTION, versionKey: false }
      )
    );

    const existingById = await DestUser.findById(TARGET_USER_ID).lean();
    if (existingById) {
      console.error(`[MIGRATE] ERROR: Document with _id ${TARGET_USER_ID} already exists in ${DEST_DB}.${COLLECTION}. Aborting to avoid overwrite.`);
      process.exit(1);
    }

    const existingByEmail = await DestUser.findOne({ email: sourceDoc.email }).lean();
    if (existingByEmail) {
      console.error(`[MIGRATE] ERROR: Document with email "${sourceDoc.email}" already exists in ${DEST_DB}.${COLLECTION} (ID: ${existingByEmail._id}). Aborting to avoid duplicate.`);
      process.exit(1);
    }

    // Copy the complete document preserving all fields
    const docToInsert = {
      _id: sourceDoc._id,
      email: sourceDoc.email,
      passwordHash: sourceDoc.passwordHash,
      role: sourceDoc.role,
      isActive: sourceDoc.isActive,
      name: sourceDoc.name,
      createdAt: sourceDoc.createdAt,
      updatedAt: sourceDoc.updatedAt,
    };

    await DestUser.insertOne(docToInsert);

    console.log(`[MIGRATE] Document inserted into ${DEST_DB}.${COLLECTION}`);

    // Verify the destination document matches source for all preserved fields
    const verifyDoc = await DestUser.findById(TARGET_USER_ID).lean();

    if (!verifyDoc) {
      console.error(`[MIGRATE] ERROR: Verification failed - document not found in destination after insert.`);
      process.exit(1);
    }

    const fieldsToCompare = ['_id', 'email', 'passwordHash', 'role', 'isActive', 'name', 'createdAt', 'updatedAt'];
    let allMatch = true;

    for (const field of fieldsToCompare) {
      const sourceVal = sourceDoc[field];
      const destVal = verifyDoc[field];

      // Compare dates as ISO strings, strings as-is
      const sourceStr = sourceVal instanceof Date ? sourceVal.toISOString() : String(sourceVal);
      const destStr = destVal instanceof Date ? destVal.toISOString() : String(destVal);

      if (sourceStr !== destStr) {
        console.error(`[MIGRATE] MISMATCH on field "${field}": source="${sourceStr}" dest="${destStr}"`);
        allMatch = false;
      }
    }

    if (allMatch) {
      console.log(`[MIGRATE] VERIFICATION PASSED: All preserved fields match between source and destination.`);
      console.log(`[MIGRATE] MIGRATION SUCCESSFUL: Admin account copied from ${SOURCE_DB} to ${DEST_DB}.`);
      console.log(`[MIGRATE]   User ID: ${verifyDoc._id}`);
      console.log(`[MIGRATE]   Email: ${verifyDoc.email}`);
      console.log(`[MIGRATE]   Role: ${verifyDoc.role}`);
      console.log(`[MIGRATE]   Active: ${verifyDoc.isActive}`);
      console.log(`[MIGRATE]   Created: ${verifyDoc.createdAt}`);
      console.log(`[MIGRATE]   Updated: ${verifyDoc.updatedAt}`);
      console.log(`[MIGRATE] Original document in ${SOURCE_DB}.${COLLECTION} preserved as backup.`);
    } else {
      console.error(`[MIGRATE] VERIFICATION FAILED: Some fields do not match. Review before proceeding.`);
      process.exit(1);
    }
  } catch (err) {
    console.error(`[MIGRATE] FATAL ERROR: ${err.message}`);
    process.exit(1);
  } finally {
    await sourceConn.close();
    await destConn.close();
    mongoose.disconnect();
  }
};

runMigration();
