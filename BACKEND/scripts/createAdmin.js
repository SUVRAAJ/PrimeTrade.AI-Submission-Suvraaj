/**
 * Usage: node scripts/createAdmin.js
 *
 * Creates an admin user in the database.
 * Reads MONGO_URI from .env — run from the backend/ folder.
 */

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') }); // Moves up one level to find .env
const mongoose = require('mongoose');
const User = require('../models/User.models');

const ADMIN = {
  name:     'Admin User',
  email:    'admin@primetrade.ai',
  password: 'admin123',   
  role:     'admin',
};

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected');

    const exists = await User.findOne({ email: ADMIN.email });
    if (exists) {
      console.log(`Admin already exists: ${ADMIN.email}`);
      process.exit(0);
    }

    await User.create(ADMIN);
    console.log(`✅ Admin created successfully!`);
    console.log(`   Email:    ${ADMIN.email}`);
    console.log(`   Password: ${ADMIN.password}`);
    console.log(`   Role:     admin`);
  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
})();
