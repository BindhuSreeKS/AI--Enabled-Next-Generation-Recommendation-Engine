const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const User = require('../models/User');
const bcrypt = require('bcryptjs');

dotenv.config({ path: path.join(__dirname, '../.env') });

const resetAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/clothing-store');
        console.log('✅ Connected to MongoDB');

        // Delete existing admin if any
        await User.deleteMany({ email: 'admin@chicai.com' });

        // Create fresh admin
        const admin = await User.create({
            name: 'Admin',
            email: 'admin@chicai.com',
            password: 'admin123',
            role: 'admin'
        });

        console.log('✅ Admin user reset successfully!');
        console.log('   Email: admin@chicai.com');
        console.log('   Password: admin123');
        process.exit(0);
    } catch (err) {
        console.error('❌ Error:', err);
        process.exit(1);
    }
};

resetAdmin();
