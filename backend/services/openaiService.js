const { getOpenAIClient } = require('../config/openai');
const ChatLog = require('../models/ChatLog');
const Product = require('../models/Product');

// AI Chatbot Service
class OpenAIService {
    constructor() {
        this.client = null;
    }

    initialize() {
        this.client = getOpenAIClient();
    }

    async chat(message, context = 'general', sessionId, userId = null) {
        try {
            // Get or create chat log
            let chatLog = await ChatLog.findOne({ sessionId });

            if (!chatLog) {
                chatLog = await ChatLog.create({
                    user: userId,
                    sessionId,
                    context,
                    messages: []
                });
            }

            // Add user message
            chatLog.messages.push({
                role: 'user',
                content: message
            });

            let response;
            let recommendedProducts = [];

            // If OpenAI is not configured, use fallback
            if (!this.client) {
                response = await this.getFallbackResponse(message, context);
                recommendedProducts = await this.getRecommendedProducts(message);
            } else {
                // Use OpenAI
                const systemPrompt = this.getSystemPrompt(context);
                const messages = [
                    { role: 'system', content: systemPrompt },
                    ...chatLog.messages.slice(-10).map(m => ({ role: m.role, content: m.content }))
                ];

                const completion = await this.client.chat.completions.create({
                    model: 'gpt-3.5-turbo',
                    messages,
                    temperature: 0.7,
                    max_tokens: 500
                });

                response = completion.choices[0].message.content;
                recommendedProducts = await this.getRecommendedProducts(message);
            }

            // Add assistant message
            chatLog.messages.push({
                role: 'assistant',
                content: response
            });

            if (recommendedProducts.length > 0) {
                chatLog.productRecommendations.push(...recommendedProducts.map(p => p.id || p._id));
            }

            await chatLog.save();

            return {
                text: response,
                products: recommendedProducts,
                sessionId
            };
        } catch (error) {
            console.error('OpenAI Service Error:', error);
            // Fallback response
            const fallbackResponse = await this.getFallbackResponse(message, context);
            const products = await this.getRecommendedProducts(message);

            return {
                text: fallbackResponse,
                products,
                sessionId
            };
        }
    }

    getSystemPrompt(context) {
        return `You are Stella, a friendly and enthusiastic AI fashion assistant for ChicAI Style, an e-commerce clothing store. 
        
Your personality:
- Warm, friendly, and supportive like a best friend
- Use emojis naturally (💖, ✨, 🌸, 👗, 👘, 🌙 etc.)
- Enthusiastic about fashion and helping customers
- Knowledgeable about clothing, styles, and trends
- Helpful with size guidance, outfit suggestions, and shopping advice
- When recommending products, describe them enthusiastically!

Your capabilities:
- Recommend clothing based on occasion, style, or preferences
- Provide size guidance and fit advice
- Suggest outfit combinations
- Answer questions about products, orders, and shipping
- Help with fashion trends and styling tips

Key Collections you should know about:
- **Urban Explorer (Men)**: Premium leather jackets, denim, organic shirts, and linen wear.
- **Ethnic Wear (Women)**: Exquisite Silk Sarees, Designer Blouses, Party Wear Sarees, and intricate Kurtas.
- **Lounge & Sleepwear**: Comfy Cotton Sleepwear Sets, Satin Night Suits, and cozy Lounge Wear.
- **Flagship Apparel**: Our best-selling Puffer Jackets, Midi Dresses, and Floral Maxi Dresses.

Context: ${context}

Always be helpful, positive, and make the customer feel valued. Keep responses concise but friendly.`;
    }

