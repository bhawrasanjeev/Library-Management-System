(function () { window.API_BASE = window.API_BASE || ''; })();
const API_BASE_URL = (window.API_BASE || '') + '/api';
let allUsers = [];

document.addEventListener('DOMContentLoaded', () => {
    loadUsers();
    const searchEl = document.getElementById('searchInput');
    if (searchEl) searchEl.addEventListener('input', filterUsers);
    const form = document.getElementById('userForm');
    if (form) form.addEventListener('submit', handleSubmit);
});

async function handleSubmit(e) {
    e.preventDefault();
    const data = {
        name: document.getElementById('name').value,
        rollNumber: document.getElementById('rollNumber').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        department: document.getElementById('department').value,
        year: document.getElementById('year').value ? parseInt(document.getElementById('year').value, 10) : undefined
    };
    try {
        const res = await fetch(`${API_BASE_URL}/users`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        const result = await res.json();
        const messageArea = document.getElementById('messageArea');
        if (result.success) {
            messageArea.textContent = 'Student registered successfully';
            document.getElementById('userForm').reset();
            loadUsers();
        } else {
            messageArea.textContent = result.message || 'Failed to register student';
        }
    } catch (err) {
        const messageArea = document.getElementById('messageArea');
        if (messageArea) messageArea.textContent = 'Network error. Please try again.';
    }
}

async function loadUsers() {
    const table = document.getElementById('usersTable');
    if (!table) return;
    try {
        const res = await fetch(`${API_BASE_URL}/users`);
        const result = await res.json();
        const users = (result.success && result.data) ? result.data : [];
        allUsers = users;
        displayUsers(users);
    } catch (err) {
        table.innerHTML = '<tr><td colspan="7" style="text-align:center">Failed to load students</td></tr>';
    }
}

function displayUsers(users) {
    const table = document.getElementById('usersTable');
    if (!table) return;
    if (!users.length) {
        table.innerHTML = '<tr><td colspan="7" style="text-align:center">No students registered</td></tr>';
        return;
    }
    table.innerHTML = users.map(u => `
        <tr>
            <td>${u.rollNumber || ''}</td>
            <td>${u.name}</td>
            <td>${u.email}</td>
            <td>${u.department || ''}</td>
            <td>${u.year || ''}</td>
            <td>${u.booksIssued ? u.booksIssued.length : 0}</td>
            <td>${u.createdAt ? new Date(u.createdAt).toLocaleDateString() : ''}</td>
        </tr>
    `).join('');
}

function filterUsers() {
    const q = (document.getElementById('searchInput') || {}).value || '';
    if (!q.trim()) {
        displayUsers(allUsers);
        return;
    }
    const term = q.toLowerCase();
    const filtered = allUsers.filter(u =>
        (u.name && u.name.toLowerCase().includes(term)) ||
        (u.rollNumber && u.rollNumber.toLowerCase().includes(term)) ||
        (u.email && u.email.toLowerCase().includes(term)) ||
        (u.department && u.department.toLowerCase().includes(term))
    );
    displayUsers(filtered);
}
