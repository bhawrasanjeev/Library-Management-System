const express = require('express');
const router = express.Router();
const User = require('../models/User');

// Get all active users
router.get('/', async (req, res) => {
    try {
        const users = await User.find({ isActive: true })
            .select('-__v')
            .sort('-createdAt');

        res.json({
            success: true,
            count: users.length,
            data: users
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Create new user (register student)
router.post('/', async (req, res) => {
    try {
        const body = req.body;
        if (!body || typeof body !== 'object') {
            return res.status(400).json({
                success: false,
                message: 'Invalid request body. Send JSON with name, rollNumber, email.'
            });
        }
        const name = (body.name && String(body.name).trim()) || '';
        const rollNumber = (body.rollNumber && String(body.rollNumber).trim()) || '';
        const email = (body.email && String(body.email).trim()) || '';

        if (!name || !rollNumber || !email) {
            return res.status(400).json({
                success: false,
                message: 'Name, roll number and email are required'
            });
        }

        const existing = await User.findOne({
            $or: [
                { rollNumber: rollNumber.toUpperCase() },
                { email: email.toLowerCase() }
            ]
        });

        if (existing) {
            return res.status(400).json({
                success: false,
                message: 'A student with this roll number or email already exists'
            });
        }

        const user = await User.create({
            name,
            rollNumber: rollNumber.toUpperCase(),
            email: email.toLowerCase(),
            phone: (body.phone && String(body.phone).trim()) || undefined,
            department: (body.department && String(body.department).trim()) || undefined,
            year: (body.year && parseInt(body.year, 10)) || undefined
        });

        res.status(201).json({
            success: true,
            message: 'Student registered successfully',
            data: user
        });
    } catch (error) {
        const message = error.name === 'ValidationError' && error.message
            ? error.message
            : (error.message || 'Failed to register student');
        res.status(400).json({
            success: false,
            message
        });
    }
});

// Delete user (soft delete)
router.delete('/:id', async (req, res) => {
    try {
        const user = await User.findByIdAndUpdate(
            req.params.id,
            { isActive: false },
            { new: true }
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.json({
            success: true,
            message: 'User removed successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;
