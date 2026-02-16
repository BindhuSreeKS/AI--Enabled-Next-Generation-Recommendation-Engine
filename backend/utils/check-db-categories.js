const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const Product = require('../models/Product');

dotenv.config({ path: path.join(__dirname, '../.env') });

const checkCategories = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/clothing-store');
        console.log('✅ Connected to MongoDB');

        const categories = await Product.distinct('category');
        console.log('📊 Distinct categories in DB:', categories);

        for (const cat of categories) {
            const count = await Product.countDocuments({ category: cat });
            console.log(`   - ${cat}: ${count} products`);
        }

        process.exit(0);
    } catch (err) {
        console.error('❌ Error:', err);
        process.exit(1);
    }
};

checkCategories();
