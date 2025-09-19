// ===================================
// ADMIN DASHBOARD FUNCTIONALITY
// Main JavaScript for Admin Operations
// ===================================

// Global admin data
let adminData = {
    issues: [
        {
            id: 1001,
            title: 'Large pothole causing traffic jam',
            category: 'pothole',
            status: 'pending',
            priority: 'high',
            reporter: 'Rajesh Kumar',
            reporterEmail: 'rajesh.kumar@email.com',
            location: 'Main Street, Ranchi',
            date: '2024-01-15',
            description: 'Large pothole near bus stop causing severe traffic congestion',
            images: ['pothole1.jpg', 'pothole2.jpg'],
            assignedTo: null,
            comments: []
        },
        {
            id: 1002,
            title: 'Street light not working for 1 week',
            category: 'streetlight',
            status: 'in_progress',
            priority: 'medium',
            reporter: 'Priya Sharma',
            reporterEmail: 'priya.sharma@email.com',
            location: 'Park Road, Jamshedpur',
            date: '2024-01-14',
            description: 'Street light pole damaged, area is very dark at night',
            images: ['streetlight1.jpg'],
            assignedTo: 'Maintenance Team A',
            comments: [
                { user: 'Admin', comment: 'Assigned to maintenance team', date: '2024-01-14' }
            ]
        },
        {
            id: 1003,
            title: 'Garbage overflowing for 3 days',
            category: 'garbage',
            status: 'resolved',
            priority: 'medium',
            reporter: 'Amit Singh',
            reporterEmail: 'amit.singh@email.com',
            location: 'Gandhi Park, Dhanbad',
            date: '2024-01-13',
            description: 'Garbage bins overflowing in residential area',
            images: [],
            assignedTo: 'Sanitation Dept',
            comments: [
                { user: 'Admin', comment: 'Issue resolved by sanitation department', date: '2024-01-15' }
            ]
        },
        {
            id: 1004,
            title: 'Emergency: Water pipeline burst',
            category: 'water',
            status: 'pending',
            priority: 'emergency',
            reporter: 'Sunita Devi',
            reporterEmail: 'sunita.devi@email.com',
            location: 'Station Road, Bokaro',
            date: '2024-01-15',
            description: 'Major water pipeline burst causing flooding on road',
            images: ['water1.jpg', 'water2.jpg', 'water3.jpg'],
            assignedTo: null,
            comments: []
        },
        {
            id: 1005,
            title: 'Frequent power outages in colony',
            category: 'electricity',
            status: 'in_progress',
            priority: 'high',
            reporter: 'Ravi Gupta',
            reporterEmail: 'ravi.gupta@email.com',
            location: 'Shyamali Colony, Ranchi',
            date: '2024-01-12',
            description: 'Daily power cuts for 4-6 hours affecting residents',
            images: [],
            assignedTo: 'Electricity Board',
            comments: [
                { user: 'Admin', comment: 'Escalated to electricity board', date: '2024-01-13' }
            ]
        }
    ],
    users: [
        {
            id: 101,
            name: 'Rajesh Kumar',
            email: 'rajesh.kumar@email.com',
            role: 'citizen',
            status: 'active',
            issuesReported: 5,
            joinDate: '2023-12-15',
            avatar: 'https://via.placeholder.com/40',
            phone: '+91-9876543210',
            location: 'Ranchi'
        },
        {
            id: 102,
            name: 'Priya Sharma',
            email: 'priya.sharma@email.com',
            role: 'citizen',
            status: 'active',
            issuesReported: 3,
            joinDate: '2023-11-20',
            avatar: 'https://via.placeholder.com/40',
            phone: '+91-9876543211',
            location: 'Jamshedpur'
        },
        {
            id: 103,
            name: 'Amit Singh',
            email: 'amit.singh@email.com',
            role: 'moderator',
            status: 'active',
            issuesReported: 8,
            joinDate: '2023-10-05',
            avatar: 'https://via.placeholder.com/40',
            phone: '+91-9876543212',
            location: 'Dhanbad'
        },
        {
            id: 104,
            name: 'Sunita Devi',
            email: 'sunita.devi@email.com',
            role: 'citizen',
            status: 'suspended',
            issuesReported: 2,
            joinDate: '2024-01-01',
            avatar: 'https://via.placeholder.com/40',
            phone: '+91-9876543213',
            location: 'Bokaro'
        },
        {
            id: 105,
            name: 'Ravi Gupta',
            email: 'ravi.gupta@email.com',
            role: 'citizen',
            status: 'active',
            issuesReported: 7,
            joinDate: '2023-09-12',
            avatar: 'https://via.placeholder.com/40',
            phone: '+91-9876543214',
            location: 'Ranchi'
        }
    ],
    systemLogs: [
        {
            timestamp: '2024-01-15 14:30:25',
            level: 'INFO',
            message: 'New issue reported: ID #1004',
            module: 'IssueManager'
        },
        {
            timestamp: '2024-01-15 14:15:42',
            level: 'INFO',
            message: 'User Rajesh Kumar logged in',
            module: 'Authentication'
        },
        {
            timestamp: '2024-01-15 13:45:18',
            level: 'WARNING',
            message: 'High memory usage detected (85%)',
            module: 'SystemMonitor'
        },
        {
            timestamp: '2024-01-15 12:30:00',
            level: 'INFO',
            message: 'Daily backup completed successfully',
            module: 'BackupService'
        },
        {
            timestamp: '2024-01-15 11:22:15',
            level: 'ERROR',
            message: 'Email service temporarily unavailable',
            module: 'NotificationService'
        }
    ]
};

