const Product = require('../models/Product');
const User = require('../models/User');

class RecommendationService {
    // Get personalized recommendations based on user preferences and history
    async getPersonalizedRecommendations(userId, limit = 6) {
        try {
            const user = await User.findById(userId).populate('browsingHistory.product');

            if (!user) {
                return await this.getTrendingProducts(limit);
            }

            let categoryScores = {};

            // Score from favorite categories
            if (user.preferences && user.preferences.favoriteCategories) {
                user.preferences.favoriteCategories.forEach(cat => {
                    categoryScores[cat] = (categoryScores[cat] || 0) + 5;
                });
            }

            // Score from browsing history (recency matters)
            if (user.browsingHistory && user.browsingHistory.length > 0) {
                user.browsingHistory.slice(0, 10).forEach((item, index) => {
                    if (item.product && item.product.category) {
                        const score = 10 - index; // Most recent gets highest score
                        categoryScores[item.product.category] = (categoryScores[item.product.category] || 0) + score;
                    }
                });
            }

            // Sort categories by score
            const topCategories = Object.keys(categoryScores).sort((a, b) => categoryScores[b] - categoryScores[a]);

            let query = {};
            if (topCategories.length > 0) {
                query.category = { $in: topCategories.slice(0, 3) }; // Top 3 categories
            }

            // Get products
            let products = await Product.find({
                ...query,
                _id: { $nin: user.browsingHistory.map(h => h.product ? h.product._id : null).filter(id => id) }
            })
                .sort({ rating: -1, purchases: -1 })
                .limit(limit);

            // If not enough products, fill with trending
            if (products.length < limit) {
                const remaining = limit - products.length;
                const trending = await this.getTrendingProducts(remaining);
                products = [...products, ...trending];
            }

            return products;
        } catch (error) {
            console.error('Error getting personalized recommendations:', error);
            return await this.getTrendingProducts(limit);
        }
    }

    // Get trending products
    async getTrendingProducts(limit = 6) {
        try {
            const products = await Product.find({ trending: true })
                .sort({ views: -1, purchases: -1, rating: -1 })
                .limit(limit);

            return products;
        } catch (error) {
            console.error('Error getting trending products:', error);
            return [];
        }
    }

    // Get similar products based on category, tags, and price range
    async getSimilarProducts(productId, limit = 4) {
        try {
            const product = await Product.findById(productId);

            if (!product) {
                return [];
            }

            const priceRange = product.price * 0.3; // 30% price range

            const similarProducts = await Product.find({
                _id: { $ne: productId },
                category: product.category,
                price: {
                    $gte: product.price - priceRange,
                    $lte: product.price + priceRange
                },
                $or: [
                    { subcategory: product.subcategory },
                    { tags: { $in: product.tags } }
                ]
            })
                .sort({ rating: -1 })
                .limit(limit);

            return similarProducts;
        } catch (error) {
            console.error('Error getting similar products:', error);
            return [];
        }
    }

    // Get cart-based recommendations (complementary products)
    async getCartBasedRecommendations(cartItems, limit = 4) {
        try {
            if (!cartItems || cartItems.length === 0) {
                return await this.getTrendingProducts(limit);
            }

            // Get categories and subcategories from cart
            const categories = [...new Set(cartItems.map(item => item.product.category))];
            const subcategories = [...new Set(cartItems.map(item => item.product.subcategory))];

            // Define complementary items
            const complementaryMap = {
                'T-Shirts': ['Jeans', 'Shorts', 'Sneakers'],
                'Jeans': ['T-Shirts', 'Shirts', 'Belts'],
                'Dresses': ['Heels', 'Bags', 'Jewelry'],
                'Blazers': ['Shirts', 'Pants', 'Belts'],
                'Activewear': ['Sneakers', 'Bags'],
                'Shoes': ['Socks', 'Bags'],
            };

            // Find complementary subcategories
            let complementarySubcategories = [];
            subcategories.forEach(sub => {
                if (complementaryMap[sub]) {
                    complementarySubcategories.push(...complementaryMap[sub]);
                }
            });

            // Get product IDs from cart
            const cartProductIds = cartItems.map(item => item.product._id);

            // Find complementary products
            const recommendations = await Product.find({
                _id: { $nin: cartProductIds },
                $or: [
                    { subcategory: { $in: complementarySubcategories } },
                    { category: { $in: categories }, subcategory: { $nin: subcategories } }
                ]
            })
                .sort({ rating: -1, purchases: -1 })
                .limit(limit);

            return recommendations;
        } catch (error) {
            console.error('Error getting cart-based recommendations:', error);
            return [];
        }
    }

    // Get AI Picks (curated selection)
    async getAIPicks(limit = 8) {
        try {
            // Get products marked as AI picks or high-rated trending products
            let aiPicks = await Product.find({ aiPick: true })
                .sort({ rating: -1 })
                .limit(limit);

            // If not enough AI picks, add trending high-rated products
            if (aiPicks.length < limit) {
                const remaining = limit - aiPicks.length;
                const additionalPicks = await Product.find({
                    aiPick: false,
                    rating: { $gte: 4.5 },
                    trending: true
                })
                    .sort({ rating: -1, purchases: -1 })
                    .limit(remaining);

                // Mark these as AI picks
                for (const product of additionalPicks) {
                    product.aiPick = true;
                    product.aiReason = this.getRandomAIReason();
                    await product.save();
                }

                aiPicks = [...aiPicks, ...additionalPicks];
            }

            return aiPicks;
        } catch (error) {
            console.error('Error getting AI picks:', error);
            return [];
        }
    }

    getRandomAIReason() {
        const reasons = [
            "Perfect for your style! 💖",
            "Trending this season ✨",
            "Customers love this! 🌟",
            "Matches your preferences 🎀",
            "Top rated by fashionistas 💫",
            "Stella's pick for you! 🌸",
            "Hot seller right now! 🔥",
            "Perfect for any occasion! 💕"
        ];
        return reasons[Math.floor(Math.random() * reasons.length)];
    }
}

module.exports = new RecommendationService();
