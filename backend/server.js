require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const { initializeOpenAI } = require('./config/openai');
const { errorHandler, notFound } = require('./middleware/errorHandler');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDB();

// Initialize OpenAI
initializeOpenAI();

// Middleware
app.use(cors({
    origin: [
        process.env.FRONTEND_URL || 'http://localhost:5173',
        'http://localhost:5174',
        'null' // Allow file:// protocol for local testing
    ],
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static product images
const path = require('path');
app.use('/images', express.static(path.join(__dirname, '../frontend/assets/product-images')));

// Request logging middleware
app.use((req, res, next) => {
    console.log(`${req.method} ${req.path}`);
    next();
});

// Health check route
app.get('/health', (req, res) => {
    res.json({
        success: true,
        message: 'ChicAI Backend is running',
        timestamp: new Date().toISOString()
    });
});

// API Routes
const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const cartRoutes = require('./routes/cart');
const orderRoutes = require('./routes/orders');
const aiRoutes = require('./routes/ai');
const wishlistRoutes = require('./routes/wishlist');
const systemRoutes = require('./routes/system');
const supportRoutes = require('./routes/support');

// Middleware
const maintenanceMiddleware = require('./middleware/maintenance');

// Apply maintenance check globally
app.use(maintenanceMiddleware);

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/system', systemRoutes);
app.use('/api/support', supportRoutes);

// Legacy routes for backward compatibility
app.get('/api/recommendations', async (req, res) => {
    try {
        const recommendationService = require('./services/recommendationService');
        const products = await recommendationService.getAIPicks(6);
        res.json(products);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/stella/chat', async (req, res) => {
    try {
        const openaiService = require('./services/openaiService');
        const { v4: uuidv4 } = require('uuid');
        const { message } = req.body;
        const sessionId = uuidv4();
        const response = await openaiService.chat(message, 'general', sessionId);
        res.json({ response });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Error handling
app.use(notFound);
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
    console.log('\n' + '='.repeat(60));
    console.log('🌸 ChicAI - AI-Powered Fashion E-Commerce Backend');
    console.log('='.repeat(60));
    console.log(`\n✅ Server running on http://localhost:${PORT}`);
    console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`\n📡 API Endpoints:`);
    console.log(`   Health Check:     http://localhost:${PORT}/health`);
    console.log(`   Authentication:   http://localhost:${PORT}/api/auth`);
    console.log(`   Products:         http://localhost:${PORT}/api/products`);
    console.log(`   Cart:             http://localhost:${PORT}/api/cart`);
    console.log(`   Wishlist:         http://localhost:${PORT}/api/wishlist`);
    console.log(`   Orders:           http://localhost:${PORT}/api/orders`);
    console.log(`   AI & Chatbot:     http://localhost:${PORT}/api/ai`);
    console.log(`\n🤖 AI Features:`);
    console.log(`   Stella Chatbot:   POST /api/ai/chat`);
    console.log(`   AI Picks:         GET  /api/ai/ai-picks`);
    console.log(`   Personalized:     GET  /api/ai/recommendations/personalized`);
    console.log(`   Trending:         GET  /api/ai/recommendations/trending`);
    console.log(`   Similar:          GET  /api/ai/recommendations/similar/:id`);
    console.log(`   Cart-based:       GET  /api/ai/recommendations/cart`);
    console.log(`\n💡 Quick Start:`);
    console.log(`   1. Seed database: npm run seed`);
    console.log(`   2. Admin login:   admin@chicai.com / admin123`);
    console.log(`   3. Test API:      GET http://localhost:${PORT}/api/products`);
    console.log('\n' + '='.repeat(60) + '\n');
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
    console.error('❌ Unhandled Promise Rejection:', err);
    // Close server & exit process
    server.close(() => process.exit(1));
});
