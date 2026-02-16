const express = require('express');
const router = express.Router();
const SystemConfig = require('../models/SystemConfig');
const { protect, authorize } = require('../middleware/auth');

// @route   GET /api/system/config
// @desc    Get system configuration
// @access  Public
router.get('/config', async (req, res) => {
    try {
        let config = await SystemConfig.findOne();
        if (!config) {
            config = await SystemConfig.create({});
        }
        res.json({
            success: true,
            data: { config }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching system config',
            error: error.message
        });
    }
});

// @route   PUT /api/system/config
// @desc    Update system configuration (Admin only)
// @access  Private/Admin
router.put('/config', protect, authorize('admin'), async (req, res) => {
    try {
        let config = await SystemConfig.findOne();
        if (!config) {
            config = new SystemConfig(req.body);
        } else {
            Object.assign(config, req.body);
        }
        config.updatedBy = req.user.id;
        await config.save();
        res.json({
            success: true,
            message: 'System configuration updated',
            data: { config }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating system config',
            error: error.message
        });
    }
});

module.exports = router;
