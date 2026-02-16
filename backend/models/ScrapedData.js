const mongoose = require('mongoose');

const scrapedDataSchema = new mongoose.Schema({
    source: {
        type: String,
        required: true
    },
    url: {
        type: String,
        required: true
    },
    type: {
        type: String,
        enum: ['trend', 'pricing', 'style', 'color', 'other'],
        required: true
    },
    data: {
        type: mongoose.Schema.Types.Mixed,
        required: true
    },
    processed: {
        type: Boolean,
        default: false
    },
    insights: {
        type: mongoose.Schema.Types.Mixed,
        default: {}
    },
    scrapedAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

scrapedDataSchema.index({ type: 1, processed: 1 });
scrapedDataSchema.index({ scrapedAt: -1 });

module.exports = mongoose.model('ScrapedData', scrapedDataSchema);
