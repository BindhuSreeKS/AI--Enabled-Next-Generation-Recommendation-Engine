const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
    order: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Order',
        required: true
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    amount: {
        type: Number,
        required: true
    },
    method: {
        type: String,
        required: true,
        enum: ['COD', 'Card', 'UPI', 'Wallet', 'PhonePe', 'Google Pay']
    },
    status: {
        type: String,
        enum: ['Pending', 'Completed', 'Failed', 'Refunded'],
        default: 'Pending'
    },
    transactionId: {
        type: String,
        unique: true,
        sparse: true
    },
    sandboxData: {
        type: mongoose.Schema.Types.Mixed,
        default: {}
    },
    failureReason: String,
    refundedAt: Date,
    refundAmount: Number
}, {
    timestamps: true
});

module.exports = mongoose.model('Payment', paymentSchema);
