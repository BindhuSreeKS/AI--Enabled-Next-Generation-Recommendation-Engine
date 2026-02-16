const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const Product = require('../models/Product');

dotenv.config({ path: path.join(__dirname, '../.env') });

const checkImageProgress = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/clothing-store');
        console.log('✅ Connected to MongoDB');

        const totalProducts = await Product.countDocuments();
        const localImages = await Product.countDocuments({ 'images.0': { $regex: /^\/products\// } });
        const remoteImages = await Product.countDocuments({ 'images.0': { $regex: /^http/ } });

        console.log(`📊 Total Products: ${totalProducts}`);
        console.log(`📸 Local Images (/products/...): ${localImages}`);
        console.log(`🌐 Remote Images (http...): ${remoteImages}`);
        console.log(`❓ Others: ${totalProducts - localImages - remoteImages}`);

        process.exit(0);
    } catch (err) {
        console.error('❌ Error:', err);
        process.exit(1);
    }
};

checkImageProgress();
