const mongoose = require('mongoose');
const User = require('../models/User');
require('dotenv').config();

// Create default admin user
const createAdminUser = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/fisat_db');
    console.log('✅ Connected to MongoDB');

    // Check if admin already exists
    const existingAdmin = await User.findOne({ username: 'admin' });
    if (existingAdmin) {
      console.log('⚠️  Admin user already exists');
      process.exit(0);
    }

    // Create admin user
    const adminUser = new User({
      username: 'admin',
      password: 'admin', // Will be hashed automatically
      email: 'admin@fisat.ac.in',
      userType: 'admin',
      profile: {
        name: 'System Administrator',
        phone: '+91-484-2860100'
      }
    });

    await adminUser.save();
    console.log('✅ Admin user created successfully');
    console.log('📧 Username: admin');
    console.log('🔑 Password: admin');
    console.log('⚠️  Please change the default password after first login');

  } catch (error) {
    console.error('❌ Error creating admin user:', error);
  } finally {
    mongoose.disconnect();
    process.exit(0);
  }
};

// Run the script
createAdminUser();
