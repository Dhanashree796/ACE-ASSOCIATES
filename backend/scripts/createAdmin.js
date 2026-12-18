import { connectDB, disconnectDB } from '../config/db.js';
import User from '../models/User.js';
import { hashPassword } from '../services/authService.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const provisionAdmin = async () => {
  const name = process.env.ADMIN_NAME?.trim();
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!name || name.length < 2) {
    console.error('[Provision] ADMIN_NAME environment variable is required (min 2 chars).');
    process.exit(1);
  }

  if (!email || !EMAIL_RE.test(email)) {
    console.error('[Provision] Valid ADMIN_EMAIL environment variable is required.');
    process.exit(1);
  }

  if (!password || password.length < 8) {
    console.error(
      '[Provision] ADMIN_PASSWORD environment variable is required (min 8 characters).'
    );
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
