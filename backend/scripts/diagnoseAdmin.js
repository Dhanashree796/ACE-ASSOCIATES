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
    console.log(`[DIAG] Using DNS servers: ${DNS_SERVERS.join(', ')}`);
  } catch (err) {
    console.warn(`[DIAG] Failed to set DNS servers: ${err.message}`);
  }
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const MONGO_URI = process.env.MONGO_URI;
const OLD_EMAIL = String(process.env.OLD_ADMIN_EMAIL || '').trim().toLowerCase();

if (!MONGO_URI || !MONGO_URI.includes('mongodb+srv://')) {
  console.error('[DIAG] MONGO_URI is not configured.');
  process.exit(1);
}

if (!EMAIL_RE.test(OLD_EMAIL)) {
  console.error(`[DIAG] OLD_ADMIN_EMAIL "${OLD_EMAIL}" is not a valid email.`);
  process.exit(1);
}

const redactUri = (uri) => String(uri || '').replace(/\/\/([^:/\s]+):([^@/\s]+)@/g, '//***:***@');

const buildUriForDb = (uri, dbName) => {
  const uriStr = String(uri);
  const queryStart = uriStr.indexOf('?');
  const base = queryStart === -1 ? uriStr : uriStr.slice(0, queryStart);
  const query = queryStart === -1 ? '' : uriStr.slice(queryStart);
  // Replace the last path segment (database name) with the target dbName
  const lastSlash = base.lastIndexOf('/');
  const baseWithoutDb = lastSlash === -1 ? base : base.slice(0, lastSlash + 1);
  return `${baseWithoutDb}${dbName}${query}`;
};

const checkDatabase = async (dbName, emailToFind) => {
  const uri = buildUriForDb(MONGO_URI, dbName);
  console.log(`\n[DIAG] Checking database: ${dbName}`);
  console.log(`[DIAG] Connection: ${redactUri(uri)}`);

  const conn = mongoose.createConnection(uri, {
    serverSelectionTimeoutMS: 8000,
  });

  try {
    await conn.asPromise();

    const User = conn.model(
      'User',
      new mongoose.Schema(
        {
          email: { type: String, lowercase: true, trim: true },
          role: { type: String },
          isActive: { type: Boolean },
          createdAt: { type: Date },
          updatedAt: { type: Date },
        },
        { collection: 'users', versionKey: false }
      )
    );

    const byEmail = await User.findOne({ email: emailToFind }).select(
      '_id email role isActive createdAt updatedAt'
    );

    const allAdmins = await User.find({ role: 'admin' }).select(
      '_id email role isActive createdAt updatedAt'
    );

    console.log(`[DIAG] Database "${dbName}":`);
    console.log(`[DIAG]   Admin accounts found: ${allAdmins.length}`);

    if (allAdmins.length > 0) {
      for (const admin of allAdmins) {
        console.log(
          `[DIAG]   - User ID: ${admin._id} | Email: ${admin.email} | Role: ${admin.role} | Active: ${admin.isActive} | Created: ${admin.createdAt}`
        );
      }
    }

    if (byEmail) {
      console.log(
        `[DIAG]   *** TARGET EMAIL FOUND *** Email: ${byEmail.email} | Role: ${byEmail.role} | Active: ${byEmail.isActive} | User ID: ${byEmail._id}`
      );
    } else {
      console.log(`[DIAG]   Target email "${emailToFind}" NOT found in "${dbName}".`);
    }

    return { dbName, found: Boolean(byEmail), user: byEmail, allAdmins };
  } catch (err) {
    console.error(`[DIAG] Error checking "${dbName}": ${err.message}`);
    return { dbName, error: err.message };
  } finally {
    await conn.close();
  }
};

const runDiagnostic = async () => {
  console.log(`[DIAG] Target email to find: ${OLD_EMAIL}`);
  console.log(`[DIAG] Collection name: users`);

  const results = [];

  results.push(await checkDatabase('ace_associates', OLD_EMAIL));
  results.push(await checkDatabase('test', OLD_EMAIL));

  console.log('\n[DIAG] SUMMARY:');
  for (const r of results) {
    if (r.error) {
      console.log(`[DIAG]   ${r.dbName}: ERROR - ${r.error}`);
    } else if (r.found) {
      console.log(
        `[DIAG]   ${r.dbName}: ADMIN FOUND - ${r.user.email} (ID: ${r.user._id}, Role: ${r.user.role}, Active: ${r.user.isActive})`
      );
    } else {
      console.log(`[DIAG]   ${r.dbName}: No admin account with target email.`);
    }
  }

  mongoose.disconnect();
};

runDiagnostic().catch((err) => {
  console.error(`[DIAG] Fatal: ${err.message}`);
  process.exit(1);
});
