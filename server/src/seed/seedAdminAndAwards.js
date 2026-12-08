require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Award = require('../models/Award');

const sampleAwards = [
  {
    title: 'Young Innovator of the Year',
    description:
      'Recognizing extraordinary young minds aged 8 to 17 who have built creative projects in science, technology, coding, or community problem-solving.',
    category: 'Youth Innovation',
    minimumAge: 8,
    maximumAge: 17,
    eligibilityCriteria:
      'Open to students and young creators aged 8–17 with a demonstrable project, prototype, or community initiative.',
    isActive: true,
  },
  {
    title: 'Emerging Tech Leader Award',
    description:
      'Celebrating rising technology professionals and founders who are driving impactful digital transformation and open-source innovation.',
    category: 'Technology',
    minimumAge: 18,
    maximumAge: 35,
    eligibilityCriteria:
      'Applicants must be aged 18–35 with at least 1 year of measurable contribution in software, AI, or product engineering.',
    isActive: true,
  },
  {
    title: 'Community Impact Champion',
    description:
      'Honoring individuals whose grassroots leadership, volunteering, or non-profit work has created lasting positive change in their local communities.',
    category: 'Social Impact',
    minimumAge: 12,
    maximumAge: 75,
    eligibilityCriteria:
      'Open to changemakers aged 12–75 with verifiable community service or social impact initiatives.',
    isActive: true,
  },
  {
    title: 'Creative Arts & Design Excellence',
    description:
      'Showcasing visionary artists, designers, filmmakers, and storytellers pushing the boundaries of visual and digital expression.',
    category: 'Arts & Culture',
    minimumAge: 14,
    maximumAge: 65,
    eligibilityCriteria:
      'Open to creators aged 14–65 with an active portfolio or public body of creative work.',
    isActive: true,
  },
  {
    title: 'Sustainability & Green Future Award',
    description:
      'Recognizing pioneers championing climate action, renewable energy, circular economy, and environmental conservation.',
    category: 'Sustainability',
    minimumAge: 16,
    maximumAge: 70,
    eligibilityCriteria:
      'Open to individuals aged 16–70 leading measurable environmental or sustainability projects.',
    isActive: true,
  },
  {
    title: 'Lifetime Achievement Honor (2025 Archive)',
    description:
      'Special honorary recognition for decades of distinguished service and mentorship across industry and academia.',
    category: 'Leadership',
    minimumAge: 45,
    maximumAge: 100,
    eligibilityCriteria:
      'Requires 20+ years of leadership experience. Currently closed for the upcoming cycle.',
    isActive: false,
  },
];

const seed = async () => {
  try {
    await connectDB();

    const adminName = process.env.ADMIN_NAME || 'OCAI Super Admin';
    const adminEmail = (process.env.ADMIN_EMAIL || 'admin@ocaiawards.com').toLowerCase().trim();
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminPassword) {
      throw new Error('ADMIN_PASSWORD must be set in environment variables to seed admin.');
    }

    let admin = await User.findOne({ email: adminEmail });
    if (!admin) {
      admin = await User.create({
        name: adminName,
        email: adminEmail,
        password: adminPassword,
        role: 'admin',
      });
      console.log(`Admin account created: ${admin.email}`);
    } else {
      console.log(`Admin account already exists: ${admin.email}`);
    }

    let createdCount = 0;
    for (const awardData of sampleAwards) {
      const exists = await Award.findOne({ title: awardData.title });
      if (!exists) {
        await Award.create(awardData);
        createdCount += 1;
      }
    }
    console.log(`Sample awards seeded: ${createdCount} newly created (${sampleAwards.length} total configured).`);

    await mongoose.connection.close();
    console.log('Database connection closed. Seeding complete.');
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err.message);
    await mongoose.connection.close();
    process.exit(1);
  }
};

seed();
