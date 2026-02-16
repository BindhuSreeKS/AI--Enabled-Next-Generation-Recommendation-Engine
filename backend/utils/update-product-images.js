const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const Product = require('../models/Product');

dotenv.config({ path: path.join(__dirname, '../.env') });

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

// Generate better Unsplash URL based on product name and category
const generateBetterImageUrl = (name, category, index) => {
    let query = '';

    if (category === 'Men Clothing') {
        if (name.includes('T-Shirt') || name.includes('Tee')) query = 'mens-tshirt-fashion';
        else if (name.includes('Shirt')) query = 'mens-dress-shirt';
        else if (name.includes('Jeans') || name.includes('Denim')) query = 'mens-jeans-denim';
        else if (name.includes('Jacket')) query = 'mens-jacket-outerwear';
        else if (name.includes('Hoodie')) query = 'mens-hoodie-streetwear';
        else if (name.includes('Kurta')) query = 'mens-ethnic-kurta';
        else if (name.includes('Blazer')) query = 'mens-blazer-formal';
        else if (name.includes('Pants') || name.includes('Trousers') || name.includes('Chino')) query = 'mens-pants-trousers';
        else query = 'mens-clothing-fashion';
    } else if (category === 'Women Clothing') {
        if (name.includes('Kurti')) query = 'womens-kurti-ethnic';
        else if (name.includes('Dress')) query = 'womens-dress-fashion';
        else if (name.includes('Jeans')) query = 'womens-jeans-denim';
        else if (name.includes('Top') || name.includes('Blouse')) query = 'womens-top-fashion';
        else if (name.includes('Saree')) query = 'indian-saree-ethnic';
        else if (name.includes('Skirt')) query = 'womens-skirt-fashion';
        else if (name.includes('Jacket')) query = 'womens-jacket-outerwear';
        else if (name.includes('Hoodie')) query = 'womens-hoodie-casual';
        else if (name.includes('Leggings') || name.includes('Yoga')) query = 'womens-activewear-yoga';
        else query = 'womens-clothing-fashion';
    } else if (category === 'Shoes') {
        if (name.includes('Sneakers')) query = 'sneakers-shoes-footwear';
        else if (name.includes('Boots')) query = 'boots-footwear-fashion';
        else if (name.includes('Heels')) query = 'high-heels-womens-shoes';
        else if (name.includes('Sandals')) query = 'sandals-summer-footwear';
        else if (name.includes('Running')) query = 'running-shoes-sports';
        else query = 'shoes-footwear-fashion';
    }

    // Use Unsplash Source API with unique signature
    return `https://source.unsplash.com/500x600/?${query}&sig=${index}`;
};

const updateProductImages = async () => {
    await connectDB();

    try {
        console.log('🔄 Fetching all products...');
        const products = await Product.find({});
        console.log(`📊 Found ${products.length} products to update`);

        let updated = 0;

        for (let i = 0; i < products.length; i++) {
            const product = products[i];
            const newImageUrl = generateBetterImageUrl(product.name, product.category, i + 1);

            // Map categories to match schema enum if necessary
            let category = product.category;
            if (category === 'Men Clothing') category = "Men's";
            else if (category === 'Women Clothing') category = "Women's";
            else if (category === 'Shoes' || category === 'Footwear') category = 'Footwear';
            else if (category === 'Jeans') category = "Men's";

            // Use findByIdAndUpdate to bypass validation
            await Product.findByIdAndUpdate(product._id, {
                $set: {
                    'images.0': newImageUrl,
                    category: category,
                    subcategory: product.subcategory || 'General'
                }
            }, { runValidators: false });

            updated++;
            if (updated % 50 === 0) {
                console.log(`✅ Updated ${updated}/${products.length} products...`);
            }
        }

        console.log(`\n🎉 Successfully updated ${updated} product images!`);
        console.log('📸 All products now have unique, category-specific Unsplash images');
        process.exit(0);
    } catch (error) {
        console.error('❌ Update Failed:', error);
        process.exit(1);
    }
};

updateProductImages();
