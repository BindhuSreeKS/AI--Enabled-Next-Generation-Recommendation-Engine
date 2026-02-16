require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('../models/Product');
const User = require('../models/User');
const connectDB = require('../config/db');
const fs = require('fs');
const path = require('path');

const categories = {
    mens: "Men's",
    womens: "Women's",
    accessories: "Accessories",
    footwear: "Footwear"
};

// Function to get all uploaded images
function getUploadedImages() {
    const imagesDir = path.join(__dirname, '../../frontend/assets/product-images');

    try {
        if (!fs.existsSync(imagesDir)) {
            console.log('⚠️  Product images directory not found. Creating it...');
            fs.mkdirSync(imagesDir, { recursive: true });
            return [];
        }

        const files = fs.readdirSync(imagesDir);
        const imageFiles = files.filter(file => {
            const ext = path.extname(file).toLowerCase();
            return ['.jpg', '.jpeg', '.png', '.webp', '.gif'].includes(ext);
        });

        console.log(`📸 Found ${imageFiles.length} product images in upload folder`);
        return imageFiles;
    } catch (error) {
        console.error('Error reading images directory:', error);
        return [];
    }
}

// Sample product data builder
function createProduct(index, category, subcategory, basePrice, tags, imageUrl) {
    const productNames = {
        "T-Shirts": ["Classic Cotton Tee", "Premium Organic Shirt", "Graphic Print Tee", "V-Neck Essential", "Crew Neck Basic"],
        "Jeans": ["Slim Fit Denim", "Regular Fit Jeans", "Skinny Fit Jeans", "Straight Leg Jeans", "Stretch Jeans"],
        "Shirts": ["Formal Dress Shirt", "Casual Button-Down", "Linen Summer Shirt", "Oxford Shirt", "Flannel Shirt"],
        "Blazers": ["Wool Blend Blazer", "Linen Blazer", "Velvet Blazer", "Cotton Blazer", "Formal Suit Jacket"],
        "Hoodies": ["Graphic Print Hoodie", "Zip-Up Hoodie", "Pullover Hoodie", "Fleece Hoodie", "Oversized Hoodie"],
        "Dresses": ["Floral Summer Dress", "Maxi Dress", "Midi Dress", "Wrap Dress", "A-Line Dress"],
        "Activewear": ["Yoga Leggings", "Sports Bra", "Workout Tank", "Running Shorts", "Training Tights"],
        "Jackets": ["Denim Jacket", "Leather Jacket", "Bomber Jacket", "Trench Coat", "Puffer Jacket"],
        "Sweaters": ["Knit Cardigan", "Turtleneck Sweater", "Oversized Sweater", "Cable Knit", "Cashmere Sweater"],
        "Skirts": ["Pleated Midi Skirt", "A-Line Skirt", "Pencil Skirt", "Mini Skirt", "Maxi Skirt"],
        "Bags": ["Leather Crossbody", "Tote Bag", "Backpack", "Clutch Bag", "Shoulder Bag"],
        "Belts": ["Leather Belt", "Canvas Belt", "Designer Belt", "Braided Belt", "Chain Belt"],
        "Sunglasses": ["Aviator Sunglasses", "Cat-Eye Sunglasses", "Wayfarer Sunglasses", "Round Sunglasses"],
        "Scarves": ["Silk Scarf", "Wool Scarf", "Cotton Scarf", "Pashmina Shawl"],
        "Hats": ["Beanie", "Fedora Hat", "Baseball Cap", "Sun Hat", "Winter Hat"],
        "Sneakers": ["Running Shoes", "Training Sneakers", "Canvas Sneakers", "Leather Sneakers"],
        "Boots": ["Ankle Boots", "Chelsea Boots", "Combat Boots", "Hiking Boots"],
        "Heels": ["Stiletto Heels", "Block Heels", "Wedge Heels", "Kitten Heels"],
        "Sandals": ["Flat Sandals", "Platform Sandals", "Sport Sandals", "Slide Sandals"]
    };

    const ethnicWearNames = {
        womens: [
            "Elegant Silk Saree", "Designer Embroidered Blouse", "Embroidered Kurti Set",
            "Royal Ethnic Gown", "Banarasi Silk Saree", "Cotton Anarkali Suit",
            "Designer Lehenga Choli", "Zari Work Saree", "Chic Floral Kurti",
            "Heavy Embroidered Saree", "Indo-Western Ethnic Gown", "Bridal Lehenga"
        ],
        mens: [
            "Traditional Kurta", "Designer Sherwani", "Festive Kurta Set",
            "Embroidered Nehru Jacket", "Silk Kurta Pajama", "Royal Sherwani Set",
            "Casual Ethnic Kurta", "Wedding Sherwani", "Classic Jodhpuri Suit"
        ]
    };

    let names;
    if (subcategory === "Ethnic Wear") {
        names = category === categories.womens ? ethnicWearNames.womens : ethnicWearNames.mens;
    } else {
        names = productNames[subcategory] || [subcategory + " Item"];
    }


    const baseName = names[index % names.length];

    // Adjectives to create unique names (Length 17 - Prime number to maximize unique combinations with base names)
    const adjectives = [
        "Classic", "Urban", "Modern", "Vintage", "Sleek",
        "Premium", "Casual", "Elegant", "Stylish", "Comfort",
        "Luxury", "Essential", "Signature", "Heritage", "Bold",
        "Chic", "Timeless"
    ];

    const adjective = adjectives[index % adjectives.length];
    const name = `${adjective} ${baseName}`;

    const price = basePrice + Math.floor(Math.random() * 1000);
    const rating = (4.0 + Math.random() * 1.0).toFixed(1);
    const reviews = Math.floor(100 + Math.random() * 5000);
    const stock = Math.floor(10 + Math.random() * 90);

    const sizes = category === categories.footwear
        ? ["6", "7", "8", "9", "10", "11"]
        : category === categories.accessories
            ? ["One Size"]
            : category === categories.mens
                ? ["S", "M", "L", "XL", "XXL"]
                : ["XS", "S", "M", "L", "XL"];

    const colors = ["Black", "White", "Navy", "Gray", "Beige", "Brown"];
    const selectedColors = colors.slice(0, 3 + Math.floor(Math.random() * 3));

    const warehouseZones = ['WH-A1', 'WH-B2', 'WH-C3', 'WH-D4'];
    const warehouseLocation = warehouseZones[index % warehouseZones.length];

    return {
        name,
        description: `High-quality ${name.toLowerCase()} crafted with attention to detail. Perfect for ${tags.join(', ')}.`,
        price,
        category,
        subcategory,
        images: [imageUrl],
        sizes,
        colors: selectedColors,
        stock,
        lowStockThreshold: Math.floor(Math.random() * 15) + 5,
        warehouseLocation,
        isActive: true,
        chatbotVisible: true,
        rating: parseFloat(rating),
        reviews,
        tags,
        trending: Math.random() > 0.85,
        aiPick: Math.random() > 0.90,
        aiReason: Math.random() > 0.90 ? getRandomAIReason() : '',
        views: Math.floor(Math.random() * 1000),
        purchases: Math.floor(Math.random() * 500)
    };
}

