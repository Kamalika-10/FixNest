// Seeds the database with an admin user and a starter catalog of services.
// Run with: npm run seed
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Service = require('../models/Service');

const services = [
  { name: 'Wiring Repair', category: 'Electrician', description: 'Diagnose and fix faulty household wiring.', basePrice: 45, icon: '⚡' },
  { name: 'Switchboard Installation', category: 'Electrician', description: 'Install or upgrade switchboards and circuit breakers.', basePrice: 60, icon: '⚡' },
  { name: 'Leak Repair', category: 'Plumber', description: 'Fix leaking pipes, taps, and fittings.', basePrice: 40, icon: '🔧' },
  { name: 'Drain Cleaning', category: 'Plumber', description: 'Clear clogged drains and sewer lines.', basePrice: 50, icon: '🔧' },
  { name: 'Furniture Assembly', category: 'Carpenter', description: 'Assemble and repair wooden furniture.', basePrice: 35, icon: '🪚' },
  { name: 'Custom Cabinetry', category: 'Carpenter', description: 'Build and install custom cabinets and shelving.', basePrice: 80, icon: '🪚' },
  { name: 'AC Servicing', category: 'AC Technician', description: 'Routine cleaning and gas top-up for split/window ACs.', basePrice: 55, icon: '❄️' },
  { name: 'AC Installation', category: 'AC Technician', description: 'Full installation of new air conditioning units.', basePrice: 90, icon: '❄️' },
  { name: 'Deep Home Cleaning', category: 'Cleaner', description: 'Full-home deep cleaning service.', basePrice: 70, icon: '🧹' },
  { name: 'Move-in/Move-out Cleaning', category: 'Cleaner', description: 'Thorough cleaning for moving in or out.', basePrice: 85, icon: '🧹' },
  { name: 'Interior Wall Painting', category: 'Painter', description: 'Fresh paint for interior walls and ceilings.', basePrice: 65, icon: '🎨' },
  { name: 'Exterior House Painting', category: 'Painter', description: 'Weatherproof exterior painting.', basePrice: 120, icon: '🎨' },
];

const seed = async () => {
  await connectDB();

  const adminExists = await User.findOne({ email: 'admin@fixnest.com' });
  if (!adminExists) {
    await User.create({
      name: 'FixNest Admin',
      email: 'admin@fixnest.com',
      password: 'admin123',
      role: 'admin',
    });
    console.log('Admin user created: admin@fixnest.com / admin123');
  } else {
    console.log('Admin user already exists, skipping.');
  }

  for (const s of services) {
    await Service.updateOne({ name: s.name }, { $setOnInsert: s }, { upsert: true });
  }
  console.log(`Seeded ${services.length} services.`);

  await mongoose.connection.close();
  console.log('Seeding complete.');
  process.exit(0);
};

seed().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
