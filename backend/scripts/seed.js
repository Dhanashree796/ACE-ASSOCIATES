import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDB, disconnectDB } from '../config/db.js';
import User from '../models/User.js';
import JobOpening from '../models/JobOpening.js';
import { hashPassword } from '../services/authService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const requiredEnv = (label, value, fallback) => {
  const val = value || fallback;
  if (!val || String(val).trim() === '') {
    console.error(`[Seed] ${label} is not configured.`);
    process.exit(1);
  }
  return String(val).trim();
};

const SAMPLE_OPENINGS = [
  {
    title: 'CNC Service & Retrofitting Engineer',
    department: 'Field Engineering',
    location: 'Kolhapur, Maharashtra',
    type: 'Full-time',
    summary:
      'CNC commissioning, troubleshooting, and retrofitting support for special purpose machines and legacy equipment.',
    description:
      'Responsible for on-site CNC machine commissioning, preventive maintenance, troubleshooting electrical and mechanical faults, and retrofitting legacy CNC machines with modern controllers.',
    responsibilities: [
      'Commission and retrofit special purpose CNC machines',
      'Diagnose and repair CNC electrical and mechanical faults',
      'Perform preventive maintenance and alignment checks',
      'Coordinate with clients and workshop team',
    ],
    requirements: [
      'Diploma or degree in Mechanical / Electrical / Electronics Engineering',
      '2+ years experience with CNC machines and retrofitting',
      'Knowledge of PLC, servo drives, and control panels',
      'Willingness to travel to client sites',
    ],
    isActive: true,
    isFeatured: true,
  },
  {
    title: 'PLC & Electrical Automation Engineer',
    department: 'Controls & Software',
    location: 'Kolhapur, Maharashtra',
    type: 'Full-time',
    summary:
      'PLC programming, control panel design, and industrial commissioning for automation projects.',
    description:
      'Design and program PLC control panels, wire field devices, configure HMIs, and commission industrial automation systems for CNC and special purpose machines.',
    responsibilities: [
      'Develop PLC ladder logic and control programs',
      'Design and assemble control panels',
      'Configure HMI screens and operator interfaces',
      'Commission automation systems on-site',
    ],
    requirements: [
      'Diploma or degree in Electrical / Electronics / Instrumentation Engineering',
      'Experience with PLC programming (Siemens, FANUC, FAGOR, or similar)',
      'Knowledge of electrical panel wiring and switchgear',
      'Familiarity with HMI and VFD configuration',
    ],
    isActive: true,
    isFeatured: true,
  },
  {
    title: 'Mechanical Design Engineer (CNC)',
    department: 'Design & Engineering',
    location: 'Kolhapur, Maharashtra',
    type: 'Full-time',
    summary:
      'Design special purpose CNC machines, fixtures, and mechanical components for industrial automation.',
    description:
      'Create 3D models and 2D drawings for special purpose machines, CNC fixtures, and mechanical assemblies using CAD tools. Support prototyping and production.',
    responsibilities: [
      'Model special purpose CNC machines and components in CAD',
      'Produce manufacturing drawings and BOMs',
      'Support prototyping, assembly, and testing',
      'Collaborate with electrical and software teams',
    ],
    requirements: [
      'Degree in Mechanical Engineering',
      'Proficiency in SolidWorks, AutoCAD, or similar CAD software',
      'Knowledge of GD&T and machining processes',
      'Experience designing machine fixtures and jigs',
    ],
    isActive: true,
    isFeatured: false,
  },
];

const seedAdmin = async () => {
  const name = requiredEnv('ADMIN_NAME', process.env.ADMIN_NAME, 'ACE Admin');
  const email = requiredEnv(
    'ADMIN_EMAIL',
    process.env.ADMIN_EMAIL,
    'dhanashreegawai787@gmail.com'
  ).toLowerCase();
  const password = requiredEnv(
    'ADMIN_PASSWORD',
    process.env.ADMIN_PASSWORD,
    'AceAdmin@1234'
  );

  if (!EMAIL_RE.test(email)) {
    console.error(`[Seed] ADMIN_EMAIL "${email}" is not valid.`);
    process.exit(1);
  }
  if (password.length < 8) {
    console.error('[Seed] ADMIN_PASSWORD must be at least 8 characters.');
    process.exit(1);
  }

  const existing = await User.findOne({ email });
  if (existing) {
    console.log(`[Seed] Admin already exists: ${email}`);
    return existing;
  }

  const passwordHash = await hashPassword(password);
  const admin = await User.create({
    name,
    email,
    passwordHash,
    role: 'admin',
    isActive: true,
  });
  console.log(`[Seed] Admin created: ${admin.email} (id: ${admin._id})`);
  return admin;
};

const seedOpenings = async () => {
  const count = await JobOpening.countDocuments({});
  if (count > 0) {
    console.log(`[Seed] ${count} job openings already exist. Skipping.`);
    return;
  }

  const created = await JobOpening.insertMany(SAMPLE_OPENINGS);
  console.log(`[Seed] Created ${created.length} job openings:`);
  for (const o of created) {
    console.log(`[Seed]   - ${o.title} (${o.location})`);
  }
};

const runSeed = async () => {
  const dbResult = await connectDB();
  if (!dbResult.connected) {
    console.error(`[Seed] Cannot connect to database: ${dbResult.reason}`);
    process.exit(1);
  }

  try {
    await seedAdmin();
    await seedOpenings();
    console.log('[Seed] Seeding complete.');
  } finally {
    await disconnectDB();
  }
};

runSeed().catch((err) => {
  console.error(`[Seed] Failed: ${err.message}`);
  process.exit(1);
});
