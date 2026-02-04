const express = require('express');
const router = express.Router();
const Book = require('../models/Book');

router.get('/', async (req, res) => {
    try {
        const { category, available } = req.query;
        let query = { isActive: true };

        if (category) {
            query.category = category;
        }

        if (available === 'true') {
            query.availableCopies = { $gt: 0 };
        }

        const books = await Book.find(query)
            .select('-__v')
            .sort('-createdAt');

        res.json({
            success: true,
            count: books.length,
            data: books
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Search books
router.get('/search', async (req, res) => {
    try {
        const { q } = req.query;

        if (!q) {
            return res.status(400).json({
                success: false,
                message: 'Search query required'
            });
        }

        const books = await Book.find({
            isActive: true,
            $or: [
                { title: { $regex: q, $options: 'i' } },
                { author: { $regex: q, $options: 'i' } },
                { bookId: { $regex: q, $options: 'i' } },
                { isbn: { $regex: q, $options: 'i' } }
            ]
        });

        res.json({
            success: true,
            count: books.length,
            data: books
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Get single book by ID or bookId
router.get('/:identifier', async (req, res) => {
    try {
        const book = await Book.findOne({
            $or: [
                { _id: req.params.identifier },
                { bookId: req.params.identifier.toUpperCase() }
            ],
            isActive: true
        });

        if (!book) {
            return res.status(404).json({
                success: false,
                message: 'Book not found'
            });
        }

        res.json({
            success: true,
            data: book
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Create new book
router.post('/', async (req, res) => {
    try {
        const { bookId, title, author, isbn, publisher, category, totalCopies, shelf, publishedYear } = req.body;

        // Check if book already exists
        const existingBook = await Book.findOne({
            $or: [
                { bookId: bookId.toUpperCase() },
                { isbn: isbn }
            ]
        });

        if (existingBook) {
            return res.status(400).json({
                success: false,
                message: 'Book with this ID or ISBN already exists'
            });
        }

        const book = await Book.create({
            bookId: bookId.toUpperCase(),
            title,
            author,
            isbn,
            publisher,
            category,
            totalCopies,
            availableCopies: totalCopies,
            shelf,
            publishedYear
        });

        res.status(201).json({
            success: true,
            message: 'Book added successfully',
            data: book
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});

// Update book
router.put('/:id', async (req, res) => {
    try {
        const book = await Book.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!book) {
            return res.status(404).json({
                success: false,
                message: 'Book not found'
            });
        }

        res.json({
            success: true,
            message: 'Book updated successfully',
            data: book
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});

// Soft delete book
router.delete('/:id', async (req, res) => {
    try {
        const book = await Book.findByIdAndUpdate(
            req.params.id,
            { isActive: false },
            { new: true }
        );

        if (!book) {
            return res.status(404).json({
                success: false,
                message: 'Book not found'
            });
        }

        res.json({
            success: true,
            message: 'Book removed successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;
