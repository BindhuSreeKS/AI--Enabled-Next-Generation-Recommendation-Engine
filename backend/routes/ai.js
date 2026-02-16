const express = require('express');
const router = express.Router();
const openaiService = require('../services/openaiService');
const recommendationService = require('../services/recommendationService');
const Cart = require('../models/Cart');
const { protect, authorize } = require('../middleware/auth');
const { v4: uuidv4 } = require('uuid');

// Initialize OpenAI service
openaiService.initialize();

// @route   POST /api/ai/chat
// @desc    Chat with Stella AI
// @access  Public (can work without auth)
router.post('/chat', async (req, res) => {
    try {
        const { message, sessionId, context = 'general' } = req.body;
        const userId = req.user ? req.user.id : null;
        const session = sessionId || uuidv4();

        const response = await openaiService.chat(message, context, session, userId);

        res.json({
            success: true,
            data: response
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error processing chat',
            error: error.message
        });
    }
});

// @route   GET /api/ai/recommendations/personalized
// @desc    Get personalized recommendations
// @access  Private
router.get('/recommendations/personalized', protect, async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 6;
        const products = await recommendationService.getPersonalizedRecommendations(req.user.id, limit);

        res.json({
            success: true,
            data: { products }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error getting recommendations',
            error: error.message
        });
    }
});

// @route   GET /api/ai/recommendations/trending
// @desc    Get trending products
// @access  Public
router.get('/recommendations/trending', async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 6;
        const products = await recommendationService.getTrendingProducts(limit);

        res.json({
            success: true,
            data: { products }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error getting trending products',
            error: error.message
        });
    }
});

// @route   GET /api/ai/recommendations/similar/:productId
// @desc    Get similar products
// @access  Public
router.get('/recommendations/similar/:productId', async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 4;
        const products = await recommendationService.getSimilarProducts(req.params.productId, limit);

        res.json({
            success: true,
            data: { products }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error getting similar products',
            error: error.message
        });
    }
});

// @route   GET /api/ai/recommendations/cart
// @desc    Get cart-based recommendations
// @access  Private
router.get('/recommendations/cart', protect, async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 4;

        const cart = await Cart.findOne({ user: req.user.id }).populate('items.product');
        const cartItems = cart ? cart.items : [];

        const products = await recommendationService.getCartBasedRecommendations(cartItems, limit);

        res.json({
            success: true,
            data: { products }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error getting cart recommendations',
            error: error.message
        });
    }
});

// @route   GET /api/ai/ai-picks
// @desc    Get AI curated picks
// @access  Public
router.get('/ai-picks', async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 8;
        const products = await recommendationService.getAIPicks(limit);

        res.json({
            success: true,
            data: { products }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error getting AI picks',
            error: error.message
        });
    }
});

// @route   GET /api/ai/sessions
// @desc    Get all AI chat sessions (Admin only)
// @access  Private/Admin
const ChatLog = require('../models/ChatLog');
router.get('/sessions', protect, authorize('admin'), async (req, res) => {
    try {
        const sessions = await ChatLog.find()
            .populate('user', 'name email')
            .populate('productRecommendations', 'name images')
            .sort({ updatedAt: -1 });
        res.json({
            success: true,
            data: { sessions }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching chat sessions',
            error: error.message
        });
    }
});

module.exports = router;
