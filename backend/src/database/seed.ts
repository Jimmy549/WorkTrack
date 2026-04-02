/**
 * seed.ts
 * ────────
 * Database seeder for WorkTrackPro.
 *
 * Creates a demo company, admin user, manager, two employees, two projects,
 * and sample tasks so you can test the API immediately.
 *
 * Usage (from backend/ directory):
 *   npx ts-node src/database/seed.ts
 *
 * ⚠️  WARNING: This will INSERT data. Do NOT run on a production database.
 *
 * Prerequisites:
 *   - MongoDB running locally OR MONGODB_URI set in .env
 *   - pnpm install already run
 */

import * as mongoose from 'mongoose';
import { hash } from 'bcrypt';
import * as dotenv from 'dotenv';

dotenv.config();

// ── MongoDB URI ────────────────────────────────────────────────────────────
const MONGODB_URI =
  process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017/worktrackpro';

// ── Inline Schemas (avoids importing NestJS DI here) ──────────────────────
const UserSchema = new mongoose.Schema(
  {
    fullName: String,
    email: { type: String, unique: true, lowercase: true },
    passwordHash: { type: String, select: false },
    role: { type: String, enum: ['admin', 'manager', 'employee'], default: 'employee' },
    companyId: { type: mongoose.Types.ObjectId, ref: 'Company' },
    isActive: { type: Boolean, default: true },
    avatarUrl: { type: String, default: null },
  },
  { timestamps: true, collection: 'users' },
);

const CompanySchema = new mongoose.Schema(
  {
    name: String,
    ownerUserId: { type: mongoose.Types.ObjectId, ref: 'User' },
    logoUrl: { type: String, default: null },
    plan: { type: String, enum: ['free', 'pro', 'enterprise'], default: 'free' },
  },
  { timestamps: true, collection: 'companies' },
);

