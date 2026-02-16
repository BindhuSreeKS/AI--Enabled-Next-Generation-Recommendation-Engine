const mongoose = require('mongoose');

const supportTicketSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    category: {
        type: String,
        enum: ['Order Issue', 'Payment Issue', 'Product Inquiry', 'Account Issue', 'Shipping', 'Returns & Refunds', 'Other'],
        required: [true, 'Please select a category']
    },
    subject: {
        type: String,
        required: [true, 'Subject is required'],
        trim: true,
        maxlength: [200, 'Subject cannot exceed 200 characters']
    },
    message: {
        type: String,
        required: [true, 'Message is required'],
        trim: true,
        maxlength: [2000, 'Message cannot exceed 2000 characters']
    },
    status: {
        type: String,
        enum: ['Open', 'In Progress', 'Resolved', 'Closed'],
        default: 'Open'
    },
    priority: {
        type: String,
        enum: ['Low', 'Medium', 'High', 'Urgent'],
        default: 'Medium'
    },
    orderId: {
        type: String,
        default: ''
    },
    adminResponse: {
        type: String,
        default: ''
    },
    resolvedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    resolvedAt: {
        type: Date
    },
    ticketNumber: {
        type: String,
        unique: true
    }
}, {
    timestamps: true
});

// Generate ticket number before saving
supportTicketSchema.pre('save', async function (next) {
    if (!this.ticketNumber) {
        const count = await mongoose.model('SupportTicket').countDocuments();
        this.ticketNumber = `TKT-${String(count + 1).padStart(5, '0')}`;
    }
    next();
});

module.exports = mongoose.model('SupportTicket', supportTicketSchema);
