const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const SupportTicket = require('../models/SupportTicket');
const { protect, authorize } = require('../middleware/auth');
const { validate } = require('../middleware/validation');

// @route   POST /api/support
// @desc    Create a new support ticket
// @access  Private
router.post('/', protect, [
    body('category').notEmpty().withMessage('Category is required'),
    body('subject').trim().notEmpty().withMessage('Subject is required'),
    body('message').trim().notEmpty().withMessage('Message is required')
], validate, async (req, res) => {
    try {
        const { category, subject, message, orderId, priority } = req.body;

        const ticket = await SupportTicket.create({
            user: req.user.id,
            category,
            subject,
            message,
            orderId: orderId || '',
            priority: priority || 'Medium'
        });

        res.status(201).json({
            success: true,
            message: 'Support ticket created successfully',
            data: { ticket }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error creating support ticket',
            error: error.message
        });
    }
});

// @route   GET /api/support
// @desc    Get user's support tickets
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        const tickets = await SupportTicket.find({ user: req.user.id })
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            data: { tickets }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching support tickets',
            error: error.message
        });
    }
});

// @route   GET /api/support/:id
// @desc    Get single support ticket
// @access  Private
router.get('/:id', protect, async (req, res) => {
    try {
        const ticket = await SupportTicket.findById(req.params.id)
            .populate('user', 'name email')
            .populate('resolvedBy', 'name');

        if (!ticket) {
            return res.status(404).json({
                success: false,
                message: 'Ticket not found'
            });
        }

        // Check if user owns the ticket or is admin/support
        if (ticket.user._id.toString() !== req.user.id &&
            !['admin', 'support'].includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to view this ticket'
            });
        }

        res.json({
            success: true,
            data: { ticket }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching ticket',
            error: error.message
        });
    }
});

// @route   GET /api/support/admin/all
// @desc    Get all support tickets (Admin/Support only)
// @access  Private/Admin/Support
router.get('/admin/all', protect, authorize('admin', 'support'), async (req, res) => {
    try {
        const { status, category, priority } = req.query;
        let query = {};

        if (status) query.status = status;
        if (category) query.category = category;
        if (priority) query.priority = priority;

        const tickets = await SupportTicket.find(query)
            .populate('user', 'name email')
            .populate('resolvedBy', 'name')
            .sort({ createdAt: -1 });

        // Get stats
        const stats = {
            total: await SupportTicket.countDocuments(),
            open: await SupportTicket.countDocuments({ status: 'Open' }),
            inProgress: await SupportTicket.countDocuments({ status: 'In Progress' }),
            resolved: await SupportTicket.countDocuments({ status: 'Resolved' }),
            closed: await SupportTicket.countDocuments({ status: 'Closed' })
        };

        res.json({
            success: true,
            data: { tickets, stats }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching tickets',
            error: error.message
        });
    }
});

// @route   PUT /api/support/:id/status
// @desc    Update ticket status (Admin/Support only)
// @access  Private/Admin/Support
router.put('/:id/status', protect, authorize('admin', 'support'), async (req, res) => {
    try {
        const { status } = req.body;

        const ticket = await SupportTicket.findById(req.params.id);

        if (!ticket) {
            return res.status(404).json({
                success: false,
                message: 'Ticket not found'
            });
        }

        ticket.status = status;

        if (status === 'Resolved' || status === 'Closed') {
            ticket.resolvedBy = req.user.id;
            ticket.resolvedAt = Date.now();
        }

        await ticket.save();

        res.json({
            success: true,
            message: 'Ticket status updated',
            data: { ticket }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating ticket status',
            error: error.message
        });
    }
});

// @route   PUT /api/support/:id/respond
// @desc    Add admin response to ticket (Admin/Support only)
// @access  Private/Admin/Support
router.put('/:id/respond', protect, authorize('admin', 'support'), [
    body('response').trim().notEmpty().withMessage('Response is required')
], validate, async (req, res) => {
    try {
        const { response } = req.body;

        const ticket = await SupportTicket.findById(req.params.id);

        if (!ticket) {
            return res.status(404).json({
                success: false,
                message: 'Ticket not found'
            });
        }

        ticket.adminResponse = response;
        ticket.status = 'In Progress';
        await ticket.save();

        res.json({
            success: true,
            message: 'Response added successfully',
            data: { ticket }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error adding response',
            error: error.message
        });
    }
});

module.exports = router;
