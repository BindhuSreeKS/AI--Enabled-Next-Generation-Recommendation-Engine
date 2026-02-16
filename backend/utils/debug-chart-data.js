const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const Product = require('../models/Product');

dotenv.config({ path: path.join(__dirname, '../.env') });

const verifyStats = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/clothing-store');
        console.log('✅ Connected to MongoDB');

        // Test the NEW inventory-based aggregation
        const categories = await Product.aggregate([
            {
                $group: {
                    _id: "$category",
                    total: { $sum: 1 }
                }
            }
        ]);

        console.log('\n📊 Aggregation result (Categories):');
        console.log(JSON.stringify(categories, null, 2));

        await mongoose.connection.close();
        console.log('💾 Database connection closed');
    } catch (err) {
        console.error('❌ Error:', err);
    }
};

verifyStats();