// Current section and pagination
let currentSection = 'overview';
let currentPage = {
    issues: 1,
    users: 1
};
const itemsPerPage = 10;

// Initialize admin dashboard
document.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.includes('admin-dashboard.html')) {
        initializeAdminDashboard();
    }
});

function initializeAdminDashboard() {
    console.log('Initializing Admin Dashboard...');
    
    // Setup sidebar navigation
    setupSidebarNavigation();
    
    // Setup header functionality
    setupAdminHeader();
    
    // Load initial data
    loadDashboardData();
    
    // Initialize charts
    initializeAdminCharts();
    
    console.log('Admin Dashboard initialized successfully');
}

// Sidebar navigation
function setupSidebarNavigation() {
    const sidebarToggle = document.getElementById('sidebarToggle');
    const adminSidebar = document.getElementById('adminSidebar');
    const navItems = document.querySelectorAll('.nav-item');
    
    // Sidebar toggle
    if (sidebarToggle && adminSidebar) {
        sidebarToggle.addEventListener('click', function() {
            adminSidebar.classList.toggle('collapsed');
        });
    }
    
    // Navigation items
    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const section = this.getAttribute('data-section');
            if (section) {
                showAdminSection(section);
            }
        });
    });
}

// Show admin section
function showAdminSection(sectionId) {
    currentSection = sectionId;
    
    // Hide all sections
    const sections = document.querySelectorAll('.admin-section');
    sections.forEach(section => {
        section.classList.remove('active');
    });
    
    // Show target section
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
    }
    
    // Update navigation
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.classList.remove('active');
        if (item.getAttribute('data-section') === sectionId) {
            item.classList.add('active');
        }
    });
    
    // Load section-specific data
    loadSectionData(sectionId);
}

// Load section data
function loadSectionData(sectionId) {
    switch (sectionId) {
        case 'overview':
            loadOverviewData();
            break;
        case 'issues':
            loadIssuesData();
            break;
        case 'users':
            loadUsersData();
            break;
        case 'reports':
            loadReportsData();
            break;
        case 'settings':
            loadSettingsData();
            break;
        case 'logs':
            loadSystemLogs();
            break;
        default:
            break;
    }
}

// Load overview data
function loadOverviewData() {
    // Update metrics
    updateMetrics();
    
    // Load recent issues
    loadRecentIssues();
    
    // Load activity feed
    loadActivityFeed();
}

// Update dashboard metrics
function updateMetrics() {
    const pendingIssues = adminData.issues.filter(issue => issue.status === 'pending').length;
    const activeUsers = adminData.users.filter(user => user.status === 'active').length;
    const resolvedIssues = adminData.issues.filter(issue => issue.status === 'resolved').length;
    
    document.getElementById('pendingIssuesCount').textContent = pendingIssues;
    document.getElementById('activeUsersCount').textContent = activeUsers;
    document.getElementById('resolvedIssuesCount').textContent = resolvedIssues;
}

