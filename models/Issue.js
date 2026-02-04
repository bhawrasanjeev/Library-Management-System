const mongoose = require('mongoose');

const issueSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    book: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Book',
        required: true
    },
    issueDate: {
        type: Date,
        required: true,
        default: Date.now
    },
    dueDate: {
        type: Date,
        required: true
    },
    returnDate: {
        type: Date
    },
    status: {
        type: String,
        enum: ['issued', 'returned', 'overdue'],
        default: 'issued'
    },
    fine: {
        type: Number,
        default: 0,
        min: 0
    },
    reminderSent: {
        type: Boolean,
        default: false
    },
    overdueReminderSent: {
        type: Boolean,
        default: false
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

issueSchema.index({ status: 1, dueDate: 1 });
issueSchema.index({ user: 1, status: 1 });

module.exports = mongoose.model('Issue', issueSchema);
