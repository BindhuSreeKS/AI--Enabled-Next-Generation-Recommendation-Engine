const mongoose = require('mongoose');
const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');
const Product = require('../models/Product');

dotenv.config({ path: path.join(__dirname, '../.env') });

// Potential Gemini Integration
let genAI;
try {
    const { GoogleGenerativeAI } = require('@google/generative-ai');
    if (process.env.GOOGLE_API_KEY) {
        genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
        console.log('✅ Gemini API Initialized');
    }
} catch (e) {
    console.log('ℹ️ @google/generative-ai not installed, using fallback sources.');
}

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/clothing-store');
        console.log('✅ Connected to MongoDB');
    } catch (err) {
        console.error('❌ Connection Error:', err);
        process.exit(1);
    }
};

const downloadImage = (url, filepath, retries = 3) => {
    return new Promise((resolve, reject) => {
        const attempt = (currentUrl, n) => {
            const protocol = currentUrl.startsWith('https') ? https : http;
            const request = protocol.get(currentUrl, (res) => {
                // Follow Redirects
                if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
                    res.resume();
                    let nextUrl = res.headers.location;
                    if (!nextUrl.startsWith('http')) {
                        const origin = new URL(currentUrl).origin;
                        nextUrl = origin + nextUrl;
                    }
                    return attempt(nextUrl, n);
                }

                if (res.statusCode === 200) {
                    const file = fs.createWriteStream(filepath);
                    res.pipe(file);
                    file.on('finish', () => {
                        file.close();
                        resolve(filepath);
                    });
                    file.on('error', (err) => {
                        fs.unlink(filepath, () => { });
                        reject(err);
                    });
                } else if ((res.statusCode === 503 || res.statusCode === 429 || res.statusCode === 502) && n > 0) {
                    res.resume();
                    const delay = (4 - n) * 2000;
                    setTimeout(() => attempt(currentUrl, n - 1), delay);
                } else {
                    res.resume();
                    reject(new Error(`Status Code: ${res.statusCode} for ${currentUrl}`));
                }
            });

            request.on('error', (err) => {
                if (n > 0) {
                    setTimeout(() => attempt(currentUrl, n - 1), 2000);
                } else {
                    reject(err);
                }
            });

            request.setTimeout(15000, () => {
                request.destroy();
                if (n > 0) {
                    setTimeout(() => attempt(currentUrl, n - 1), 2000);
                } else {
                    reject(new Error('Request Timeout'));
                }
            });
        };
        attempt(url, retries);
    });
};

const getKeywords = (product) => {
    const cleanName = product.name.toLowerCase().replace(/[^a-z0-9 ]/g, '');
    const nameParts = cleanName.split(' ');

    // Core item (last word usually)
    const itemType = nameParts[nameParts.length - 1];

    // Category context
    let catContext = 'fashion';
    if (product.category.includes('Men')) catContext = 'men,fashion';
    else if (product.category.includes('Women')) catContext = 'women,fashion';
    else if (product.category.includes('Footwear') || product.category.includes('Shoes')) catContext = 'shoes,fashion';

    // Combining into a descriptive search phrase
    // We avoid "apparel" as it leads to random images in this service
    return [itemType, product.subcategory.toLowerCase(), catContext, 'clothing', 'ecommerce'].join(',');
};

const processProducts = async () => {
    await connectDB();

    try {
        const products = await Product.find({});
        console.log(`🚀 Starting generation for ${products.length} products...`);

        for (let i = 0; i < products.length; i++) {
            const product = products[i];

            let folderName = 'accessories';
            const cat = product.category.toLowerCase();
            if (cat.includes('men')) folderName = 'men';
            else if (cat.includes('women')) folderName = 'women';
            else if (cat.includes('footwear') || cat.includes('shoes')) folderName = 'footwear';

            const folder = path.join(__dirname, `../../frontend/public/products/${folderName}`);
            if (!fs.existsSync(folder)) fs.mkdirSync(folder, { recursive: true });

            // Find existing index or use a new one
            // We'll use the product _id hash to keep it consistent if possible, 
            // or just use the current logic of 1.jpg, 2.jpg but mapped to names better.
            const filename = `${i + 1}.jpg`;
            const filepath = path.join(folder, filename);
            const relativePath = `/products/${folderName}/${filename}`;

            product.images = [relativePath];
            await product.save();

            // Skip if image exists and is valid (unless forced)
            const forceRegen = process.env.FORCE_REGEN === 'true';
            if (!forceRegen && fs.existsSync(filepath) && fs.statSync(filepath).size > 15000) {
                continue;
            }

            console.log(`📸 [${i + 1}/${products.length}] Generating for: ${product.name}...`);

            try {
                const keywords = getKeywords(product);
                let success = false;

                // Try different locks to find a relevant image and skip the default cat
                for (let attemptNum = 0; attemptNum < 3; attemptNum++) {
                    const currentLock = i + (attemptNum * 1000);
                    const sources = [
                        `https://loremflickr.com/800/1000/${keywords}?lock=${currentLock}`,
                        `https://loremflickr.com/800/1000/fashion,clothing,ecommerce?lock=${currentLock}`,
                        `https://loremflickr.com/800/1000/fashion,model,studio?lock=${currentLock}`
                    ];

                    for (const source of sources) {
                        try {
                            await downloadImage(source, filepath);
                            const stats = fs.statSync(filepath);

                            // BLOCK THE CAT STATUE (203780 bytes) and too small images
                            if (stats.size === 203780 || stats.size < 10000) {
                                console.log(`   ⚠️  Detected placeholder/cat image (${stats.size} bytes). Skipping lock ${currentLock}...`);
                                fs.unlinkSync(filepath);
                                continue;
                            }

                            success = true;
                            console.log(`   ✅ Success with: ${source.split('/')[2]} (Lock: ${currentLock})`);
                            break;
                        } catch (e) {
                            // try next source
                        }
                    }
                    if (success) break;
                }

                if (!success) {
                    console.log(`   ❌ All sources failed for ${product.name}. Using text placeholder.`);
                    const placeholderUrl = `https://placehold.co/800x1000?text=${encodeURIComponent(product.name)}`;
                    await downloadImage(placeholderUrl, filepath);
                }

                await new Promise(resolve => setTimeout(resolve, 300));
            } catch (err) {
                console.error(`   ❌ Error for ${product.name}:`, err.message);
            }
        }

        console.log('\n✨ ALL PRODUCT IMAGES PROCESSED! ✨');
        process.exit(0);
    } catch (err) {
        console.error('❌ Global Error:', err);
        process.exit(1);
    }
};

processProducts();
