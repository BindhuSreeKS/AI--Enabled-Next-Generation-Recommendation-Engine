require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');

async function cleanDatabase() {
    try {
        console.log('\n🧹 Cleaning ChicAI database collections...\n');

        await connectDB();

        // Drop the products collection completely to remove all indexes
        try {
            await mongoose.connection.db.dropCollection('products');
            console.log('✅ Dropped products collection (including all indexes)');
        } catch (error) {
            if (error.message.includes('ns not found')) {
                console.log('ℹ️  Products collection does not exist yet');
            } else {
                throw error;
            }
        }

        // Drop users collection
        try {
            await mongoose.connection.db.dropCollection('users');
            console.log('✅ Dropped users collection');
        } catch (error) {
            if (error.message.includes('ns not found')) {
                console.log('ℹ️  Users collection does not exist yet');
            }
        }

        console.log('\n✅ Database cleanup completed!\n');
        process.exit(0);
    } catch (error) {
        console.error('\n❌ Error cleaning database:', error);
        process.exit(1);
    }
}

cleanDatabase();
