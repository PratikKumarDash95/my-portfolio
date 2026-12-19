import dotenv from 'dotenv';
import { connectDB, getDBStatus } from './config/db.js';
import SiteConfig from './models/SiteConfig.js';
import Project from './models/Project.js';
import Certification from './models/Certification.js';
import {
  defaultSiteConfig,
  defaultProjects,
  defaultCertifications,
} from './data/seedData.js';
import { ensureAdminFromEnv } from './routes/auth.js';

dotenv.config();

async function seed() {
  await connectDB();
  if (!getDBStatus()) {
    console.error('[Seed] Cannot seed: MongoDB is not connected.');
    process.exit(1);
  }

  await SiteConfig.findOneAndUpdate(
    { key: 'main' },
    { $set: defaultSiteConfig },
    { upsert: true, new: true }
  );

  await Project.deleteMany({});
  await Project.insertMany(defaultProjects);

  await Certification.deleteMany({});
  await Certification.insertMany(defaultCertifications);

  await ensureAdminFromEnv();

  console.log(
    `[Seed] Synced SiteConfig, ${defaultProjects.length} projects, and ${defaultCertifications.length} certifications.`
  );
  process.exit(0);
}

seed().catch((err) => {
  console.error('[Seed] Error:', err);
  process.exit(1);
});
