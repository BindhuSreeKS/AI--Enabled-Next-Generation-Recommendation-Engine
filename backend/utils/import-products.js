const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('../models/Product');

dotenv.config({ path: path.join(__dirname, '../.env') });

const CSV_FILE = path.join(__dirname, '../../clothing_store_products_270_with_images (1).csv');

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/clothing-store', {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });
        console.log('✅ MongoDB Connected');
    } catch (err) {
        console.error('❌ Database Connection Error:', err.message);
        process.exit(1);
    }
};

const importData = async () => {
    await connectDB();

    const products = [];

    fs.createReadStream(CSV_FILE)
        .pipe(csv())
        .on('data', (row) => {
            // Validate data
            if (row.name && row.category && row.price && row.image_url) {
                // Parse comma-separated values
                const sizes = row.sizes ? row.sizes.split(',').map(s => s.trim()) : ['S', 'M', 'L'];
                const colors = row.colors ? row.colors.split(',').map(c => c.trim()) : ['Default'];

                products.push({
                    name: row.name,
                    category: row.category,
                    price: Number(row.price),
                    images: [row.image_url],
                    subcategory: 'General',
                    sizes: sizes,
                    colors: colors,
                    rating: row.rating ? Number(row.rating) : 4.0,
                    reviews: row.reviews ? Number(row.reviews) : 0,
                    description: `High quality ${row.category} item - ${row.name}`,
                    stock: 50,
                    createdAt: new Date(),
                    updatedAt: new Date(),
                    isFeatured: Math.random() > 0.8
                });
            }
        })
        .on('end', async () => {
            try {
                console.log(`📊 Parsed ${products.length} products from CSV.`);

                // Use bulkWrite for efficiency and to prevent duplicates
                const ops = products.map(product => ({
                    updateOne: {
                        filter: { name: product.name },
                        update: { $set: product },
                        upsert: true
                    }
                }));

                if (ops.length > 0) {
                    const result = await Product.bulkWrite(ops);
                    console.log(`✅ Import Successful!`);
                    console.log(`   - Matched: ${result.matchedCount}`);
                    console.log(`   - Modified: ${result.modifiedCount}`);
                    console.log(`   - Upserted: ${result.upsertedCount}`);
                } else {
                    console.log('⚠️ No products found to import.');
                }

                process.exit(0);
            } catch (error) {
                console.error('❌ Import Failed:', error);
                process.exit(1);
            }
        });
};

importData();
