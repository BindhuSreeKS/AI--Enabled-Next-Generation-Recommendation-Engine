const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');

const downloadImage = (url, filepath, retries = 3) => {
    return new Promise((resolve, reject) => {
        const attempt = (currentUrl, n) => {
            const protocol = currentUrl.startsWith('https') ? https : http;
            const request = protocol.get(currentUrl, (res) => {
                if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
                    res.resume();
                    let nextUrl = res.headers.location;
                    if (!nextUrl.startsWith('http')) nextUrl = new URL(currentUrl).origin + nextUrl;
                    return attempt(nextUrl, n);
                }
                if (res.statusCode === 200) {
                    const file = fs.createWriteStream(filepath);
                    res.pipe(file);
                    file.on('finish', () => { file.close(); resolve(filepath); });
                } else if (n > 0) {
                    res.resume();
                    setTimeout(() => attempt(currentUrl, n - 1), 2000);
                } else {
                    res.resume();
                    reject(new Error(`Status: ${res.statusCode}`));
                }
            });
            request.on('error', (err) => n > 0 ? setTimeout(() => attempt(currentUrl, n - 1), 2000) : reject(err));
            request.setTimeout(10000, () => { request.destroy(); });
        };
        attempt(url, retries);
    });
};

const products = [
    { name: 'Classic Cotton Tee', keywords: 'tee,t-shirt,men,fashion,clothing' },
    { name: 'Premium Organic Shirt', keywords: 'shirt,organic,men,fashion,clothing' },
    { name: 'Graphic Print Tee', keywords: 'graphic,tee,men,fashion,clothing' },
    { name: 'V-Neck Essential', keywords: 'v-neck,tee,men,fashion,clothing' }
];

const run = async () => {
    const dir = path.join(__dirname, '../pending_approval');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir);

    for (let i = 0; i < products.length; i++) {
        const p = products[i];
        const filepath = path.join(dir, `${i + 1}.jpg`);
        console.log(`Generating for: ${p.name}`);

        let success = false;
        for (let lock = 0; lock < 10; lock++) {
            const url = `https://loremflickr.com/800/1000/${p.keywords.replace(/ /g, ',')}?lock=${i + lock * 100}`;
            try {
                await downloadImage(url, filepath);
                const size = fs.statSync(filepath).size;
                if (size !== 203780 && size > 15000) {
                    console.log(` ✅ Success with lock ${i + lock * 100} (${size} bytes)`);
                    success = true;
                    break;
                } else {
                    console.log(` ⚠️  Cat/Placeholder found. Retrying...`);
                }
            } catch (e) { }
        }
    }
    console.log('Batch 1 Ready');
};

run();
