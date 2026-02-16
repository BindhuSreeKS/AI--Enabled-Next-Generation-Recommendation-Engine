const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const Product = require('../models/Product');
const connectDB = require('../config/db');

async function updateDresses() {
    try {
        await connectDB();

        // 1. Update Midi Dress
        const midiResult = await Product.updateMany(
            { name: /Midi Dress/i },
            {
                $set: {
                    images: ["http://localhost:5000/images/midi-dress-custom.jpg"],
                    aiPick: true,
                    aiReason: "Elegance at its best! ✨"
                }
            }
        );
        console.log('Midi Dress update:', midiResult.modifiedCount, 'modified');

        // 2. Update Floral Summer Dress
        const floralResult = await Product.updateMany(
            { name: /Floral Summer Dress/i },
            {
                $set: {
                    images: ["http://localhost:5000/images/floral-summer-dress-custom.jpg"],
                    aiPick: true,
                    aiReason: "Your perfect summer companion 🌸"
                }
            }
        );
        console.log('Floral Summer Dress update:', floralResult.modifiedCount, 'modified');

        process.exit(0);
    } catch (err) {
        console.error('Update Error:', err);
        process.exit(1);
    }
}

updateDresses();
