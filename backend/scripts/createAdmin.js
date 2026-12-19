import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDB, disconnectDB } from '../config/db.js';
import User from '../models/User.js';
import { hashPassword } from '../services/authService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from backend/.env, anchored to this project root
// so the script works regardless of the current working directory.
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const requiredEnv = (label, value) => {
  if (!value || String(value).trim() === '') {
    console.error(`[Provision] ${label} environment variable is required.`);
    process.exit(1);
  }
  return String(value).trim();
};

const provisionAdmin = async () => {
  const name = requiredEnv('ADMIN_NAME', process.env.ADMIN_NAME);

  if (name.length < 2) {
    console.error('[Provision] ADMIN_NAME must be at least 2 characters.');
    process.exit(1);
  }

  const email = requiredEnv('ADMIN_EMAIL', process.env.ADMIN_EMAIL).toLowerCase();

  if (!EMAIL_RE.test(email)) {
    console.error('[Provision] ADMIN_EMAIL must be a valid email address.');
    process.exit(1);
  }

  const password = requiredEnv('ADMIN_PASSWORD', process.env.ADMIN_PASSWORD);

  if (password.length < 8) {
    console.error('[Provision] ADMIN_PASSWORD must be at least 8 characters.');
    process.exit(1);
  }

  const dbResult = await connectDB();
  if (!dbResult.connected) {
    console.error(`[Provision] Cannot connect to database: ${dbResult.reason}`);
    process.exit(1);
  }

  try {
    const existing = await User.findOne({ email });
    if (existing) {
      console.log(`[Provision] Admin account already exists for ${email}. No changes made.`);
      return;
    }

    const passwordHash = await hashPassword(password);
    const admin = await User.create({
      name,
      email,
      passwordHash,
      role: 'admin',
      isActive: true,
    });

    console.log(`[Provision] Initial admin created: ${admin.email} (id: ${admin._id})`);
  } finally {
    await disconnectDB();
  }
};

provisionAdmin().catch((err) => {
  console.error(`[Provision] Failed: ${err.message}`);
  process.exit(1);
});
