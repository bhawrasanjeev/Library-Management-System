const express = require('express');
const router = express.Router();
const Issue = require('../models/Issue');
const Book = require('../models/Book');
const User = require('../models/User');

// Get all issues
router.get('/', async (req, res) => {
    try {
        const { status } = req.query;
        let query = {};

        if (status) {
            query.status = status;
        }

        const issues = await Issue.find(query)
            .populate('user', 'name rollNumber email')
            .populate('book', 'bookId title author')
            .sort('-issueDate');

        res.json({
            success: true,
            count: issues.length,
            data: issues
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Get issues by user
router.get('/user/:userId', async (req, res) => {
    try {
        const issues = await Issue.find({ user: req.params.userId })
            .populate('book', 'bookId title author')
            .sort('-issueDate');

        res.json({
            success: true,
            count: issues.length,
            data: issues
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Issue a book
router.post('/', async (req, res) => {
    try {
        const { userId, bookId, issueDate, dueDate } = req.body;

        // Find user
        const user = await User.findOne({
            $or: [{ _id: userId }, { rollNumber: userId.toUpperCase() }]
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Find book
        const book = await Book.findOne({
            $or: [{ _id: bookId }, { bookId: bookId.toUpperCase() }]
        });

        if (!book) {
            return res.status(404).json({
                success: false,
                message: 'Book not found'
            });
        }

        // Check if book is available
        if (book.availableCopies <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Book is not available'
            });
        }

        // Check if user already has this book
        const existingIssue = await Issue.findOne({
            user: user._id,
            book: book._id,
            status: 'issued'
        });

        if (existingIssue) {
            return res.status(400).json({
                success: false,
                message: 'User already has this book issued'
            });
        }

        // Create issue record
        const issue = await Issue.create({
            user: user._id,
            book: book._id,
            issueDate: issueDate || Date.now(),
            dueDate
        });

        // Update book availability
        book.availableCopies -= 1;
        await book.save();

        // Update user's issued books
        user.booksIssued.push(issue._id);
        await user.save();

        // Populate the response
        await issue.populate('user', 'name rollNumber email');
        await issue.populate('book', 'bookId title author');

        res.status(201).json({
            success: true,
            message: 'Book issued successfully',
            data: issue
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});

// Return a book
router.put('/:id/return', async (req, res) => {
    try {
        const issue = await Issue.findById(req.params.id)
            .populate('book')
            .populate('user');

        if (!issue) {
            return res.status(404).json({
                success: false,
                message: 'Issue record not found'
            });
        }

        if (issue.status === 'returned') {
            return res.status(400).json({
                success: false,
                message: 'Book already returned'
            });
        }

        // Calculate fine if overdue
        const returnDate = new Date();
        const dueDate = new Date(issue.dueDate);
        
        if (returnDate > dueDate) {
            const daysOverdue = Math.ceil((returnDate - dueDate) / (1000 * 60 * 60 * 24));
            issue.fine = daysOverdue * 5; // ₹5 per day
        }

        // Update issue record
        issue.returnDate = returnDate;
        issue.status = 'returned';
        await issue.save();

        // Update book availability
        const book = await Book.findById(issue.book._id);
        book.availableCopies += 1;
        await book.save();

        // Remove from user's issued books
        const user = await User.findById(issue.user._id);
        user.booksIssued = user.booksIssued.filter(
            bookId => bookId.toString() !== issue._id.toString()
        );
        await user.save();

        res.json({
            success: true,
            message: 'Book returned successfully',
            data: issue
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Get dashboard statistics
router.get('/stats/dashboard', async (req, res) => {
    try {
        const totalIssued = await Issue.countDocuments({ status: 'issued' });
        const totalOverdue = await Issue.countDocuments({ status: 'overdue' });
        const totalReturned = await Issue.countDocuments({ status: 'returned' });
        
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        
        const dueSoon = await Issue.countDocuments({
            status: 'issued',
            dueDate: { $gte: today, $lt: tomorrow }
        });

        res.json({
            success: true,
            data: {
                totalIssued,
                totalOverdue,
                totalReturned,
                dueSoon
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;
