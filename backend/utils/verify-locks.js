const https = require('https');
const http = require('http');

const check = (url) => {
    return new Promise((resolve) => {
        const attempt = (current) => {
            const proto = current.startsWith('https') ? https : http;
            proto.get(current, (res) => {
                if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
                    let next = res.headers.location;
                    if (!next.startsWith('http')) next = new URL(current).origin + next;
                    return attempt(next);
                }
                resolve({ size: res.headers['content-length'], url: current });
            });
        };
        attempt(url);
    });
};

const run = async () => {
    for (let i = 0; i < 20; i++) {
        const res = await check(`https://loremflickr.com/800/1000/fashion,clothing?lock=${i}`);
        const status = res.size === '203780' ? '🐱 CAT' : '👔 CLOTHES';
        console.log(`Lock ${i}: ${res.size} bytes -> ${status}`);
    }
};

run();
