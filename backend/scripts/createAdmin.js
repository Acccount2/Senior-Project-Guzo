import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import User from '../models/users/UserModel.js';
dotenv.config();

const createDefaultAdmin = async (shouldDisconnect = true) => {
  try {
    // Only connect if not already connected (when called from server)
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGO_URI);
      console.log('📦 Connected to MongoDB');
    }

    // Check if any admin user already exists
    const existingAdmin = await User.findOne({ role: 'admin' });
    
    if (existingAdmin) {
      console.log('✅ Admin user already exists:', existingAdmin.email);
      console.log('👤 Admin Name:', `${existingAdmin.firstName} ${existingAdmin.lastName}`);
      return;
    }

    // Default admin credentials (can be overridden by environment variables)
    const adminData = {
      firstName: process.env.ADMIN_FIRST_NAME || 'System',
      lastName: process.env.ADMIN_LAST_NAME || 'Administrator',
      email: process.env.ADMIN_EMAIL || 'admin@exploreethiopia.com',
      password: process.env.ADMIN_PASSWORD || 'admin123', // This will be hashed by the User model
      role: 'admin',
      isActive: true,
      emailVerified: true,
      preferences: {
        favoriteDestinations: [],
        favoriteTours: [],
        travelStyle: 'cultural',
        budget: 'luxury'
      }
    };

    // Create the admin user
    const adminUser = new User(adminData);
    await adminUser.save();

    console.log('🎉 Default admin user created successfully!');
    console.log('📧 Email:', adminData.email);
    console.log('🔐 Password:', adminData.password);
    console.log('👤 Name:', `${adminData.firstName} ${adminData.lastName}`);
    console.log('🔑 Role:', adminData.role);
    console.log('');
    console.log('⚠️  IMPORTANT: Please change the default password after first login!');
    console.log('💡 Access the admin dashboard at: http://localhost:5173/admin');

  } catch (error) {
    console.error('❌ Error creating admin user:', error.message);
    
    // Handle duplicate key error (user already exists)
    if (error.code === 11000) {
      console.log('👤 Admin user with this email already exists');
    }
  } finally {
    // Only disconnect if called standalone (not from server)
    if (shouldDisconnect && mongoose.connection.readyState === 1) {
      await mongoose.disconnect();
    }
  }
};

export default createDefaultAdmin;