const TeamSchema = new mongoose.Schema(
  {
    name: String,
    companyId: { type: mongoose.Types.ObjectId, ref: 'Company' },
    managerUserId: { type: mongoose.Types.ObjectId, ref: 'User' },
    memberUserIds: [{ type: mongoose.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true, collection: 'teams' },
);

const ProjectSchema = new mongoose.Schema(
  {
    name: String,
    description: String,
    companyId: { type: mongoose.Types.ObjectId, ref: 'Company' },
    color: { type: String, default: '#6366f1' },
    status: { type: String, enum: ['active', 'completed', 'archived'], default: 'active' },
  },
  { timestamps: true, collection: 'projects' },
);

const TaskSchema = new mongoose.Schema(
  {
    title: String,
    description: String,
    projectId: { type: mongoose.Types.ObjectId, ref: 'Project' },
    assigneeUserId: { type: mongoose.Types.ObjectId, ref: 'User' },
    status: { type: String, enum: ['todo', 'in-progress', 'review', 'done'], default: 'todo' },
    priority: { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },
    estimatedHours: Number,
  },
  { timestamps: true, collection: 'tasks' },
);

// ── Models ─────────────────────────────────────────────────────────────────
const User = mongoose.model('User', UserSchema);
const Company = mongoose.model('Company', CompanySchema);
const Team = mongoose.model('Team', TeamSchema);
const Project = mongoose.model('Project', ProjectSchema);
const Task = mongoose.model('Task', TaskSchema);

// ── Seed Data ──────────────────────────────────────────────────────────────
async function seed() {
  console.log(`\n🌱  Connecting to: ${MONGODB_URI}\n`);
  await mongoose.connect(MONGODB_URI);

  // Clear existing seed data (by email) to allow re-runs
  const seedEmails = [
    'admin@worktrackpro.demo',
    'manager@worktrackpro.demo',
    'alice@worktrackpro.demo',
    'bob@worktrackpro.demo',
  ];
  await User.deleteMany({ email: { $in: seedEmails } });

  // ── 1. Company ─────────────────────────────────────────────────────────
  let company = await Company.findOne({ name: 'WorkTrackPro Demo Co.' });
  if (!company) {
    company = await Company.create({
      name: 'WorkTrackPro Demo Co.',
      plan: 'pro',
    });
  }
  console.log(`✅  Company: ${company.name} (${company._id})`);

  // ── 2. Users ────────────────────────────────────────────────────────────
  const PASSWORD = await hash('Password123!', 12);

  const admin = await User.create({
    fullName: 'Admin User',
    email: 'admin@worktrackpro.demo',
    passwordHash: PASSWORD,
    role: 'admin',
    companyId: company._id,
    isActive: true,
  });

  const manager = await User.create({
    fullName: 'Manager User',
    email: 'manager@worktrackpro.demo',
    passwordHash: PASSWORD,
    role: 'manager',
    companyId: company._id,
    isActive: true,
  });

  const alice = await User.create({
    fullName: 'Alice Johnson',
    email: 'alice@worktrackpro.demo',
    passwordHash: PASSWORD,
    role: 'employee',
    companyId: company._id,
    isActive: true,
  });

  const bob = await User.create({
    fullName: 'Bob Smith',
    email: 'bob@worktrackpro.demo',
    passwordHash: PASSWORD,
    role: 'employee',
    companyId: company._id,
    isActive: true,
  });

  // Patch company ownerUserId
  await Company.findByIdAndUpdate(company._id, { ownerUserId: admin._id });
  console.log(`✅  Users created: admin, manager, alice, bob`);

  // ── 3. Team ─────────────────────────────────────────────────────────────
  const team = await Team.create({
    name: 'Development Team',
    companyId: company._id,
    managerUserId: manager._id,
    memberUserIds: [alice._id, bob._id],
  });
  console.log(`✅  Team: ${team.name} (${team._id})`);

  // ── 4. Projects ─────────────────────────────────────────────────────────
  const projectA = await Project.create({
    name: 'WorkTrackPro Web App',
    description: 'Main SaaS web application',
    companyId: company._id,
    color: '#6366f1',
    status: 'active',
  });

  const projectB = await Project.create({
    name: 'Desktop Agent',
    description: 'Electron desktop monitoring app',
    companyId: company._id,
    color: '#10b981',
    status: 'active',
  });
  console.log(`✅  Projects: ${projectA.name}, ${projectB.name}`);

  // ── 5. Tasks ─────────────────────────────────────────────────────────────
  await Task.insertMany([
    {
      title: 'Set up Next.js frontend',
      description: 'Scaffold the frontend project',
      projectId: projectA._id,
      assigneeUserId: alice._id,
      status: 'in-progress',
      priority: 'high',
      estimatedHours: 8,
    },
    {
      title: 'Implement time tracking UI',
      description: 'Timer component with start/stop',
      projectId: projectA._id,
      assigneeUserId: alice._id,
      status: 'todo',
      priority: 'high',
      estimatedHours: 6,
    },
    {
      title: 'Build screenshot capture module',
      description: 'Electron screenshot via Jimp',
      projectId: projectB._id,
      assigneeUserId: bob._id,
      status: 'in-progress',
      priority: 'urgent',
      estimatedHours: 10,
    },
    {
      title: 'Idle time detection',
      description: 'Track idle using iohook',
      projectId: projectB._id,
      assigneeUserId: bob._id,
      status: 'todo',
      priority: 'medium',
      estimatedHours: 5,
    },
  ]);
  console.log(`✅  Tasks seeded`);

  // ── Summary ───────────────────────────────────────────────────────────────
  console.log(`
╔══════════════════════════════════════════════╗
║         🎉  Seed Completed Successfully!      ║
╠══════════════════════════════════════════════╣
║  Company  : WorkTrackPro Demo Co.             ║
║  Password : Password123!  (all users)         ║
╠══════════════════════════════════════════════╣
║  admin@worktrackpro.demo   → admin            ║
║  manager@worktrackpro.demo → manager          ║
║  alice@worktrackpro.demo   → employee         ║
║  bob@worktrackpro.demo     → employee         ║
╚══════════════════════════════════════════════╝
`);

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('❌  Seed failed:', err);
  process.exit(1);
});
