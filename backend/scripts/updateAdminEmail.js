import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDB, disconnectDB } from '../config/db.js';
import User from '../models/User.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from backend/.env, anchored to this project root
// so the script works regardless of the current working directory.
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const requiredEnv = (label, value) => {
  if (!value || String(value).trim() === '') {
    console.error(`[Update Admin Email] ${label} environment variable is required.`);
    process.exit(1);
  }
  return String(value).trim();
};

const updateAdminEmail = async () => {
  const oldEmail = requiredEnv('OLD_ADMIN_EMAIL', process.env.OLD_ADMIN_EMAIL)
    .toLowerCase();

  if (!EMAIL_RE.test(oldEmail)) {
    console.error('[Update Admin Email] OLD_ADMIN_EMAIL must be a valid email address.');
    process.exit(1);
  }

  const newEmail = requiredEnv('NEW_ADMIN_EMAIL', process.env.NEW_ADMIN_EMAIL)
    .toLowerCase();

  if (!EMAIL_RE.test(newEmail)) {
    console.error('[Update Admin Email] NEW_ADMIN_EMAIL must be a valid email address.');
    process.exit(1);
  }

  if (oldEmail === newEmail) {
    console.error('[Update Admin Email] OLD_ADMIN_EMAIL and NEW_ADMIN_EMAIL are the same. No update needed.');
    process.exit(1);
  }

  const dbResult = await connectDB();
  if (!dbResult.connected) {
    console.error(`[Update Admin Email] Cannot connect to database: ${dbResult.reason}`);
    process.exit(1);
  }

  try {
    const existing = await User.findOne({ email: oldEmail });

    if (!existing) {
      console.error(`[Update Admin Email] No administrator account found for ${oldEmail}.`);
      return;
    }

    if (existing.role !== 'admin') {
      console.error(`[Update Admin Email] Account for ${oldEmail} does not have admin role.`);
      return;
    }

    const alreadyTaken = await User.findOne({ email: newEmail });
    if (alreadyTaken && alreadyTaken._id.toString() !== existing._id.toString()) {
      console.error(`[Update Admin Email] The email ${newEmail} is already registered to another account.`);
      return;
    }

    existing.email = newEmail;
    await existing.save();

    console.log(`[Update Admin Email] Administrator email updated successfully.`);
    console.log(`[Update Admin Email] User ID: ${existing._id}`);
    console.log(`[Update Admin Email] Updated email: ${existing.email}`);
  } finally {
    await disconnectDB();
  }
};

updateAdminEmail().catch((err) => {
  console.error(`[Update Admin Email] Failed: ${err.message}`);
  process.exit(1);
});
