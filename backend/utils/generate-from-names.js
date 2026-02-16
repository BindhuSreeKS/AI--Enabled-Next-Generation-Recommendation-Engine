const fs = require('fs');
const path = require('path');

const OUTPUT_FILE = path.join(__dirname, '../../clothing_store_products_270.csv');

// User-provided product names organized by category
const productNames = {
    'Men Clothing': [
        'Classic Cotton Crew T-Shirt', 'Premium Slim Fit T-Shirt', 'Urban Street Graphic Tee',
        'Soft Touch Polo Shirt', 'Casual Button-Down Shirt', 'Linen Summer Shirt',
        'Oxford Formal Shirt', 'Checked Casual Shirt', 'Striped Office Shirt',
        'Denim Casual Shirt', 'Slim Fit Blue Jeans', 'Dark Wash Denim Jeans',
        'Light Wash Stretch Jeans', 'Ripped Street Denim', 'Straight Fit Classic Jeans',
        'Relaxed Fit Denim Pants', 'Tapered Fit Denim Jeans', 'Everyday Comfort Jeans',
        'Vintage Wash Denim', 'Black Slim Denim', 'Cotton Chino Pants',
        'Slim Fit Chinos', 'Regular Fit Trousers', 'Stretch Office Pants',
        'Casual Weekend Pants', 'Formal Tailored Pants', 'Drawstring Lounge Pants',
        'Travel Comfort Pants', 'Utility Cargo Pants', 'Urban Cargo Joggers',
        'Zip-Up Hoodie', 'Pullover Cotton Hoodie', 'Graphic Print Hoodie',
        'Fleece Winter Hoodie', 'Oversized Street Hoodie', 'Lightweight Sweatshirt',
        'Crew Neck Sweatshirt', 'Printed Sweatshirt', 'Solid Color Sweatshirt',
        'Winter Wear Pullover', 'Classic Denim Jacket', 'Bomber Style Jacket',
        'Lightweight Windcheater', 'Quilted Winter Jacket', 'Casual Zip Jacket',
        'Hooded Street Jacket', 'Faux Leather Jacket', 'Varsity Jacket',
        'Utility Field Jacket', 'Everyday Casual Jacket', 'Cotton Kurta',
        'Festive Ethnic Kurta', 'Linen Blend Kurta', 'Printed Casual Kurta',
        'Pathani Style Kurta', 'Longline Kurta', 'Minimal Solid Kurta',
        'Wedding Wear Kurta', 'Short Kurta Shirt', 'Classic White Kurta',
        'Gym Training T-Shirt', 'Active Performance Tee', 'Compression Sports Tee',
        'Sleeveless Gym Vest', 'Workout Tank Top', 'Dry-Fit Sports Tee',
        'Running Track Pants', 'Training Joggers', 'Athletic Fit Joggers',
        'Sports Shorts', 'Cotton Nightwear Set', 'Lounge Wear Pajamas',
        'Home Wear Shorts', 'Sleepwear Cotton Pants', 'Casual Co-Ord Set',
        'Summer Wear Shorts', 'Travel Wear Shirt', 'Minimal Everyday Tee',
        'Plain Black T-Shirt', 'Plain White T-Shirt', 'V-Neck Cotton Tee',
        'Henley Neck T-Shirt', 'Long Sleeve Tee', 'Monochrome Shirt',
        'Smart Casual Shirt', 'Weekend Casual Shirt', 'Office Wear Blazer',
        'Tailored Formal Blazer', 'Wool Blend Blazer', 'Party Wear Blazer',
        'Sleeveless Jacket', 'Casual Waistcoat', 'Street Style Tee',
        'Oversized Cotton Tee', 'Urban Fit Shirt', 'Premium Polo Tee',
        'Collar Neck T-Shirt', 'Casual Daily Wear Tee', 'All-Day Comfort Shirt',
        'Modern Fit Denim Shirt'
    ],
    'Women Clothing': [
        'Floral Print Kurti', 'Straight Fit Cotton Kurti', 'Anarkali Style Kurti',
        'Festive Ethnic Kurti', 'Daily Wear Kurta', 'Office Wear Kurti',
        'Printed Long Kurti', 'Minimal Solid Kurti', 'Wedding Wear Kurti',
        'Designer Kurti', 'Casual Cotton Top', 'Ribbed Crop Top',
        'Sleeveless Summer Top', 'Office Wear Blouse', 'Printed Tunic Top',
        'Longline Tunic', 'Casual T-Shirt', 'Oversized Graphic Tee',
        'Everyday Cotton Tee', 'V-Neck Casual Top', 'Floral Summer Dress',
        'Maxi Length Dress', 'Midi Casual Dress', 'Party Wear Dress',
        'Bodycon Dress', 'A-Line Dress', 'Wrap Style Dress',
        'Shirt Dress', 'Evening Gown Dress', 'Casual Day Dress',
        'High Waist Jeans', 'Skinny Fit Denim Jeans', 'Straight Fit Jeans',
        'Wide Leg Jeans', 'Bootcut Denim Jeans', 'Cropped Denim Jeans',
        'Stretch Fit Jeans', 'Light Wash Denim', 'Dark Wash Denim',
        'Comfort Fit Jeans', 'Cotton Palazzo Pants', 'Printed Palazzo',
        'Wide Leg Trousers', 'Straight Formal Pants', 'Office Wear Trousers',
        'Casual Lounge Pants', 'High Waist Trousers', 'Travel Wear Pants',
        'Flared Pants', 'Paperbag Waist Pants', 'Pleated Midi Skirt',
        'Long Flared Skirt', 'Casual Cotton Skirt', 'Printed Skirt',
        'Denim Skirt', 'A-Line Skirt', 'Wrap Skirt',
        'Party Wear Skirt', 'Summer Skirt', 'High Waist Skirt',
        'Zip-Up Hoodie', 'Cropped Hoodie', 'Oversized Hoodie',
        'Winter Sweatshirt', 'Graphic Sweatshirt', 'Fleece Pullover',
        'Casual Knit Top', 'Winter Layer Top', 'Lounge Sweatshirt',
        'Travel Hoodie', 'Denim Jacket', 'Cropped Denim Jacket',
        'Casual Zip Jacket', 'Winter Padded Jacket', 'Longline Shrug',
        'Printed Shrug', 'Ethnic Shrug', 'Lightweight Cover-Up',
        'Casual Outerwear', 'Street Style Jacket', 'Sports Bra',
        'High Support Sports Bra', 'Yoga Leggings', 'Gym Wear Leggings',
        'Training Tights', 'Running Shorts', 'Active Wear Tank',
        'Workout T-Shirt', 'Performance Top', 'Athletic Joggers',
        'Cotton Saree', 'Printed Saree', 'Party Wear Saree',
        'Silk Blend Saree', 'Daily Wear Saree', 'Casual Night Suit',
        'Cotton Sleepwear Set', 'Lounge Wear Set', 'Home Wear Dress',
        'Casual Co-Ord Set', 'Printed Co-Ord Set', 'Formal Co-Ord Set',
        'Summer Co-Ord Set', 'Travel Wear Dress', 'Beach Wear Dress',
        'Holiday Maxi Dress', 'Sleeveless Blouse', 'Designer Blouse',
        'Ethnic Blouse', 'Party Wear Blouse'
    ],
    'Shoes': [
        'Classic White Sneakers', 'Casual Lace-Up Sneakers', 'Street Style Sneakers',
        'Lightweight Running Shoes', 'Training Sports Shoes', 'Breathable Mesh Sneakers',
        'High-Top Sneakers', 'Low-Top Casual Sneakers', 'Canvas Daily Sneakers',
        'Minimal Leather Sneakers', 'Slip-On Casual Shoes', 'Office Casual Shoes',
        'Travel Comfort Shoes', 'Everyday Walking Shoes', 'Formal Lace Shoes',
        'Oxford Style Shoes', 'Loafer Casual Shoes', 'Suede Finish Loafers',
        'Party Wear Shoes', 'Smart Casual Shoes', 'Flat Daily Sandals',
        'Comfort Sole Sandals', 'Adjustable Strap Sandals', 'Casual Open-Toe Sandals',
        'Summer Wear Sandals', 'Beach Wear Sandals', 'Cushioned Footbed Sandals',
        'Lightweight Travel Sandals', 'Minimal Strap Sandals', 'Office Casual Sandals',
        'Block Heel Sandals', 'Party Wear Heels', 'Classic Block Heels',
        'High Heel Sandals', 'Kitten Heels', 'Platform Heels',
        'Ankle Strap Heels', 'Pointed Toe Heels', 'Evening Wear Heels',
        'Elegant Formal Heels', 'Chelsea Boots', 'Ankle Length Boots',
        'Leather Casual Boots', 'Winter Wear Boots', 'Lace-Up Boots',
        'Suede Finish Boots', 'Chunky Sole Boots', 'Street Style Boots',
        'Travel Boots', 'Classic Leather Boots'
    ]
};

