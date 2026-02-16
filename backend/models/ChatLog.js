const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
    role: {
        type: String,
        enum: ['user', 'assistant'],
        required: true
    },
    content: {
        type: String,
        required: true
    },
    timestamp: {
        type: Date,
        default: Date.now
    }
});

const chatLogSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: false // Allow anonymous chats
    },
    sessionId: {
        type: String,
        required: true,
        index: true
    },
    messages: [messageSchema],
    context: {
        type: String,
        default: 'general'
    },
    productRecommendations: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product'
    }],
    satisfactionRating: {
        type: Number,
        min: 1,
        max: 5
    },
    resolved: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('ChatLog', chatLogSchema);