// Load recent issues for overview
function loadRecentIssues() {
    const container = document.getElementById('adminRecentIssues');
    if (!container) return;
    
    const recentIssues = adminData.issues.slice(0, 5);
    container.innerHTML = '';
    
    recentIssues.forEach(issue => {
        const issueElement = document.createElement('div');
        issueElement.className = 'admin-issue-item';
        issueElement.innerHTML = `
            <div class="issue-priority priority-${issue.priority}"></div>
            <div class="issue-info">
                <h4>${issue.title}</h4>
                <p><i class="fas fa-map-marker-alt"></i> ${issue.location}</p>
                <div class="issue-meta">
                    <span class="issue-category">${capitalizeFirst(issue.category)}</span>
                    <span class="issue-status status-${issue.status}">${capitalizeFirst(issue.status.replace('_', ' '))}</span>
                    <span class="issue-date">${formatDate(issue.date)}</span>
                </div>
            </div>
            <div class="issue-actions">
                <button class="btn btn-small btn-primary" onclick="viewIssueDetails(${issue.id})">
                    <i class="fas fa-eye"></i>
                </button>
            </div>
        `;
        container.appendChild(issueElement);
    });
}

// Load activity feed
function loadActivityFeed() {
    const container = document.getElementById('adminActivityFeed');
    if (!container) return;
    
    const activities = [
        { icon: 'fas fa-exclamation-triangle', title: 'New emergency issue reported', time: '5 min ago', type: 'urgent' },
        { icon: 'fas fa-user-plus', title: 'New user registered: Ravi Gupta', time: '1 hour ago', type: 'info' },
        { icon: 'fas fa-check-circle', title: 'Issue #1003 marked as resolved', time: '2 hours ago', type: 'success' },
        { icon: 'fas fa-cog', title: 'System backup completed', time: '3 hours ago', type: 'info' },
        { icon: 'fas fa-users', title: '50 new users registered today', time: '1 day ago', type: 'info' }
    ];
    
    container.innerHTML = '';
    
    activities.forEach(activity => {
        const activityElement = document.createElement('div');
        activityElement.className = `activity-item ${activity.type}`;
        activityElement.innerHTML = `
            <div class="activity-icon">
                <i class="${activity.icon}"></i>
            </div>
            <div class="activity-content">
                <div class="activity-title">${activity.title}</div>
                <div class="activity-time">${activity.time}</div>
            </div>
        `;
        container.appendChild(activityElement);
    });
}

// Load issues data
function loadIssuesData() {
    const tableBody = document.getElementById('issuesTableBody');
    if (!tableBody) return;
    
    // Apply filters
    const filteredIssues = filterIssues(adminData.issues);
    
    // Pagination
    const startIndex = (currentPage.issues - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginatedIssues = filteredIssues.slice(startIndex, endIndex);
    
    tableBody.innerHTML = '';
    
    paginatedIssues.forEach(issue => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><input type="checkbox" value="${issue.id}"></td>
            <td>#${issue.id}</td>
            <td>
                <div class="table-cell-content">
                    <strong>${issue.title}</strong>
                    <small>${issue.location}</small>
                </div>
            </td>
            <td><span class="category-badge category-${issue.category}">${capitalizeFirst(issue.category)}</span></td>
            <td><span class="status-badge status-${issue.status}">${capitalizeFirst(issue.status.replace('_', ' '))}</span></td>
            <td><span class="priority-badge priority-${issue.priority}">${capitalizeFirst(issue.priority)}</span></td>
            <td>
                <div class="table-user">
                    <img src="https://via.placeholder.com/24" alt="${issue.reporter}" class="user-avatar">
                    <span>${issue.reporter}</span>
                </div>
            </td>
            <td>${formatDate(issue.date)}</td>
            <td>
                <div class="table-actions">
                    <button class="btn btn-small btn-secondary" onclick="viewIssueDetails(${issue.id})" title="View Details">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-small btn-primary" onclick="editIssue(${issue.id})" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-small btn-danger" onclick="deleteIssue(${issue.id})" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        tableBody.appendChild(row);
    });
    
    // Update pagination
    updatePagination('issues', filteredIssues.length);
}

