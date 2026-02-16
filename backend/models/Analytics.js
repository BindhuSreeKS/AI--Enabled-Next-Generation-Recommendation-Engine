const mongoose = require('mongoose');

const analyticsSchema = new mongoose.Schema({
    type: {
        type: String,
        enum: ['sales', 'user_behavior', 'product_performance', 'chatbot_metrics', 'ai_recommendations'],
        required: true
    },
    date: {
        type: Date,
        required: true,
        default: Date.now
    },
    data: {
        type: mongoose.Schema.Types.Mixed,
        required: true
    },
    period: {
        type: String,
        enum: ['hourly', 'daily', 'weekly', 'monthly'],
        default: 'daily'
    }
}, {
    timestamps: true
});

analyticsSchema.index({ type: 1, date: -1 });
analyticsSchema.index({ period: 1 });

module.exports = mongoose.model('Analytics', analyticsSchema);