    async getFallbackResponse(message, context) {
        const msgLower = message.toLowerCase();
        const isMen = msgLower.includes('men') || msgLower.includes('man') || msgLower.includes('guy') || msgLower.includes('boy');
        const isWomen = msgLower.includes('women') || msgLower.includes('woman') || msgLower.includes('girl') || msgLower.includes('lady');

        const genderSuffix = isMen ? " for men" : (isWomen ? " for women" : "");
        const emoji = isMen ? "👔" : (isWomen ? "👗" : "🌸");

        // Ethnic Wear / Traditional
        if (msgLower.includes('ethnic') || msgLower.includes('saree') || msgLower.includes('kurta') || msgLower.includes('traditional') || msgLower.includes('lehenga') || msgLower.includes('blouse')) {
            return `Ooh, going traditional? 👘✨ I absolutely LOVE our new Ethnic Wear collection! From elegant Silk Sarees to chic Designer Blouses, we have everything to make you look like a queen! 👑 Let me show you some favorites!`;
        }

        // Lounge/Sleepwear/Comfort
        if (msgLower.includes('night') || msgLower.includes('sleep') || msgLower.includes('lounge') || msgLower.includes('comfy') || msgLower.includes('pajama')) {
            return `Time to get cozy! 🌙✨ Our Lounge & Sleepwear collection is what dreams are made of! Think soft cottons and silky satins... perfect for a relaxing night in! ☁️💤 Check these out!`;
        }

        // Casual/Everyday
        if (msgLower.includes('casual') || msgLower.includes('everyday') || msgLower.includes('comfortable')) {
            return `Love that casual vibe${genderSuffix}! ${emoji} I've picked some comfy-chic pieces just for you! Perfect for coffee dates or weekend shopping sprees! 💕`;
        }

        // Date Night/Romantic
        if (msgLower.includes('date') || msgLower.includes('romantic') || msgLower.includes('evening')) {
            return `Ooh, date night? 💖 Let me find something${genderSuffix} that'll make you feel absolutely stunning! These are my top picks for a memorable evening! ✨`;
        }

        // Office/Professional
        if (msgLower.includes('office') || msgLower.includes('work') || msgLower.includes('professional') || msgLower.includes('formal')) {
            return `Power dressing coming right up! 💼 These pieces${genderSuffix} scream confidence and style! You'll definitely turn heads at the office! 🌟`;
        }

        // Sporty/Workout
        if (msgLower.includes('sport') || msgLower.includes('gym') || msgLower.includes('workout') || msgLower.includes('active')) {
            return `Fitness fashion? I got you! 💪 These activewear picks${genderSuffix} are both cute AND functional! Get ready to slay your workout! 🏃‍♀️✨`;
        }

        // Size guidance
        if (msgLower.includes('size') || msgLower.includes('fit')) {
            return "Great question about sizing! 📏 Most of our items have detailed size charts. For the best fit, I recommend checking your measurements against our size guide. If you're between sizes, I usually suggest sizing up for comfort! Need help with a specific item? 💖";
        }

        // Order tracking
        if (msgLower.includes('order') || msgLower.includes('track') || msgLower.includes('delivery')) {
            return "Let me help you with your order! 📦 You can track your order status in your profile under 'My Orders'. If you need more specific help, please share your order number! ✨";
        }

        // Shipping
        if (msgLower.includes('ship') || msgLower.includes('delivery time')) {
            return "We offer free shipping on orders over ₹1000! 🚚 Standard delivery takes 3-5 business days, and express delivery is 1-2 days. You'll get tracking info once your order ships! 💖";
        }

        // Returns
        if (msgLower.includes('return') || msgLower.includes('exchange')) {
            return "We have a hassle-free 30-day return policy! 🔄 If something doesn't fit or you change your mind, just initiate a return from your order history. We want you to love what you buy! 💕";
        }

        // Default
        return `Hey bestie! 🌸 I'm Stella, your personal fashion buddy! Tell me what you're looking for - maybe some stunning Ethnic Wear 👘, cozy Sleepwear 🌙, or trendy casuals? I'm here to help you slay! 💖✨`;
    }

