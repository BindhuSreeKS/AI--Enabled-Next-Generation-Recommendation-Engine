const fs = require('fs');
const path = require('path');

const OUTPUT_FILE = path.join(__dirname, '../../clothing_store_products_310.csv');

// Configuration for generating realistic data
const categoryConfig = {
    'Men Clothing': {
        base: ['T-Shirt', 'Jeans', 'Shirt', 'Jacket', 'Hoodie'],
        materials: ['Cotton', 'Denim', 'Linen', 'Polyester', 'Wool'],
        styles: ['Slim Fit', 'Regular', 'Casual', 'Vintage', 'Urban'],
        count: 80
    },
    'Women Clothing': {
        base: ['Dress', 'Top', 'Jeans', 'Skirt', 'Blouse'],
        materials: ['Silk', 'Cotton', 'Velvet', 'Chiffon', 'Satin'],
        styles: ['Floral', 'Elegant', 'Chic', 'Summer', 'Evening'],
        count: 80
    },
    'Jeans': {
        base: ['Jeans'],
        materials: ['Denim'],
        styles: ['Skinny', 'Straight Leg', 'High-Waist', 'Ripped', 'Classic'],
        count: 80
    },
    'Shoes': {
        base: ['Sneakers', 'Running Shoes', 'Boots', 'Loafers', 'Sandals'],
        materials: ['Leather', 'Canvas', 'Suede', 'Synthetic', 'Mesh'],
        styles: ['Sporty', 'Formal', 'Casual', 'High-Top', 'Comfort'],
        count: 70
    }
};

const adjectives = ['Premium', 'Classic', 'Modern', 'Stylish', 'Exclusive', 'Trendy', 'Essential', 'Luxury', 'Comfort', 'Signature'];

// Helpers
const getRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];

const generateUniqueName = (category, usedNames) => {
    const config = categoryConfig[category];
    let name;
    let attempts = 0;

    do {
        const adj = getRandom(adjectives);
        const style = getRandom(config.styles);
        const material = getRandom(config.materials);
        const base = getRandom(config.base);

        // Vary naming patterns
        const patterns = [
            `${adj} ${style} ${base}`,
            `${style} ${material} ${base}`,
            `${adj} ${material} ${base}`,
            `${material} ${base} - ${style} Edition`
        ];

        name = getRandom(patterns);
        attempts++;
    } while (usedNames.has(name) && attempts < 100);

    if (usedNames.has(name)) {
        name = `${name} ${Math.floor(Math.random() * 1000)}`;
    }

    usedNames.add(name);
    return name;
};

const generatePrice = () => {
    return Math.floor(Math.random() * (5000 - 500 + 1) + 500);
};

// Main Generation Logic
const generateCSV = () => {
    const stream = fs.createWriteStream(OUTPUT_FILE);
    stream.write('name,category,price,image_url\n');

    const usedNames = new Set();
    let totalGenerated = 0;
    let globalImageCounter = 1;

    console.log('🚀 Starting CSV generation...');

    for (const [categoryName, config] of Object.entries(categoryConfig)) {
        console.log(`Processing ${categoryName}...`);

        for (let i = 0; i < config.count; i++) {
            const name = generateUniqueName(categoryName, usedNames);
            const price = generatePrice();

            // Map category to LoremFlickr keyword
            let imageKeyword = 'fashion';
            if (categoryName === 'Men Clothing') imageKeyword = 'men,fashion';
            else if (categoryName === 'Women Clothing') imageKeyword = 'women,fashion';
            else if (categoryName === 'Jeans') imageKeyword = 'jeans';
            else if (categoryName === 'Shoes') imageKeyword = 'shoes';

            // Use unique lock to guarantee unique image
            const imageUrl = `https://loremflickr.com/500/600/${imageKeyword}?lock=${globalImageCounter}`;

            // CSV Escape name if it contains commas
            const safeName = name.includes(',') ? `"${name}"` : name;

            stream.write(`${safeName},${categoryName},${price},${imageUrl}\n`);

            totalGenerated++;
            globalImageCounter++;
        }
    }

    stream.end();
    console.log(`\n✅ Successfully generated ${totalGenerated} products in ${OUTPUT_FILE}`);
};

generateCSV();
