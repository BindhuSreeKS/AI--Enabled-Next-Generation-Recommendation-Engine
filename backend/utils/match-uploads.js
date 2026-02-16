const mongoose = require('mongoose');
const Product = require('./models/Product');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '../.env') });

const findProducts = async () => {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/clothing-store');

    const targets = [
        { key: 'Classic Cotton Tee', regex: /^Classic Cotton Tee$/i },
        { key: 'Plaid/Checked', regex: /Checked Cotton Shirt|Plaid Shirt/i },
        { key: 'Denim', regex: /Denim Shirt/i },
        { key: 'Formal/Oxford', regex: /Oxford Formal Shirt|Formal Shirt/i },
        { key: 'Polo', regex: /Slim Fit Polo|Polo Shirt/i },
        { key: 'Mauve Tee/Basic', regex: /Crew Neck Basic|V-Neck Essential/i }
    ];

    for (const t of targets) {
        const p = await Product.findOne({ name: t.regex });
        if (p) {
            console.log(`FOUND [${t.key}]: "${p.name}" | PATH: ${p.images[0]} | CAT: ${p.category}`);
        } else {
            console.log(`NOT FOUND [${t.key}]`);
        }
    }
    process.exit(0);
};

findProducts();