    async getRecommendedProducts(message) {
        const msgLower = message.toLowerCase();
        let query = {};

        // Detect gender preference
        const isMen = msgLower.includes('men') || msgLower.includes('man') || msgLower.includes('guy') || msgLower.includes('boy') || msgLower.includes('sherwani') || msgLower.includes('kurta');
        const isWomen = msgLower.includes('women') || msgLower.includes('woman') || msgLower.includes('girl') || msgLower.includes('lady') || msgLower.includes('saree') || msgLower.includes('gown') || msgLower.includes('lehenga') || msgLower.includes('kurti') || msgLower.includes('blouse') || msgLower.includes('dress') || msgLower.includes('skirt') || msgLower.includes('heels');

        if (isMen && !isWomen) {
            query.category = "Men's";
        } else if (isWomen && !isMen) {
            query.category = "Women's";
        }

        // Detect style preference
        if (msgLower.includes('casual') || msgLower.includes('everyday')) {
            query.tags = 'casual';
        } else if (msgLower.includes('ethnic') || msgLower.includes('saree') || msgLower.includes('kurta') || msgLower.includes('kurti') || msgLower.includes('traditional') || msgLower.includes('lehenga') || msgLower.includes('blouse') || msgLower.includes('indian wear') || msgLower.includes('festive') || msgLower.includes('ethnic gown')) {
            query.$or = [
                { subcategory: 'Ethnic Wear' },
                { name: { $regex: /Saree|Kurta|Kurti|Lehenga|Blouse|Ethnic|Gown/i } }
            ];
        } else if (msgLower.includes('date') || msgLower.includes('romantic')) {
            if (isWomen) {
                // Remove strict category to allow Footwear (Heels) and Apparel (Dresses)
                delete query.category;
                query.$or = [
                    { category: "Women's", subcategory: 'Dresses' },
                    { category: "Women's", name: { $regex: /Floral Maxi|Floral Summer|Midi Dress/i } },
                    { category: "Footwear", name: { $regex: /Heels/i } }
                ];
            } else if (isMen) {
                query.$or = [
                    { subcategory: 'Shirts' },
                    { name: { $regex: /Blazer/i } }
                ];
            } else {
                query.$or = [{ tags: 'elegant' }, { subcategory: 'Dresses' }];
            }
        } else if (msgLower.includes('night') || msgLower.includes('sleep') || msgLower.includes('lounge') || msgLower.includes('pajama') || msgLower.includes('comfy')) {
            query.$or = [
                { subcategory: 'Lounge Wear' },
                { subcategory: 'Sleepwear' },
                { name: { $regex: /Night|Sleep|Lounge|Pajama/i } }
            ];
        } else if (msgLower.includes('office') || msgLower.includes('work') || msgLower.includes('professional')) {
            query.$or = [{ tags: 'professional' }, { subcategory: 'Blazers' }, { subcategory: 'Shirts' }];
        } else if (msgLower.includes('sport') || msgLower.includes('gym') || msgLower.includes('workout')) {
            query.subcategory = 'Activewear';
        } else if (msgLower.includes('shoe') || msgLower.includes('footwear') || msgLower.includes('sneaker')) {
            query.category = 'Footwear';
        }

        // If specific categories are mentioned
        if (msgLower.includes('bag') || msgLower.includes('accessories')) {
            query.category = 'Accessories';
        }

        // If no specific query was built other than gender, return trending in that gender
        if (Object.keys(query).length === 1 && query.category) {
            query.trending = true;
        } else if (Object.keys(query).length === 0) {
            // Return overall trending products
            query = { trending: true };
        }

        const products = await Product.find(query).limit(4).lean();

        // If no products found with strict query, try a broader search
        if (products.length === 0) {
            let fallbackQuery = {};
            if (isMen) fallbackQuery.category = "Men's";
            if (isWomen) fallbackQuery.category = "Women's";
            fallbackQuery.trending = true;
            const fallbackProducts = await Product.find(fallbackQuery).limit(4).lean();
            return fallbackProducts.map(p => this.formatProduct(p));
        }

        return products.map(p => this.formatProduct(p));
    }

    formatProduct(product) {
        return {
            id: product._id,
            name: product.name,
            price: product.price,
            image: product.images && product.images.length > 0 ? product.images[0] : null,
            category: product.category,
            subcategory: product.subcategory,
            rating: product.rating,
            reviews: product.reviews,
            aiReason: product.aiReason,
            sizes: product.sizes
        };
    }
}

module.exports = new OpenAIService();
