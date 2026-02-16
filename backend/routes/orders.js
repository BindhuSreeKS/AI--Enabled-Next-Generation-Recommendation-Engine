const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Payment = require('../models/Payment');
const Product = require('../models/Product');
const { protect, authorize } = require('../middleware/auth');

// @route   POST /api/orders
// @desc    Create new order
// @access  Private
router.post('/', protect, async (req, res) => {
    try {
        const { shippingAddress, paymentMethod, items, subtotal: bodySubtotal } = req.body;

        let orderItems = [];
        let subtotal = 0;
        let dbCart = await Cart.findOne({ user: req.user.id }).populate('items.product');

        if (items && items.length > 0) {
            // Use items provided in request body (for localStorage cart compatibility)
            orderItems = items.map(item => ({
                product: item.id || item.product,
                name: item.name,
                image: item.image || (item.images && item.images[0]),
                quantity: item.quantity,
                selectedSize: item.selectedSize || 'M',
                selectedColor: item.selectedColor || 'Original',
                price: item.price
            }));
            subtotal = bodySubtotal || orderItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
        } else if (dbCart && dbCart.items.length > 0) {
            // Prepare order items from database cart
            orderItems = dbCart.items.map(item => ({
                product: item.product._id,
                name: item.product.name,
                image: item.product.images[0],
                quantity: item.quantity,
                selectedSize: item.selectedSize || 'M',
                selectedColor: item.selectedColor || 'Original',
                price: item.price
            }));
            subtotal = dbCart.total || orderItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
        } else {
            return res.status(400).json({
                success: false,
                message: 'No items found in your order'
            });
        }

        // Calculate totals
        const shippingCharges = subtotal > 1000 ? 0 : 50;
        const tax = parseFloat((subtotal * 0.18).toFixed(2)); // 18% GST
        const total = subtotal + shippingCharges + tax;

        console.log('📦 Creating order with items:', orderItems.length);
        // Create order
        const order = await Order.create({
            user: req.user.id,
            items: orderItems,
            shippingAddress,
            paymentMethod,
            subtotal,
            shippingCharges,
            tax,
            total
        });
        console.log('✅ Order created:', order.orderNumber);

        console.log('💳 Creating payment record...');
        // Create payment record
        await Payment.create({
            order: order._id,
            user: req.user.id,
            amount: total,
            method: paymentMethod,
            status: paymentMethod === 'COD' ? 'Pending' : 'Completed',
            transactionId: `TXN${Date.now()}`,
            sandboxData: { demo: true, timestamp: new Date() }
        });
        console.log('✅ Payment record created');

        console.log('🔄 Updating stocks...');
        // Update product purchases and stock using ORDER ITEMS
        for (const item of orderItems) {
            await Product.findByIdAndUpdate(item.product, {
                $inc: { purchases: item.quantity, stock: -item.quantity }
            });
        }
        console.log('✅ Stocks updated');

        // Clear database cart if it exists
        if (dbCart) {
            dbCart.items = [];
            dbCart.total = 0;
            await dbCart.save();
            console.log('✅ Database cart cleared');
        }

        res.status(201).json({
            success: true,
            message: 'Order placed successfully',
            data: { order }
        });
    } catch (error) {
        console.error('❌ ORDER CREATION ERROR:', error);

        let errorMessage = error.message;
        if (error.name === 'ValidationError') {
            errorMessage = Object.values(error.errors).map(val => val.message).join(', ');
        }

        res.status(500).json({
            success: false,
            message: `Order creation failed: ${errorMessage}`,
            error: errorMessage,
            stack: error.stack
        });
    }
});

// @route   GET /api/orders
// @desc    Get user orders
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user.id }).sort({ createdAt: -1 });

        res.json({
            success: true,
            data: { orders }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching orders',
            error: error.message
        });
    }
});

// @route   GET /api/orders/:id
// @desc    Get order details
// @access  Private
router.get('/:id', protect, async (req, res) => {
    try {
        const order = await Order.findById(req.params.id).populate('items.product');

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        // Check if order belongs to user
        if (order.user.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to view this order'
            });
        }

        res.json({
            success: true,
            data: { order }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching order',
            error: error.message
        });
    }
});

// @route   GET /api/orders/admin/stats
// @desc    Get order statistics for dashboard
// @access  Private/Admin
router.get('/admin/stats', protect, authorize('admin'), async (req, res) => {
    try {
        const totalOrders = await Order.countDocuments();
        const orders = await Order.find();
        const totalRevenue = orders.reduce((acc, order) => acc + (order.total || 0), 0);

        // Category distribution based on CURRENT inventory (more resilient than order-based)
        const categories = await Product.aggregate([
            {
                $group: {
                    _id: "$category",
                    total: { $sum: 1 }
                }
            }
        ]);

        // Monthly sales for last 6 months
        const monthlySales = await Order.aggregate([
            {
                $group: {
                    _id: { $month: "$createdAt" },
                    total: { $sum: "$total" },
                    subtotal: { $sum: "$subtotal" },
                    count: { $sum: 1 }
                }
            },
            { $sort: { "_id": 1 } }
        ]);

        res.json({
            success: true,
            data: {
                totalOrders,
                totalRevenue,
                categories,
                monthlySales
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching stats',
            error: error.message
        });
    }
});

// @route   GET /api/orders/admin/all
// @desc    Get all orders (Admin)
// @access  Private/Admin
router.get('/admin/all', protect, authorize('admin'), async (req, res) => {
    try {
        const orders = await Order.find().populate('user', 'name email').sort({ createdAt: -1 });

        res.json({
            success: true,
            data: { orders }
        });
    } catch (error) {
        console.error('❌ ADMIN ORDERS ERROR:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching orders',
            error: error.message
        });
    }
});

// @route   PUT /api/orders/:id/status
// @desc    Update order status (Admin)
// @access  Private/Admin
router.put('/:id/status', protect, authorize('admin'), async (req, res) => {
    try {
        const { orderStatus } = req.body;

        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        order.orderStatus = orderStatus;

        if (orderStatus === 'Delivered') {
            order.deliveredAt = Date.now();
        }

        await order.save();

        res.json({
            success: true,
            message: 'Order status updated',
            data: { order }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating order status',
            error: error.message
        });
    }
});

module.exports = router;
