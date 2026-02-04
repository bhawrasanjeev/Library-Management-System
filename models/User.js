const mongoose = require('mongoose');
const validator = require('validator');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please provide student name'],
        trim: true
    },
    rollNumber: {
        type: String,
        required: [true, 'Please provide roll number'],
        unique: true,
        uppercase: true,
        trim: true
    },
    email: {
        type: String,
        required: [true, 'Please provide email'],
        unique: true,
        lowercase: true,
        validate: [validator.isEmail, 'Please provide a valid email']
    },
    phone: {
        type: String,
        trim: true
    },
    department: {
        type: String,
        trim: true
    },
    year: {
        type: Number,
        min: 1,
        max: 5
    },
    isActive: {
        type: Boolean,
        default: true
    },
    booksIssued: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Issue'
    }],
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('User', userSchema);
