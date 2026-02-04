const API_BASE_URL = '/api';

// Load statistics on page load
document.addEventListener('DOMContentLoaded', () => {
    loadStatistics();
});

// Load dashboard statistics
async function loadStatistics() {
    try {
        const response = await fetch(`${API_BASE_URL}/admin/stats`);
        const result = await response.json();

        if (result.success) {
            const statsGrid = document.getElementById('statsGrid');
            statsGrid.innerHTML = `
                <div class="stat-card">
                    <h3>Total Books</h3>
                    <div class="number">${result.data.totalBooks}</div>
                </div>
                <div class="stat-card" style="border-left-color: #28a745;">
                    <h3>Available Books</h3>
                    <div class="number" style="color: #28a745;">${result.data.availableBooks}</div>
                </div>
                <div class="stat-card" style="border-left-color: #ffc107;">
                    <h3>Currently Issued</h3>
                    <div class="number" style="color: #ffc107;">${result.data.totalIssued}</div>
                </div>
                <div class="stat-card" style="border-left-color: #dc3545;">
                    <h3>Overdue Books</h3>
                    <div class="number" style="color: #dc3545;">${result.data.totalOverdue}</div>
                </div>
                <div class="stat-card" style="border-left-color: #17a2b8;">
                    <h3>Registered Students</h3>
                    <div class="number" style="color: #17a2b8;">${result.data.totalUsers}</div>
                </div>
            `;
        }
    } catch (error) {
        console.error('Error loading statistics:', error);
        document.getElementById('statsGrid').innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; color: #dc3545;">
                Failed to load statistics. Please try again later.
            </div>
        `;
    }
}
