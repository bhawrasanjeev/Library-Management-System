const express = require('express');
const router = express.Router();
const User = require('../models/User');

// Get all users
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

// Get single user by ID or roll number
router.get('/:identifier', async (req, res) => {
    try {
        const user = await User.findOne({
            $or: [
                { _id: req.params.identifier },
                { rollNumber: req.params.identifier.toUpperCase() }
            ],
            isActive: true
        }).populate('booksIssued');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.json({
            success: true,
            data: user
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Create new user
router.post('/', async (req, res) => {
    try {
        const { name, rollNumber, email, phone, department, year } = req.body;

        // Check if user already exists
        const existingUser = await User.findOne({
            $or: [{ rollNumber: rollNumber.toUpperCase() }, { email: email.toLowerCase() }]
        });

        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'User with this roll number or email already exists'
            });
        }

        const user = await User.create({
            name,
            rollNumber: rollNumber.toUpperCase(),
            email: email.toLowerCase(),
            phone,
            department,
            year
        });

        res.status(201).json({
            success: true,
            message: 'User registered successfully',
            data: user
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});

// Update user
router.put('/:id', async (req, res) => {
    try {
        const user = await User.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.json({
            success: true,
            message: 'User updated successfully',
            data: user
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});

// Soft delete user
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
            message: 'User deactivated successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;
