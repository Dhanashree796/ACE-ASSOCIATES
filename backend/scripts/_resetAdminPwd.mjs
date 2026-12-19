import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDB, disconnectDB } from '../config/db.js';
import User from '../models/User.js';
import { hashPassword } from '../services/authService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

const run = async () => {
  const email = (process.env.ADMIN_EMAIL || 'dhanashreegawai787@gmail.com').toLowerCase();
  const password = process.env.ADMIN_PASSWORD || 'AceAdmin@1234';
  const db = await connectDB();
  if (!db.connected) { console.error(db.reason); process.exit(1); }
  try {
    const user = await User.findOne({ email });
    if (!user) { console.error('No admin found for ' + email); process.exit(1); }
    user.passwordHash = await hashPassword(password);
    await user.save();
    console.log('Password reset for ' + email + ' (id: ' + user._id + ')');
  } finally {
    await disconnectDB();
  }
};
run().catch(e => { console.error(e.message); process.exit(1); });
