const openAIService = require('../services/openaiService');
const mongoose = require('mongoose');
require('dotenv').config();

mongoose.connect(process.env.MONGODB_URI)
    .then(async () => {
        console.log("Connected to MongoDB for Date Night Test");

        const testQueries = [
            "I need an outfit for a romantic date night",
            "show me date night options for women"
        ];

        for (const query of testQueries) {
            console.log(`\n--------------------------------------------------`);
            console.log(`Testing Query: "${query}"`);

            // Test Product Recommendation Logic
            const products = await openAIService.getRecommendedProducts(query);
            console.log("Recommended Products Found:", products.length);
            if (products.length > 0) {
                products.forEach(p => console.log(` - ${p.name} (${p.category}/${p.subcategory})`));
            } else {
                console.log(" - No products found.");
            }
        }

        process.exit(0);
    })
    .catch(err => {
        console.error("Test Error:", err);
        process.exit(1);
    });
