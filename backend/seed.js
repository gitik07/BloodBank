// Run this ONCE after schema.sql to set correct passwords
// Command: node seed.js

require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('./db');

async function seed() {
  console.log('🌱 Seeding passwords...');

  const adminHash    = await bcrypt.hash('admin123', 10);
  const staffHash    = await bcrypt.hash('staff123', 10);
  const hospital1Hash = await bcrypt.hash('hospital123', 10);
  const hospital2Hash = await bcrypt.hash('hospital123', 10);
  const donorHash    = await bcrypt.hash('donor123', 10);

  await db.query(`UPDATE users SET password = ? WHERE email = 'admin@bloodbank.com'`, [adminHash]);
  await db.query(`UPDATE users SET password = ? WHERE email = 'staff@bloodbank.com'`, [staffHash]);
  await db.query(`UPDATE hospitals SET password = ? WHERE email = 'hospital@citygeneral.com'`, [hospital1Hash]);
  await db.query(`UPDATE hospitals SET password = ? WHERE email = 'hospital@apollo.com'`, [hospital2Hash]);

  // Register donor account for Rajesh
  await db.query(
    `UPDATE donors SET password = ?, is_registered = TRUE WHERE email = 'rajesh@email.com'`,
    [donorHash]
  );

  console.log('✅ Passwords seeded successfully!');
  console.log('');
  console.log('─────────────────────────────────────');
  console.log('  LOGIN CREDENTIALS');
  console.log('─────────────────────────────────────');
  console.log('  Admin   : admin@bloodbank.com   / admin123');
  console.log('  Staff   : staff@bloodbank.com   / staff123');
  console.log('  Hospital: hospital@citygeneral.com / hospital123 (approved)');
  console.log('  Hospital: hospital@apollo.com   / hospital123 (pending approval)');
  console.log('  Donor   : rajesh@email.com      / donor123');
  console.log('─────────────────────────────────────');

  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
