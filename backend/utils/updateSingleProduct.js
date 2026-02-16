require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('../models/Product');
const connectDB = require('../config/db');

async function updateProductImage(productName, imageName) {
    try {
        await connectDB();

        // Construct the image URL. Prepend the server address as used in original seeding.
        const imageUrl = `http://localhost:5000/images/${imageName}`;

        console.log(`🔍 Searching for product: "${productName}"`);

        const result = await Product.findOneAndUpdate(
            { name: productName },
            { $set: { images: [imageUrl] } },
            { new: true }
        );

        if (result) {
            console.log(`✅ Successfully updated "${productName}" with image URL: ${imageUrl}`);
        } else {
            console.log(`❌ Product not found: "${productName}"`);
            // List some similar names to help the user
            const partialMatches = await Product.find({ name: { $regex: productName, $options: 'i' } }).limit(5);
            if (partialMatches.length > 0) {
                console.log('Did you mean one of these?');
                partialMatches.forEach(p => console.log(` - ${p.name}`));
            }
        }
    } catch (error) {
        console.error('❌ Error updating product image:', error);
    } finally {
        await mongoose.connection.close();
        console.log('💾 Database connection closed.');
    }
}

// Handle command line arguments
const args = process.argv.slice(2);
if (args.length < 2) {
    console.log('Usage: node utils/updateSingleProduct.js "Product Name" "image-filename.jpg"');
    process.exit(1);
}

const productName = args[0];
const imageName = args[1];

updateProductImage(productName, imageName);
