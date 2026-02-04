// API Base URL
const API_BASE_URL = '/api';

let allBooks = [];

// Load books on page load
document.addEventListener('DOMContentLoaded', () => {
    loadBooks();
    setupEventListeners();
});

// Setup event listeners
function setupEventListeners() {
    document.getElementById('searchInput').addEventListener('input', filterBooks);
    document.getElementById('categoryFilter').addEventListener('change', filterBooks);
}

// Handle form submission
document.getElementById('bookForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = {
        bookId: document.getElementById('bookId').value,
        title: document.getElementById('title').value,
        author: document.getElementById('author').value,
        isbn: document.getElementById('isbn').value,
        publisher: document.getElementById('publisher').value,
        category: document.getElementById('category').value,
        totalCopies: parseInt(document.getElementById('totalCopies').value),
        shelf: document.getElementById('shelf').value,
        publishedYear: document.getElementById('publishedYear').value ? 
                       parseInt(document.getElementById('publishedYear').value) : undefined
    };

    try {
        const response = await fetch(`${API_BASE_URL}/books`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });

        const result = await response.json();

        if (result.success) {
            showMessage('Book added successfully!', 'success');
            document.getElementById('bookForm').reset();
            loadBooks();
        } else {
            showMessage(result.message || 'Failed to add book', 'error');
        }
    } catch (error) {
        console.error('Error adding book:', error);
        showMessage('An error occurred. Please try again.', 'error');
    }
});

// Load all books
async function loadBooks() {
    try {
        const response = await fetch(`${API_BASE_URL}/books`);
        const result = await response.json();

        if (result.success) {
            allBooks = result.data;
            displayBooks(allBooks);
        }
    } catch (error) {
        console.error('Error loading books:', error);
        document.getElementById('booksTable').innerHTML = `
            <tr>
                <td colspan="8" style="text-align: center; padding: 40px; color: #dc3545;">
                    Failed to load books
                </td>
            </tr>
        `;
    }
}

// Display books in table
function displayBooks(books) {
    const tableBody = document.getElementById('booksTable');

    if (books.length > 0) {
        tableBody.innerHTML = books.map(book => `
            <tr>
                <td><strong>${book.bookId}</strong></td>
                <td>${book.title}</td>
                <td>${book.author}</td>
                <td>${book.category}</td>
                <td>${book.totalCopies}</td>
                <td><strong style="color: ${book.availableCopies > 0 ? '#28a745' : '#dc3545'}">
                    ${book.availableCopies}
                </strong></td>
                <td>${book.shelf || '-'}</td>
                <td>
                    <button class="btn-secondary" onclick="deleteBook('${book._id}', '${book.title}')" 
                            style="padding: 8px 16px; font-size: 13px;">
                        Remove
                    </button>
                </td>
            </tr>
        `).join('');
    } else {
        tableBody.innerHTML = `
            <tr>
                <td colspan="8" style="text-align: center; padding: 40px; color: #767676;">
                    No books found
                </td>
            </tr>
        `;
    }
}

// Filter books
function filterBooks() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const selectedCategory = document.getElementById('categoryFilter').value;

    let filtered = allBooks;

    if (searchTerm) {
        filtered = filtered.filter(book => 
            book.title.toLowerCase().includes(searchTerm) ||
            book.author.toLowerCase().includes(searchTerm) ||
            book.bookId.toLowerCase().includes(searchTerm) ||
            (book.isbn && book.isbn.toLowerCase().includes(searchTerm))
        );
    }

    if (selectedCategory) {
        filtered = filtered.filter(book => book.category === selectedCategory);
    }

    displayBooks(filtered);
}

// Delete book
async function deleteBook(bookId, bookTitle) {
    if (!confirm(`Are you sure you want to remove "${bookTitle}" from the library?`)) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/books/${bookId}`, {
            method: 'DELETE'
        });

        const result = await response.json();

        if (result.success) {
            showMessage('Book removed successfully!', 'success');
            loadBooks();
        } else {
            showMessage(result.message || 'Failed to remove book', 'error');
        }
    } catch (error) {
        console.error('Error deleting book:', error);
        showMessage('An error occurred. Please try again.', 'error');
    }
}

// Show message
function showMessage(message, type) {
    const messageArea = document.getElementById('messageArea');
    const className = type === 'success' ? 'alert-success' : 'alert-error';
    
    messageArea.innerHTML = `
        <div class="alert ${className}">
            ${message}
        </div>
    `;

    setTimeout(() => {
        messageArea.innerHTML = '';
    }, 5000);
}
