import dotenv from 'dotenv';
import { connectDB, getDBStatus } from './config/db.js';
import Project from './models/Project.js';
import Certification from './models/Certification.js';
import { defaultProjects, defaultCertifications } from './data/seedData.js';

dotenv.config();

async function seed() {
  await connectDB();
  if (!getDBStatus()) {
    console.error('[Seed] Cannot seed: MongoDB is not connected.');
    process.exit(1);
  }

  await Project.deleteMany({});
  await Project.insertMany(defaultProjects);

  await Certification.deleteMany({});
  await Certification.insertMany(defaultCertifications);

  console.log(`[Seed] Inserted ${defaultProjects.length} projects and ${defaultCertifications.length} certifications.`);
  process.exit(0);
}

seed().catch((err) => {
  console.error('[Seed] Error:', err);
  process.exit(1);
});
