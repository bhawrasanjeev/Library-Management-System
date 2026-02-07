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

// Valid category enum (must match Book model)
const VALID_CATEGORIES = ['Fiction', 'Non-Fiction', 'Science', 'Technology', 'Mathematics',
    'Engineering', 'Literature', 'History', 'Biography', 'Reference', 'Other'];

// Create new book
router.post('/', async (req, res) => {
    try {
        const body = req.body;
        if (!body || typeof body !== 'object') {
            return res.status(400).json({
                success: false,
                message: 'Invalid request body. Send JSON with bookId, title, author.'
            });
        }
        const { bookId, title, author, isbn, publisher, category, totalCopies, shelf, publishedYear } = body;

        if (!bookId || !title || !author) {
            return res.status(400).json({
                success: false,
                message: 'Book ID, title and author are required'
            });
        }

        const safeBookId = String(bookId).trim().toUpperCase();
        const safeIsbn = (isbn && String(isbn).trim()) ? String(isbn).trim() : undefined;
        const safeCategory = (category && VALID_CATEGORIES.includes(category)) ? category : 'Other';
        const safeTotalCopies = Math.max(1, parseInt(totalCopies, 10) || 1);

        // Check if book already exists (only by isbn if provided)
        const orConditions = [{ bookId: safeBookId }];
        if (safeIsbn) orConditions.push({ isbn: safeIsbn });
        const existingBook = await Book.findOne({ $or: orConditions });

        if (existingBook) {
            return res.status(400).json({
                success: false,
                message: 'Book with this ID or ISBN already exists'
            });
        }

        const createPayload = {
            bookId: safeBookId,
            title: String(title).trim(),
            author: String(author).trim(),
            publisher: (publisher && String(publisher).trim()) || undefined,
            category: safeCategory,
            totalCopies: safeTotalCopies,
            availableCopies: safeTotalCopies,
            shelf: (shelf && String(shelf).trim()) || undefined,
            publishedYear: (publishedYear && parseInt(publishedYear, 10)) || undefined
        };
        if (safeIsbn) createPayload.isbn = safeIsbn;

        const book = await Book.create(createPayload);

        res.status(201).json({
            success: true,
            message: 'Book added successfully',
            data: book
        });
    } catch (error) {
        const message = error.name === 'ValidationError' && error.message
            ? error.message
            : (error.message || 'Failed to add book');
        res.status(400).json({
            success: false,
            message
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
