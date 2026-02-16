const openAIService = require('../services/openaiService');
const mongoose = require('mongoose');
require('dotenv').config();

mongoose.connect(process.env.MONGODB_URI)
    .then(async () => {
        console.log("Connected to MongoDB for Chatbot Test");

        const testQueries = [
            "show me some ethnic wear",
            "I need a saree",
            "looking for comfy sleepwear",
            "suggest a night suit",
            "do you have kurtas?"
        ];

        for (const query of testQueries) {
            console.log(`\n--------------------------------------------------`);
            console.log(`Testing Query: "${query}"`);

            // Test Fallback Logic (simulating what happens if OpenAI is slow/down or if we use local logic)
            const fallback = await openAIService.getFallbackResponse(query, 'general');
            console.log("Stella's Response:", fallback);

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
