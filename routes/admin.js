const express = require('express');
const router = express.Router();
const { runManualCheck } = require('../utils/scheduler');
const Book = require('../models/Book');
const User = require('../models/User');
const Issue = require('../models/Issue');

// Manually trigger reminder check
router.post('/send-reminders', async (req, res) => {
    try {
        const result = await runManualCheck();
        
        res.json({
            success: true,
            message: 'Reminder check completed',
            data: result
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Get system statistics
router.get('/stats', async (req, res) => {
    try {
        const totalBooks = await Book.countDocuments({ isActive: true });
        const totalUsers = await User.countDocuments({ isActive: true });
        const totalIssued = await Issue.countDocuments({ status: 'issued' });
        const totalOverdue = await Issue.countDocuments({ status: 'overdue' });
        
        const availableBooks = await Book.aggregate([
            { $match: { isActive: true } },
            { $group: { _id: null, total: { $sum: '$availableCopies' } } }
        ]);

        const booksByCategory = await Book.aggregate([
            { $match: { isActive: true } },
            { $group: { _id: '$category', count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]);

        res.json({
            success: true,
            data: {
                totalBooks,
                totalUsers,
                totalIssued,
                totalOverdue,
                availableBooks: availableBooks[0]?.total || 0,
                booksByCategory
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Get recent activities
router.get('/activities', async (req, res) => {
    try {
        const recentIssues = await Issue.find()
            .populate('user', 'name rollNumber')
            .populate('book', 'title bookId')
            .sort('-createdAt')
            .limit(10);

        res.json({
            success: true,
            data: recentIssues
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;
