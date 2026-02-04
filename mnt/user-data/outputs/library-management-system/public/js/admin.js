// API Base URL
const API_BASE_URL = '/api';

// Load data on page load
document.addEventListener('DOMContentLoaded', () => {
    loadStatistics();
    loadRecentActivities();
    setupEventListeners();
});

// Setup event listeners
function setupEventListeners() {
    document.getElementById('sendRemindersBtn').addEventListener('click', sendReminders);
}

// Load statistics
async function loadStatistics() {
    try {
        const response = await fetch(`${API_BASE_URL}/admin/stats`);
        const result = await response.json();

        if (result.success) {
            displayStatistics(result.data);
            displayCategoryChart(result.data.booksByCategory);
        }
    } catch (error) {
        console.error('Error loading statistics:', error);
        document.getElementById('statsGrid').innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; color: #dc3545;">
                Failed to load statistics
            </div>
        `;
    }
}

// Display statistics
function displayStatistics(data) {
    const statsGrid = document.getElementById('statsGrid');
    statsGrid.innerHTML = `
        <div class="stat-card">
            <h3>Total Books</h3>
            <div class="number">${data.totalBooks}</div>
        </div>
        <div class="stat-card" style="border-left-color: #28a745;">
            <h3>Available Books</h3>
            <div class="number" style="color: #28a745;">${data.availableBooks}</div>
        </div>
        <div class="stat-card" style="border-left-color: #ffc107;">
            <h3>Currently Issued</h3>
            <div class="number" style="color: #ffc107;">${data.totalIssued}</div>
        </div>
        <div class="stat-card" style="border-left-color: #dc3545;">
            <h3>Overdue Books</h3>
            <div class="number" style="color: #dc3545;">${data.totalOverdue}</div>
        </div>
        <div class="stat-card" style="border-left-color: #17a2b8;">
            <h3>Total Students</h3>
            <div class="number" style="color: #17a2b8;">${data.totalUsers}</div>
        </div>
    `;
}

// Display category chart
function displayCategoryChart(categories) {
    const chartDiv = document.getElementById('categoryChart');
    
    if (!categories || categories.length === 0) {
        chartDiv.innerHTML = '<p style="text-align: center; color: #767676;">No data available</p>';
        return;
    }

    const total = categories.reduce((sum, cat) => sum + cat.count, 0);
    
    chartDiv.innerHTML = categories.map(cat => {
        const percentage = ((cat.count / total) * 100).toFixed(1);
        return `
            <div style="margin-bottom: 20px;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                    <span style="font-weight: 600; color: #4a4a4a;">${cat._id || 'Other'}</span>
                    <span style="color: #767676;">${cat.count} books (${percentage}%)</span>
                </div>
                <div style="background: #e0e0e0; height: 8px; border-radius: 4px; overflow: hidden;">
                    <div style="background: linear-gradient(90deg, #b11217, #d41419); height: 100%; width: ${percentage}%; transition: width 0.5s ease;"></div>
                </div>
            </div>
        `;
    }).join('');
}

// Load recent activities
async function loadRecentActivities() {
    try {
        const response = await fetch(`${API_BASE_URL}/admin/activities`);
        const result = await response.json();

        const tableBody = document.getElementById('activitiesTable');

        if (result.success && result.data.length > 0) {
            tableBody.innerHTML = result.data.map(issue => {
                const issueDate = new Date(issue.issueDate).toLocaleDateString('en-IN');
                const dueDate = new Date(issue.dueDate).toLocaleDateString('en-IN');
                
                let statusClass = 'status-issued';
                let statusText = issue.status;
                
                if (issue.status === 'overdue') {
                    statusClass = 'status-overdue';
                } else if (issue.status === 'returned') {
                    statusClass = 'status-returned';
                }

                return `
                    <tr>
                        <td>${issue.user?.name || 'N/A'} <br><small style="color: #767676;">${issue.user?.rollNumber || ''}</small></td>
                        <td>${issue.book?.title || 'N/A'} <br><small style="color: #767676;">${issue.book?.bookId || ''}</small></td>
                        <td>${issueDate}</td>
                        <td>${dueDate}</td>
                        <td><span class="status-badge ${statusClass}">${statusText}</span></td>
                    </tr>
                `;
            }).join('');
        } else {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="5" style="text-align: center; padding: 40px; color: #767676;">
                        No recent activities
                    </td>
                </tr>
            `;
        }
    } catch (error) {
        console.error('Error loading activities:', error);
        document.getElementById('activitiesTable').innerHTML = `
            <tr>
                <td colspan="5" style="text-align: center; padding: 40px; color: #dc3545;">
                    Failed to load activities
                </td>
            </tr>
        `;
    }
}

// Send reminders manually
async function sendReminders() {
    const button = document.getElementById('sendRemindersBtn');
    const resultDiv = document.getElementById('reminderResult');
    
    button.disabled = true;
    button.textContent = 'Sending...';
    resultDiv.innerHTML = '<div class="alert alert-info">Processing reminder check...</div>';

    try {
        const response = await fetch(`${API_BASE_URL}/admin/send-reminders`, {
            method: 'POST'
        });

        const result = await response.json();

        if (result.success) {
            resultDiv.innerHTML = `
                <div class="alert alert-success">
                    ✓ Reminder check completed successfully!<br>
                    <strong>Due date reminders sent:</strong> ${result.data.dueCount}<br>
                    <strong>Overdue notifications sent:</strong> ${result.data.overdueCount}
                </div>
            `;
        } else {
            resultDiv.innerHTML = `
                <div class="alert alert-error">
                    Failed to send reminders: ${result.message}
                </div>
            `;
        }
    } catch (error) {
        console.error('Error sending reminders:', error);
        resultDiv.innerHTML = `
            <div class="alert alert-error">
                An error occurred while sending reminders
            </div>
        `;
    } finally {
        button.disabled = false;
        button.textContent = 'Send Reminders Now';
        
        setTimeout(() => {
            resultDiv.innerHTML = '';
        }, 10000);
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
