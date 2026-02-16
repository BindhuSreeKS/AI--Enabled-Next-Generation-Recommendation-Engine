const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const Product = require('../models/Product');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '../.env') });

const artifactsDir = 'C:/Users/Dell/.gemini/antigravity/brain/179f4191-7255-4b8d-8718-7df9c89bba4c';
const publicDir = path.join(__dirname, '../../frontend/public/products');

const mapping = [
    { name: 'Faux Leather Jacket', upload: 'uploaded_image_1768225782116.jpg', cat: 'men' },
    { name: 'Striped Office Shirt', upload: 'uploaded_image_1768225800094.jpg', cat: 'men' },
    { name: 'Summer Co-Ord Set', upload: 'uploaded_image_1768225821159.jpg', cat: 'women' }
];

async function run() {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/clothing-store');
    console.log('Connected to DB');

    for (const m of mapping) {
        const p = await Product.findOne({ name: new RegExp('^' + m.name + '$', 'i') });
        if (!p) {
            console.log(`Product NOT FOUND: ${m.name}`);
            continue;
        }

        const src = path.join(artifactsDir, m.upload);
        if (!fs.existsSync(src)) {
            console.log(`Source file NOT FOUND: ${src}`);
            continue;
        }

        const destName = `${m.name.toLowerCase().replace(/ /g, '_')}.jpg`;
        const destPath = path.join(publicDir, m.cat, destName);
        const relativePath = `/products/${m.cat}/${destName}`;

        fs.copyFileSync(src, destPath);
        p.images = [relativePath];
        await p.save();
        console.log(`UPDATED: ${p.name} -> ${relativePath}`);
    }

    console.log('Batch processing complete.');
    process.exit(0);
}

run().catch(err => {
    console.error(err);
    process.exit(1);
});
