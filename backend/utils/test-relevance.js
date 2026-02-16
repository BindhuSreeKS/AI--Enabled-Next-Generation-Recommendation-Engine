const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');

const downloadImage = (url, filepath) => {
    return new Promise((resolve, reject) => {
        const attempt = (currentUrl) => {
            const protocol = currentUrl.startsWith('https') ? https : http;
            const request = protocol.get(currentUrl, (res) => {
                if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
                    let nextUrl = res.headers.location;
                    if (!nextUrl.startsWith('http')) {
                        const origin = new URL(currentUrl).origin;
                        nextUrl = origin + nextUrl;
                    }
                    return attempt(nextUrl);
                }
                if (res.statusCode === 200) {
                    const file = fs.createWriteStream(filepath);
                    res.pipe(file);
                    file.on('finish', () => {
                        file.close();
                        resolve(filepath);
                    });
                } else {
                    reject(new Error(`Status: ${res.statusCode} for ${currentUrl}`));
                }
            });
            request.on('error', reject);
        };
        attempt(url);
    });
};

const test = async () => {
    const failedOnes = [
        { name: 'Puffer Jacket', keywords: 'puffer,jacket,fashion' },
        { name: 'Skinny Fit Jeans', keywords: 'jeans,fashion' },
        { name: 'Clutch Bag', keywords: 'clutch,bag,fashion' },
        { name: 'Canvas Sneakers', keywords: 'sneakers,fashion' }
    ];

    const testDir = path.join(__dirname, 'relevance_test');
    if (!fs.existsSync(testDir)) fs.mkdirSync(testDir, { recursive: true });

    console.log('🧪 Testing relevance with simplified query...');

    for (let i = 0; i < failedOnes.length; i++) {
        const p = failedOnes[i];
        const url = `https://loremflickr.com/800/1000/${p.keywords}/all?lock=${1000 + i}`;
        const filepath = path.join(testDir, `test_${i}_${p.name.replace(/\s/g, '_')}.jpg`);

        console.log(`📸 Testing: ${p.name} with URL: ${url}`);
        try {
            await downloadImage(url, filepath);
            console.log(`✅ Saved to ${filepath}`);
        } catch (err) {
            console.error(`❌ Error: ${err.message}`);
        }
    }
};

test();
