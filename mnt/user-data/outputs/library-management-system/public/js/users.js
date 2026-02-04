// API Base URL
const API_BASE_URL = '/api';

let allUsers = [];

// Load users on page load
document.addEventListener('DOMContentLoaded', () => {
    loadUsers();
    setupEventListeners();
});

// Setup event listeners
function setupEventListeners() {
    document.getElementById('searchInput').addEventListener('input', filterUsers);
}

// Handle form submission
document.getElementById('userForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = {
        name: document.getElementById('name').value,
        rollNumber: document.getElementById('rollNumber').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        department: document.getElementById('department').value,
        year: document.getElementById('year').value ? parseInt(document.getElementById('year').value) : undefined
    };

    try {
        const response = await fetch(`${API_BASE_URL}/users`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });

        const result = await response.json();

        if (result.success) {
            showMessage('Student registered successfully!', 'success');
            document.getElementById('userForm').reset();
            loadUsers();
        } else {
            showMessage(result.message || 'Failed to register student', 'error');
        }
    } catch (error) {
        console.error('Error registering student:', error);
        showMessage('An error occurred. Please try again.', 'error');
    }
});

// Load all users
async function loadUsers() {
    try {
        const response = await fetch(`${API_BASE_URL}/users`);
        const result = await response.json();

        if (result.success) {
            allUsers = result.data;
            displayUsers(allUsers);
        }
    } catch (error) {
        console.error('Error loading users:', error);
        document.getElementById('usersTable').innerHTML = `
            <tr>
                <td colspan="7" style="text-align: center; padding: 40px; color: #dc3545;">
                    Failed to load students
                </td>
            </tr>
        `;
    }
}

// Display users in table
function displayUsers(users) {
    const tableBody = document.getElementById('usersTable');

    if (users.length > 0) {
        tableBody.innerHTML = users.map(user => {
            const registeredDate = new Date(user.createdAt).toLocaleDateString('en-IN');
            const yearText = user.year ? getYearText(user.year) : '-';
            
            return `
                <tr>
                    <td><strong>${user.rollNumber}</strong></td>
                    <td>${user.name}</td>
                    <td>${user.email}</td>
                    <td>${user.department || '-'}</td>
                    <td>${yearText}</td>
                    <td><strong style="color: ${user.booksIssued.length > 0 ? '#ffc107' : '#28a745'}">
                        ${user.booksIssued.length}
                    </strong></td>
                    <td>${registeredDate}</td>
                </tr>
            `;
        }).join('');
    } else {
        tableBody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align: center; padding: 40px; color: #767676;">
                    No students registered
                </td>
            </tr>
        `;
    }
}

// Filter users
function filterUsers() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();

    if (searchTerm) {
        const filtered = allUsers.filter(user => 
            user.name.toLowerCase().includes(searchTerm) ||
            user.rollNumber.toLowerCase().includes(searchTerm) ||
            user.email.toLowerCase().includes(searchTerm) ||
            (user.department && user.department.toLowerCase().includes(searchTerm))
        );
        displayUsers(filtered);
    } else {
        displayUsers(allUsers);
    }
}

// Get year text
function getYearText(year) {
    const yearMap = {
        1: 'First Year',
        2: 'Second Year',
        3: 'Third Year',
        4: 'Fourth Year',
        5: 'Fifth Year'
    };
    return yearMap[year] || year;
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