function getRandomAIReason() {
    const reasons = [
        "Perfect for your style! 💖",
        "Trending this season ✨",
        "Customers love this! 🌟",
        "Matches your preferences 🎀",
        "Top rated by fashionistas 💫",
        "Stella's pick for you! 🌸"
    ];
    return reasons[Math.floor(Math.random() * reasons.length)];
}

async function seedDatabase() {
    try {
        console.log('\n🌱 Starting ChicAI database seeding...\n');

        await connectDB();

        console.log('🗑️  Clearing existing products...');
        await Product.deleteMany({});
        console.log('✅ Products cleared\n');

        // Get uploaded images
        const uploadedImages = getUploadedImages();

        if (uploadedImages.length === 0) {
            console.log('\n⚠️  WARNING: No product images found!');
            console.log('📁 Please upload product images to: frontend/assets/product-images/');
            console.log('📝 Expected naming: 1.jpg, 2.jpg, 3.jpg, ... up to 310.jpg (or .png, .webp)');
            console.log('\n💡 TIP: You can name them sequentially for easier management:');
            console.log('   - 1.jpg to 30.jpg for Men\'s T-Shirts');
            console.log('   - 31.jpg to 55.jpg for Men\'s Jeans');
            console.log('   - And so on...\n');
            console.log('⏸️  Seeding paused. Upload images and run again.\n');
            process.exit(0);
        }

        if (uploadedImages.length < 310) {
            console.log(`\n⚠️  WARNING: Only ${uploadedImages.length} images found, but 310 products will be created.`);
            console.log('📝 Some products will reuse images. For completely unique images, upload 310 images.\n');
        }

        const products = [];
        let globalIndex = 0;

        // Helper function to get image URL
        const getImageUrl = (index) => {
            if (uploadedImages.length === 0) {
                // Fallback to placeholder if no images
                return `https://via.placeholder.com/500x600/E8D5F2/9B7BCC?text=Product+${index + 1}`;
            }
            // Use uploaded image, cycling through if we have fewer than 310
            const imageFile = uploadedImages[index % uploadedImages.length];
            return `http://localhost:5000/images/${imageFile}`;
        };

        // Men's Products (110 items)
        console.log('📦 Generating Men\'s products...');
        for (let i = 0; i < 30; i++) products.push(createProduct(globalIndex, categories.mens, "T-Shirts", 799, ["casual", "basics"], getImageUrl(globalIndex++)));
        for (let i = 0; i < 25; i++) products.push(createProduct(globalIndex, categories.mens, "Jeans", 1999, ["denim", "casual"], getImageUrl(globalIndex++)));
        for (let i = 0; i < 20; i++) products.push(createProduct(globalIndex, categories.mens, "Shirts", 1499, ["formal", "professional"], getImageUrl(globalIndex++)));
        for (let i = 0; i < 20; i++) products.push(createProduct(globalIndex, categories.mens, "Jackets", 3499, ["outerwear", "winter"], getImageUrl(globalIndex++)));
        for (let i = 0; i < 15; i++) products.push(createProduct(globalIndex, categories.mens, "Hoodies", 1299, ["casual", "streetwear"], getImageUrl(globalIndex++)));
        console.log(`✅ Generated ${products.length} Men's products`);

        // Women's Products (110 items)
        let womenStart = products.length;
        console.log('📦 Generating Women\'s products...');
        for (let i = 0; i < 30; i++) products.push(createProduct(globalIndex, categories.womens, "Dresses", 2499, ["elegant", "party"], getImageUrl(globalIndex++)));
        for (let i = 0; i < 25; i++) products.push(createProduct(globalIndex, categories.womens, "T-Shirts", 899, ["casual", "stylish"], getImageUrl(globalIndex++)));
        for (let i = 0; i < 20; i++) products.push(createProduct(globalIndex, categories.womens, "Jeans", 2199, ["casual", "denim"], getImageUrl(globalIndex++)));
        for (let i = 0; i < 20; i++) products.push(createProduct(globalIndex, categories.womens, "Bags", 3999, ["accessories", "luxury"], getImageUrl(globalIndex++)));
        for (let i = 0; i < 15; i++) products.push(createProduct(globalIndex, categories.womens, "Jackets", 3999, ["outerwear", "winter"], getImageUrl(globalIndex++)));
        console.log(`✅ Generated ${products.length - womenStart} Women's products`);

        // Accessories & Footwear (90 items)
        let accStart = products.length;
        console.log('📦 Generating Accessories & Footwear...');
        for (let i = 0; i < 20; i++) products.push(createProduct(globalIndex, categories.accessories, "Bags", 1599, ["practical", "travel"], getImageUrl(globalIndex++)));
        for (let i = 0; i < 15; i++) products.push(createProduct(globalIndex, categories.accessories, "Sunglasses", 1299, ["cool", "summer"], getImageUrl(globalIndex++)));
        for (let i = 0; i < 15; i++) products.push(createProduct(globalIndex, categories.accessories, "Bags", 2499, ["leather", "style"], getImageUrl(globalIndex++)));
        for (let i = 0; i < 20; i++) products.push(createProduct(globalIndex, categories.footwear, "Sneakers", 3499, ["sporty", "casual"], getImageUrl(globalIndex++)));
        for (let i = 0; i < 20; i++) products.push(createProduct(globalIndex, categories.footwear, "Sneakers", 4499, ["premium", "running"], getImageUrl(globalIndex++)));
        console.log(`✅ Generated ${products.length - accStart} Accessories & Footwear items`);

        // Ethnic Wear section (4 items total)
        let ethnicStart = products.length;
        console.log('📦 Generating Ethnic Wear products...');

        const requestedEthnicNames = [
            "Women Silk Blend Saree",
            "Designer Embroidered Blouse",
            "Royal Ethnic Gown",
            "Embroidered Kurti Set"
        ];

        for (let i = 0; i < 4; i++) {
            let imageUrl = getImageUrl(globalIndex++);
            if (requestedEthnicNames[i] === "Women Silk Blend Saree") {
                imageUrl = "http://localhost:5000/images/women%20Silk%20Blend%20Saree.jpg";
            }

            const product = createProduct(globalIndex, categories.womens, "Ethnic Wear", 2999, ["ethnic", "traditional", "festive"], imageUrl);
            product.name = requestedEthnicNames[i]; // Use the exact name
            product.aiPick = true;
            product.trending = true;
            product.aiReason = "Perfect for your festive look! ✨";
            products.push(product);
        }
        console.log(`✅ Generated ${products.length - ethnicStart} Ethnic Wear items`);

        // Custom AI Picks section (Specific 6 products requested by user)
        console.log('📦 Generating 6 Custom AI Pick products (Stella\'s Picks)...');

        const reason = "Stella's pick for you! 🌸";

        // 1. Leather Jacket (Men's)
        const leatherJacket = createProduct(globalIndex++, categories.mens, "Jackets", 4999, ["leather", "winter", "stylish"], `http://localhost:5000/images/men%20Leather%20Jacket.jpg`);
        leatherJacket.name = "Leather Jacket";
        leatherJacket.aiPick = true;
        leatherJacket.trending = true;
        leatherJacket.aiReason = reason;
        products.push(leatherJacket);

        // 2. Denim Shirt (Men's)
        const denimShirt = createProduct(globalIndex++, categories.mens, "Shirts", 1899, ["casual", "stylish", "denim"], `http://localhost:5000/images/denim-shirt.jpg`);
        denimShirt.name = "Denim Shirt";
        denimShirt.aiPick = true;
        denimShirt.trending = true;
        denimShirt.aiReason = reason;
        products.push(denimShirt);

        // 3. Skinny Fit Jeans (Women's)
        const skinnyJeans = createProduct(globalIndex++, categories.womens, "Jeans", 2249, ["stylish", "denim", "skinny"], `http://localhost:5000/images/skinny-jeans.jpg`);
        skinnyJeans.name = "Skinny Fit Jeans";
        skinnyJeans.aiPick = true;
        skinnyJeans.trending = true;
        skinnyJeans.aiReason = reason;
        products.push(skinnyJeans);

        // 4. Floral Maxi Dress (Women's)
        const maxiDress = createProduct(globalIndex++, categories.womens, "Dresses", 3499, ["elegant", "floral", "maxi"], `http://localhost:5000/images/floral-maxi.jpg`);
        maxiDress.name = "Maxi Dress";
        maxiDress.aiPick = true;
        maxiDress.trending = true;
        maxiDress.aiReason = reason;
        products.push(maxiDress);

        // 5. Canvas Sneakers (Footwear)
        const sneakers = createProduct(globalIndex++, categories.footwear, "Sneakers", 4588, ["casual", "comfortable", "canvas"], `http://localhost:5000/images/canvas-sneakers.jpg`);
        sneakers.name = "Canvas Sneakers";
        sneakers.aiPick = true;
        sneakers.trending = true;
        sneakers.aiReason = reason;
        products.push(sneakers);

        // 6. Premium Backpack (Accessories)
        const backpack = createProduct(globalIndex++, categories.accessories, "Bags", 4999, ["leather", "premium", "travel"], `http://localhost:5000/images/premium-backpack.jpg`);
        backpack.name = "Premium Backpack";
        backpack.aiPick = true;
        backpack.trending = true;
        backpack.aiReason = reason;
        products.push(backpack);

        // 7. Classic Clutch Bag (Accessories)
        const clutchBag = createProduct(globalIndex++, categories.accessories, "Bags", 2409, ["leather", "clutch", "luxury"], `http://localhost:5000/images/clutch-bag.jpg`);
        clutchBag.name = "Classic Clutch Bag";
        clutchBag.aiPick = true;
        clutchBag.trending = true;
        clutchBag.aiReason = reason;
        products.push(clutchBag);

        // 8. Modern Regular Fit Jeans (Men's)
        const modernJeans = createProduct(globalIndex++, categories.mens, "Jeans", 2803, ["casual", "denim", "regular"], `http://localhost:5000/images/Modern%20Regular%20Fit%20Jeans.jpg`);
        modernJeans.name = "Modern Regular Fit Jeans";
        modernJeans.aiPick = true;
        modernJeans.trending = true;
        modernJeans.aiReason = reason;
        products.push(modernJeans);

        // 9. Timeless Puffer Jacket (Men's)
        const pufferJacket = createProduct(globalIndex++, categories.mens, "Jackets", 4380, ["outerwear", "winter", "puffer"], `http://localhost:5000/images/Timeless%20Puffer%20Jacket.png`);
        pufferJacket.name = "Timeless Puffer Jacket";
        pufferJacket.aiPick = true;
        pufferJacket.trending = true;
        pufferJacket.aiReason = reason;
        products.push(pufferJacket);

        console.log(`✅ Generated 9 custom AI Pick items (Stella's Picks)`);

        console.log(`\n💾 Inserting ${products.length} products into database...`);
        await Product.insertMany(products);
        console.log(`✅ Successfully inserted ${products.length} products!\n`);

        // Create admin user if doesn't exist
        console.log('👤 Checking admin user...');
        const adminExists = await User.findOne({ email: 'admin@chicai.com' });
        if (!adminExists) {
            await User.create({
                name: 'Admin',
                email: 'admin@chicai.com',
                password: 'admin123',
                role: 'admin'
            });
            console.log('✅ Admin user created');
        } else {
            console.log('ℹ️  Admin user already exists');
        }

        const stats = await Product.aggregate([
            {
                $group: {
                    _id: '$category',
                    count: { $sum: 1 }
                }
            }
        ]);

        console.log('\n📊 Database Statistics:');
        console.log(`   Total Products: ${products.length}`);
        stats.forEach(stat => {
            console.log(`   ${stat._id}: ${stat.count} products`);
        });

        console.log('\n🎉 Database seeding completed successfully!');
        console.log(`📸 Using ${uploadedImages.length} unique product images\n`);
        process.exit(0);
    } catch (error) {
        console.error('\n❌ Error seeding database:', error);
        console.error('Error details:', error.message);
        process.exit(1);
    }
}

seedDatabase();
