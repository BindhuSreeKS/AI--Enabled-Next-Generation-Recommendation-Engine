const fs = require('fs');
const path = require('path');

const imagesDir = path.join(__dirname, '../frontend/assets/product-images');

console.log('\n📸 Product Images Status Report\n');
console.log('='.repeat(60));

try {
    if (!fs.existsSync(imagesDir)) {
        console.log('❌ Images directory does not exist!');
        console.log(`📁 Expected location: ${imagesDir}`);
        console.log('\n💡 Creating directory...');
        fs.mkdirSync(imagesDir, { recursive: true });
        console.log('✅ Directory created! Please upload your images there.\n');
        process.exit(0);
    }

    const files = fs.readdirSync(imagesDir);
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];

    const imageFiles = files.filter(file => {
        const ext = path.extname(file).toLowerCase();
        return imageExtensions.includes(ext);
    });

    const otherFiles = files.filter(file => {
        const ext = path.extname(file).toLowerCase();
        return !imageExtensions.includes(ext);
    });

    console.log(`📁 Directory: ${imagesDir}\n`);

    if (imageFiles.length === 0) {
        console.log('❌ No product images found!');
        console.log('\n📝 To add images:');
        console.log(`   1. Navigate to: ${imagesDir}`);
        console.log('   2. Add your product images (jpg, png, webp)');
        console.log('   3. Name them sequentially: 1.jpg, 2.jpg, ... 310.jpg');
        console.log('   4. Run: npm run seed\n');
    } else {
        console.log(`✅ Found ${imageFiles.length} product image(s)\n`);

        if (imageFiles.length < 310) {
            const missing = 310 - imageFiles.length;
            console.log(`⚠️  You need ${missing} more images to have 310 unique images`);
            console.log(`   Products will reuse the ${imageFiles.length} available images\n`);
        } else if (imageFiles.length === 310) {
            console.log('🎉 Perfect! You have exactly 310 images - one per product!\n');
        } else {
            console.log(`✅ You have ${imageFiles.length} images (more than enough for 310 products)\n`);
        }

        // Show breakdown by extension
        const byExtension = {};
        imageFiles.forEach(file => {
            const ext = path.extname(file).toLowerCase();
            byExtension[ext] = (byExtension[ext] || 0) + 1;
        });

        console.log('📊 Image Types:');
        Object.entries(byExtension).forEach(([ext, count]) => {
            console.log(`   ${ext}: ${count} files`);
        });

        // Show first 10 and last 10 files as examples
        console.log('\n📋 Sample Files:');
        const samplesToShow = Math.min(10, imageFiles.length);
        console.log('   First', samplesToShow, 'files:');
        imageFiles.slice(0, samplesToShow).forEach((file, idx) => {
            const stats = fs.statSync(path.join(imagesDir, file));
            const sizeKB = (stats.size / 1024).toFixed(1);
            console.log(`     ${idx + 1}. ${file} (${sizeKB} KB)`);
        });

        if (imageFiles.length > 10) {
            console.log(`   ... (${imageFiles.length - 10} more files) ...`);
        }

        // Total size
        let totalSize = 0;
        imageFiles.forEach(file => {
            const stats = fs.statSync(path.join(imagesDir, file));
            totalSize += stats.size;
        });
        const totalSizeMB = (totalSize / (1024 * 1024)).toFixed(2);
        console.log(`\n💾 Total Size: ${totalSizeMB} MB`);

        if (otherFiles.length > 0) {
            console.log(`\n⚠️  Found ${otherFiles.length} non-image file(s):`);
            otherFiles.forEach(file => {
                console.log(`   - ${file}`);
            });
        }

        console.log('\n✅ Ready to seed! Run: npm run seed');
    }

} catch (error) {
    console.error('\n❌ Error:', error.message);
}

console.log('='.repeat(60) + '\n');