// Filter issues based on current filters
function filterIssues(issues) {
    const statusFilter = document.getElementById('statusFilter')?.value || '';
    const categoryFilter = document.getElementById('categoryFilter')?.value || '';
    const priorityFilter = document.getElementById('priorityFilter')?.value || '';
    const dateFromFilter = document.getElementById('dateFromFilter')?.value || '';
    const dateToFilter = document.getElementById('dateToFilter')?.value || '';
    
    return issues.filter(issue => {
        if (statusFilter && issue.status !== statusFilter) return false;
        if (categoryFilter && issue.category !== categoryFilter) return false;
        if (priorityFilter && issue.priority !== priorityFilter) return false;
        if (dateFromFilter && new Date(issue.date) < new Date(dateFromFilter)) return false;
        if (dateToFilter && new Date(issue.date) > new Date(dateToFilter)) return false;
        return true;
    });
}

// Load users data
function loadUsersData() {
    const tableBody = document.getElementById('usersTableBody');
    if (!tableBody) return;
    
    // Pagination
    const startIndex = (currentPage.users - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginatedUsers = adminData.users.slice(startIndex, endIndex);
    
    tableBody.innerHTML = '';
    
    paginatedUsers.forEach(user => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><input type="checkbox" value="${user.id}"></td>
            <td>
                <div class="table-user">
                    <img src="${user.avatar}" alt="${user.name}" class="user-avatar">
                    <div>
                        <strong>${user.name}</strong>
                        <small>${user.location}</small>
                    </div>
                </div>
            </td>
            <td>${user.email}</td>
            <td><span class="role-badge role-${user.role}">${capitalizeFirst(user.role)}</span></td>
            <td><span class="status-badge status-${user.status}">${capitalizeFirst(user.status)}</span></td>
            <td>${user.issuesReported}</td>
            <td>${formatDate(user.joinDate)}</td>
            <td>
                <div class="table-actions">
                    <button class="btn btn-small btn-secondary" onclick="viewUserDetails(${user.id})" title="View Details">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-small btn-primary" onclick="editUser(${user.id})" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-small ${user.status === 'suspended' ? 'btn-success' : 'btn-warning'}" onclick="toggleUserStatus(${user.id})" title="${user.status === 'suspended' ? 'Activate' : 'Suspend'}">
                        <i class="fas ${user.status === 'suspended' ? 'fa-check' : 'fa-ban'}"></i>
                    </button>
                </div>
            </td>
        `;
        tableBody.appendChild(row);
    });
    
    // Update pagination
    updatePagination('users', adminData.users.length);
}

// Load system logs
function loadSystemLogs() {
    const container = document.getElementById('systemLogs');
    if (!container) return;
    
    container.innerHTML = '';
    
    adminData.systemLogs.forEach(log => {
        const logElement = document.createElement('div');
        logElement.className = `log-entry log-${log.level.toLowerCase()}`;
        logElement.innerHTML = `
            <div class="log-timestamp">${log.timestamp}</div>
            <div class="log-level">${log.level}</div>
            <div class="log-module">${log.module}</div>
            <div class="log-message">${log.message}</div>
        `;
        container.appendChild(logElement);
    });
}

// Update pagination
function updatePagination(type, totalItems) {
    const container = document.getElementById(`${type}Pagination`);
    if (!container) return;
    
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    const currentPageNum = currentPage[type];
    
    container.innerHTML = '';
    
    // Previous button
    const prevBtn = document.createElement('button');
    prevBtn.className = `btn btn-small btn-secondary ${currentPageNum === 1 ? 'disabled' : ''}`;
    prevBtn.innerHTML = '<i class="fas fa-chevron-left"></i>';
    prevBtn.onclick = () => changePage(type, currentPageNum - 1);
    container.appendChild(prevBtn);
    
    // Page numbers
    for (let i = 1; i <= totalPages; i++) {
        const pageBtn = document.createElement('button');
        pageBtn.className = `btn btn-small ${i === currentPageNum ? 'btn-primary' : 'btn-secondary'}`;
        pageBtn.textContent = i;
        pageBtn.onclick = () => changePage(type, i);
        container.appendChild(pageBtn);
    }
    
    // Next button
    const nextBtn = document.createElement('button');
    nextBtn.className = `btn btn-small btn-secondary ${currentPageNum === totalPages ? 'disabled' : ''}`;
    nextBtn.innerHTML = '<i class="fas fa-chevron-right"></i>';
    nextBtn.onclick = () => changePage(type, currentPageNum + 1);
    container.appendChild(nextBtn);
}

// Change page
function changePage(type, pageNum) {
    const totalPages = Math.ceil((type === 'issues' ? adminData.issues.length : adminData.users.length) / itemsPerPage);
    
    if (pageNum < 1 || pageNum > totalPages) return;
    
    currentPage[type] = pageNum;
    
    if (type === 'issues') {
        loadIssuesData();
    } else if (type === 'users') {
        loadUsersData();
    }
}

// Setup admin header
function setupAdminHeader() {
    // Already handled in admin-auth.js
}

// Initialize admin charts
function initializeAdminCharts() {
    drawAdminCategoryChart();
    drawAdminTrendChart();
    drawUserEngagementChart();
}

// Draw category analytics chart
function drawAdminCategoryChart() {
    const canvas = document.getElementById('categoryAnalyticsChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = 100;
    
    // Count issues by category
    const categoryCounts = {};
    adminData.issues.forEach(issue => {
        categoryCounts[issue.category] = (categoryCounts[issue.category] || 0) + 1;
    });
    
    const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#64748b'];
    const data = Object.entries(categoryCounts).map(([category, count], index) => ({
        label: capitalizeFirst(category),
        value: count,
        color: colors[index % colors.length]
    }));
    
    const total = data.reduce((sum, item) => sum + item.value, 0);
    let currentAngle = 0;
    
    data.forEach(item => {
        const sliceAngle = (item.value / total) * 2 * Math.PI;
        
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle);
        ctx.closePath();
        ctx.fillStyle = item.color;
        ctx.fill();
        
        currentAngle += sliceAngle;
    });
}

// Draw resolution trend chart
function drawAdminTrendChart() {
    const canvas = document.getElementById('resolutionTrendChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const padding = 40;
    const width = canvas.width - 2 * padding;
    const height = canvas.height - 2 * padding;
    
    const data = [23, 45, 56, 78, 32, 67, 89, 45, 67, 89, 76, 95];
    const maxValue = Math.max(...data);
    
    // Draw axes
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, padding + height);
    ctx.lineTo(padding + width, padding + height);
    ctx.stroke();
    
    // Draw line
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 3;
    ctx.beginPath();
    
    data.forEach((value, index) => {
        const x = padding + (index * width) / (data.length - 1);
        const y = padding + height - (value / maxValue) * height;
        
        if (index === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    });
    
    ctx.stroke();
}

// Draw user engagement chart
function drawUserEngagementChart() {
    const canvas = document.getElementById('userEngagementChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const padding = 40;
    const width = canvas.width - 2 * padding;
    const height = canvas.height - 2 * padding;
    
    const data = [120, 190, 300, 500, 200, 300, 450];
    const maxValue = Math.max(...data);
    const barWidth = width / data.length;
    
    ctx.fillStyle = '#3b82f6';
    
    data.forEach((value, index) => {
        const barHeight = (value / maxValue) * height;
        const x = padding + index * barWidth + barWidth * 0.2;
        const y = padding + height - barHeight;
        
        ctx.fillRect(x, y, barWidth * 0.6, barHeight);
    });
}

// View issue details
function viewIssueDetails(issueId) {
    const issue = adminData.issues.find(i => i.id === issueId);
    if (!issue) return;
    
    const modalContent = document.getElementById('issueDetailContent');
    modalContent.innerHTML = `
        <div class="issue-detail">
            <div class="issue-header">
                <h4>${issue.title}</h4>
                <div class="issue-badges">
                    <span class="status-badge status-${issue.status}">${capitalizeFirst(issue.status.replace('_', ' '))}</span>
                    <span class="priority-badge priority-${issue.priority}">${capitalizeFirst(issue.priority)}</span>
                </div>
            </div>
            
            <div class="issue-content">
                <div class="issue-info">
                    <p><strong>Category:</strong> ${capitalizeFirst(issue.category)}</p>
                    <p><strong>Location:</strong> ${issue.location}</p>
                    <p><strong>Reporter:</strong> ${issue.reporter} (${issue.reporterEmail})</p>
                    <p><strong>Date Reported:</strong> ${formatDate(issue.date)}</p>
                    <p><strong>Assigned To:</strong> ${issue.assignedTo || 'Not assigned'}</p>
                </div>
                
                <div class="issue-description">
                    <h5>Description</h5>
                    <p>${issue.description}</p>
                </div>
                
                ${issue.images.length > 0 ? `
                    <div class="issue-images">
                        <h5>Images</h5>
                        <div class="image-grid">
                            ${issue.images.map(img => `<img src="images/${img}" alt="Issue image" class="issue-image">`).join('')}
                        </div>
                    </div>
                ` : ''}
                
                <div class="issue-actions">
                    <select class="form-select" id="issueStatusSelect">
                        <option value="pending" ${issue.status === 'pending' ? 'selected' : ''}>Pending</option>
                        <option value="in_progress" ${issue.status === 'in_progress' ? 'selected' : ''}>In Progress</option>
                        <option value="resolved" ${issue.status === 'resolved' ? 'selected' : ''}>Resolved</option>
                        <option value="closed" ${issue.status === 'closed' ? 'selected' : ''}>Closed</option>
                    </select>
                    <button class="btn btn-primary" onclick="updateIssueStatus(${issue.id})">Update Status</button>
                </div>
            </div>
        </div>
    `;
    
    openModal('issueDetailModal');
}

// Update issue status
function updateIssueStatus(issueId) {
    const newStatus = document.getElementById('issueStatusSelect').value;
    const issue = adminData.issues.find(i => i.id === issueId);
    
    if (issue) {
        issue.status = newStatus;
        showToast(`Issue #${issueId} status updated to ${capitalizeFirst(newStatus.replace('_', ' '))}`, 'success');
        closeModal('issueDetailModal');
        
        // Refresh current section data
        loadSectionData(currentSection);
    }
}

// Toggle user status
function toggleUserStatus(userId) {
    const user = adminData.users.find(u => u.id === userId);
    if (!user) return;
    
    const newStatus = user.status === 'suspended' ? 'active' : 'suspended';
    const action = newStatus === 'suspended' ? 'suspended' : 'activated';
    
    if (confirm(`Are you sure you want to ${action === 'suspended' ? 'suspend' : 'activate'} ${user.name}?`)) {
        user.status = newStatus;
        showToast(`User ${user.name} has been ${action}`, 'success');
        loadUsersData();
    }
}

// Modal functions
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('show');
        document.body.style.overflow = 'hidden';
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('show');
        document.body.style.overflow = 'auto';
    }
}