// Helper functions
const getRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];
const getRandomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const getRandomFloat = (min, max) => (Math.random() * (max - min) + min).toFixed(1);

// Generate realistic price based on category and product type
const generatePrice = (name, category) => {
    let basePrice = 500;

    // Category-based pricing
    if (category === 'Men Clothing') {
        if (name.includes('Blazer') || name.includes('Jacket') || name.includes('Kurta')) basePrice = 1500;
        else if (name.includes('Jeans') || name.includes('Pants') || name.includes('Trousers')) basePrice = 1200;
        else if (name.includes('Shirt') || name.includes('Hoodie')) basePrice = 800;
        else basePrice = 600;
    } else if (category === 'Women Clothing') {
        if (name.includes('Saree') || name.includes('Dress') || name.includes('Kurti')) basePrice = 1800;
        else if (name.includes('Jeans') || name.includes('Palazzo') || name.includes('Skirt')) basePrice = 1400;
        else if (name.includes('Top') || name.includes('Blouse')) basePrice = 700;
        else basePrice = 900;
    } else if (category === 'Shoes') {
        if (name.includes('Boots')) basePrice = 2500;
        else if (name.includes('Heels')) basePrice = 1800;
        else if (name.includes('Sneakers') || name.includes('Running')) basePrice = 2000;
        else basePrice = 1200;
    }

    // Premium keywords increase price
    if (name.includes('Premium') || name.includes('Designer') || name.includes('Formal')) basePrice *= 1.3;
    if (name.includes('Party') || name.includes('Wedding') || name.includes('Festive')) basePrice *= 1.2;

    // Add variation
    return Math.round(basePrice + (Math.random() * 500 - 250));
};

