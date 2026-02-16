const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const SystemConfig = require('../models/SystemConfig');

dotenv.config({ path: path.join(__dirname, '../.env') });

const resetMaintenance = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/clothing-store');
        console.log('✅ Connected to MongoDB');

        let config = await SystemConfig.findOne();
        if (!config) {
            config = await SystemConfig.create({ maintenanceMode: false, checkoutEnabled: true });
            console.log('🆕 Created new default system config');
        } else {
            config.maintenanceMode = false;
            config.checkoutEnabled = true; // Also ensure checkout is on
            await config.save();
            console.log('✅ Maintenance mode disabled and checkout enabled');
        }

        process.exit(0);
    } catch (err) {
        console.error('❌ Error:', err);
        process.exit(1);
    }
};

resetMaintenance();
