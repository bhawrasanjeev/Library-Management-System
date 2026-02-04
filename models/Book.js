const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
    bookId: {
        type: String,
        required: [true, 'Please provide book ID'],
        unique: true,
        uppercase: true,
        trim: true
    },
    title: {
        type: String,
        required: [true, 'Please provide book title'],
        trim: true
    },
    author: {
        type: String,
        required: [true, 'Please provide author name'],
        trim: true
    },
    isbn: {
        type: String,
        unique: true,
        sparse: true,
        trim: true
    },
    publisher: {
        type: String,
        trim: true
    },
    category: {
        type: String,
        required: true,
        enum: ['Fiction', 'Non-Fiction', 'Science', 'Technology', 'Mathematics', 
               'Engineering', 'Literature', 'History', 'Biography', 'Reference', 'Other'],
        default: 'Other'
    },
    totalCopies: {
        type: Number,
        required: true,
        min: 1,
        default: 1
    },
    availableCopies: {
        type: Number,
        required: true,
        min: 0
    },
    shelf: {
        type: String,
        trim: true
    },
    publishedYear: {
        type: Number
    },
    isActive: {
        type: Boolean,
        default: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Ensure available copies never exceed total copies
bookSchema.pre('save', function(next) {
    if (this.availableCopies > this.totalCopies) {
        this.availableCopies = this.totalCopies;
    }
    next();
});

module.exports = mongoose.model('Book', bookSchema);