// Admin action functions
function refreshDashboard() {
    showToast('Dashboard refreshed', 'success');
    loadDashboardData();
}

function loadDashboardData() {
    updateMetrics();
    loadSectionData(currentSection);
}

function bulkActionModal() {
    showToast('Bulk actions feature coming soon', 'info');
}

function exportData() {
    showToast('Data export started. You will receive a download link via email.', 'success');
}

function systemBackup() {
    showToast('System backup initiated. This may take a few minutes.', 'success');
}

function generateReport() {
    showToast('Report generation started. PDF will be ready shortly.', 'success');
}

function downloadLogs() {
    showToast('System logs download started', 'success');
}

function clearLogs() {
    if (confirm('Are you sure you want to clear all system logs? This action cannot be undone.')) {
        adminData.systemLogs = [];
        loadSystemLogs();
        showToast('System logs cleared', 'success');
    }
}

// Filter functions
function clearFilters() {
    const filters = ['statusFilter', 'categoryFilter', 'priorityFilter', 'dateFromFilter', 'dateToFilter'];
    filters.forEach(filterId => {
        const filter = document.getElementById(filterId);
        if (filter) {
            filter.value = '';
        }
    });
    
    loadSectionData(currentSection);
    showToast('Filters cleared', 'success');
}

// Utility function
function capitalizeFirst(str) {
    if (!str || typeof str !== 'string') return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

// Close modals when clicking outside
document.addEventListener('click', function(event) {
    if (event.target.classList.contains('admin-modal')) {
        const modalId = event.target.id;
        closeModal(modalId);
    }
});

console.log('Admin Dashboard JS loaded successfully');