// Generate Unsplash image URL based on product type
const generateImageUrl = (name, category, index) => {
    let query = 'fashion';

    if (category === 'Men Clothing') {
        if (name.includes('T-Shirt') || name.includes('Tee')) query = 'mens-tshirt';
        else if (name.includes('Shirt')) query = 'mens-shirt';
        else if (name.includes('Jeans') || name.includes('Denim')) query = 'mens-jeans';
        else if (name.includes('Jacket')) query = 'mens-jacket';
        else if (name.includes('Hoodie')) query = 'mens-hoodie';
        else if (name.includes('Kurta')) query = 'mens-kurta';
        else query = 'mens-clothing';
    } else if (category === 'Women Clothing') {
        if (name.includes('Kurti')) query = 'womens-kurti';
        else if (name.includes('Dress')) query = 'womens-dress';
        else if (name.includes('Jeans')) query = 'womens-jeans';
        else if (name.includes('Top')) query = 'womens-top';
        else if (name.includes('Saree')) query = 'indian-saree';
        else if (name.includes('Skirt')) query = 'womens-skirt';
        else query = 'womens-fashion';
    } else if (category === 'Shoes') {
        if (name.includes('Sneakers')) query = 'sneakers';
        else if (name.includes('Boots')) query = 'boots';
        else if (name.includes('Heels')) query = 'high-heels';
        else if (name.includes('Sandals')) query = 'sandals';
        else query = 'shoes';
    }

    return `https://source.unsplash.com/500x600/?${query}&sig=${index}`;
};

// Generate sizes based on category
const generateSizes = (category) => {
    if (category === 'Shoes') {
        return ['6', '7', '8', '9', '10', '11'];
    } else {
        return ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
    }
};

// Generate colors
const generateColors = (name) => {
    const allColors = ['Black', 'White', 'Navy', 'Grey', 'Beige', 'Brown', 'Blue', 'Red', 'Green', 'Pink', 'Purple', 'Yellow'];

    if (name.includes('Black')) return ['Black'];
    if (name.includes('White')) return ['White'];
    if (name.includes('Blue')) return ['Blue', 'Navy'];
    if (name.includes('Denim')) return ['Blue', 'Black', 'Grey'];

    // Return 3-5 random colors
    const count = getRandomInt(3, 5);
    const shuffled = allColors.sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
};

// Generate rating and reviews
const generateRatingData = () => {
    const rating = parseFloat(getRandomFloat(3.5, 5.0));
    const reviews = getRandomInt(10, 500);
    return { rating, reviews };
};

// Main generation logic
const generateCSV = () => {
    const stream = fs.createWriteStream(OUTPUT_FILE);
    stream.write('name,category,price,image_url,sizes,colors,rating,reviews\n');

    let totalGenerated = 0;
    let globalImageCounter = 1;

    console.log('🚀 Starting CSV generation from user-provided names...');

    for (const [categoryName, names] of Object.entries(productNames)) {
        console.log(`Processing ${categoryName} (${names.length} products)...`);

        for (const name of names) {
            const price = generatePrice(name, categoryName);
            const imageUrl = generateImageUrl(name, categoryName, globalImageCounter);
            const sizes = generateSizes(categoryName);
            const colors = generateColors(name);
            const { rating, reviews } = generateRatingData();

            // CSV Escape name if it contains commas
            const safeName = name.includes(',') ? `"${name}"` : name;
            const sizesStr = `"${sizes.join(',')}"`;
            const colorsStr = `"${colors.join(',')}"`;

            stream.write(`${safeName},${categoryName},${price},${imageUrl},${sizesStr},${colorsStr},${rating},${reviews}\n`);

            totalGenerated++;
            globalImageCounter++;
        }
    }

    stream.end();
    console.log(`\n✅ Successfully generated ${totalGenerated} products in ${OUTPUT_FILE}`);
};

generateCSV();
