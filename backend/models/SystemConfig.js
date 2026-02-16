const mongoose = require('mongoose');

const SystemConfigSchema = new mongoose.Schema({
    maintenanceMode: {
        type: Boolean,
        default: false
    },
    checkoutEnabled: {
        type: Boolean,
        default: true
    },
    chatbotEnabled: {
        type: Boolean,
        default: true
    },
    lowStockThreshold: {
        type: Number,
        default: 10
    },
    announcementBanner: {
        text: String,
        isActive: Boolean,
        link: String
    },
    updatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, { timestamps: true });

module.exports = mongoose.model('SystemConfig', SystemConfigSchema);
