const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const Product = require('../models/Product');

dotenv.config({ path: path.join(__dirname, '../.env') });

const checkFullData = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/clothing-store');
        console.log('✅ Connected to MongoDB');

        const categories = await Product.distinct('category');
        const subcategories = await Product.distinct('subcategory');

        console.log('--- CATEGORIES ---');
        console.log(JSON.stringify(categories, null, 2));

        console.log('--- SUBCATEGORIES ---');
        console.log(JSON.stringify(subcategories, null, 2));

        process.exit(0);
    } catch (err) {
        console.error('❌ Error:', err);
        process.exit(1);
    }
};

checkFullData();
