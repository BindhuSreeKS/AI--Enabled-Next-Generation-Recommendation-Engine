const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const Order = require('../models/Order');

dotenv.config({ path: path.join(__dirname, '../.env') });

const checkOrders = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/clothing-store');
        console.log('✅ Connected to MongoDB');

        const orderCount = await Order.countDocuments();
        console.log(`📊 Total orders in DB: ${orderCount}`);

        if (orderCount > 0) {
            const lastOrder = await Order.findOne().sort({ createdAt: -1 });
            console.log('📝 Last order details:');
            console.log(`   ID: ${lastOrder._id}`);
            console.log(`   Number: ${lastOrder.orderNumber}`);
            console.log(`   Status: ${lastOrder.orderStatus}`);
            console.log(`   Total: ${lastOrder.total}`);
        }
        process.exit(0);
    } catch (err) {
        console.error('❌ Error:', err);
        process.exit(1);
    }
};

checkOrders();
