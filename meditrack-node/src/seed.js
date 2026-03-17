/**
 * MediTrack Data Seeder
 * Equivalent to Java DataInitializer.java
 * Run: npm run seed
 */
require('dotenv').config();

const bcrypt = require('bcryptjs');
const { sequelize, User, Medicine } = require('./models');

async function seed() {
  try {
    await sequelize.authenticate();
    console.log('✅ PostgreSQL connected');

    await sequelize.sync({ alter: true });
    console.log('✅ Tables synchronized');

    // 1. Users
    const existingAdmin = await User.findOne({ where: { email: 'admin@example.com' } });
    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      await User.create({
        name: 'Admin',
        email: 'admin@example.com',
        password: hashedPassword,
        role: 'ADMIN',
      });
      console.log('👤 Admin user created');
    } else {
      console.log('👤 Admin user already exists');
    }

    const existingStaff = await User.findOne({ where: { email: 'staff@example.com' } });
    if (!existingStaff) {
      const hashedPassword = await bcrypt.hash('staff123', 10);
      await User.create({
        name: 'Staff',
        email: 'staff@example.com',
        password: hashedPassword,
        role: 'STAFF',
      });
      console.log('👤 Staff user created');
    } else {
      console.log('👤 Staff user already exists');
    }

    // 2. Medicines
    const medCount = await Medicine.count();
    if (medCount === 0) {
      const today = new Date();
      const todayStr = today.toISOString().split('T')[0];

      // Helper to calculate date strings
      function addDays(days) {
        const d = new Date(today);
        d.setDate(d.getDate() + days);
        return d.toISOString().split('T')[0];
      }

      function addMonths(months) {
        const d = new Date(today);
        d.setMonth(d.getMonth() + months);
        return d.toISOString().split('T')[0];
      }

      function addYears(years) {
        const d = new Date(today);
        d.setFullYear(d.getFullYear() + years);
        return d.toISOString().split('T')[0];
      }

      // Expiring (10 days left)
      await Medicine.create({
        name: 'Expiring Med',
        gtin: 'GTIN001',
        batchNo: 'B01',
        quantity: 100,
        expiryDate: addDays(10),
        thresholdLimit: 20,
        supplier: 'Supplier A',
        createdAt: todayStr,
      });

      // Expired
      await Medicine.create({
        name: 'Expired Med',
        gtin: 'GTIN002',
        batchNo: 'B02',
        quantity: 50,
        expiryDate: addDays(-5),
        thresholdLimit: 10,
        supplier: 'Supplier B',
        createdAt: todayStr,
      });

      // Low Stock
      await Medicine.create({
        name: 'Low Stock Med',
        gtin: 'GTIN003',
        batchNo: 'B03',
        quantity: 5,
        expiryDate: addMonths(6),
        thresholdLimit: 20,
        supplier: 'Supplier C',
        createdAt: todayStr,
      });

      // High Risk (No sales yet, high quantity, short expiry)
      await Medicine.create({
        name: 'High Risk Med',
        gtin: 'GTIN004',
        batchNo: 'B04',
        quantity: 500,
        expiryDate: addDays(15),
        thresholdLimit: 50,
        supplier: 'Supplier D',
        createdAt: todayStr,
      });

      // Normal Stock
      await Medicine.create({
        name: 'Normal Med',
        gtin: 'GTIN005',
        batchNo: 'B05',
        quantity: 100,
        expiryDate: addYears(1),
        thresholdLimit: 20,
        supplier: 'Supplier E',
        createdAt: todayStr,
      });

      console.log('💊 5 sample medicines created');
    } else {
      console.log(`💊 Medicines already exist (${medCount} found)`);
    }

    console.log('\n🎉 Seed completed successfully!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err);
    process.exit(1);
  }
}

seed();
