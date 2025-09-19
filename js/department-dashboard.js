// ===================================
// DEPARTMENT DASHBOARD FUNCTIONALITY
// District-wise issue management for departments
// ===================================

// Use shared demo issues data from shared-data.js
// This ensures consistency between public and department dashboards

// Current view and filters
let currentView = 'list'; // 'list' or 'district'
let currentDistrictFilter = 'all';
let currentDeptFilters = {
    status: '',
    priority: '',
    dateFrom: '',
    dateTo: ''
};

// Initialize department dashboard
document.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.includes('department-dashboard.html')) {
        initializeDepartmentDashboard();
    }
});

function initializeDepartmentDashboard() {
    console.log('Initializing Department Dashboard...');
    
    const session = checkDepartmentAuth();
    if (!session) return;
    
    // Setup dashboard functionality
    setupDepartmentDropdowns();
    setupQuickActions(session.department);
    
    // Load dashboard data
    loadDepartmentDashboard();
    
    // Setup session timeout checking
    setInterval(checkDepartmentSessionTimeout, 5 * 60 * 1000);
    
    console.log('Department Dashboard initialized successfully');
}

// Load department dashboard data
function loadDepartmentDashboard() {
    updateDepartmentMetrics();
    loadDistrictOverview();
    loadDepartmentIssues();
}

// Update department metrics
function updateDepartmentMetrics() {
    const session = getDepartmentSession();
    if (!session) return;
    
    // Get all issues for this department
    const allIssues = getAllDepartmentIssues();
    const departmentIssues = filterIssuesForDepartment(allIssues);
    
    // Calculate metrics
    const pending = departmentIssues.filter(issue => issue.status === 'pending').length;
    const inProgress = departmentIssues.filter(issue => issue.status === 'in_progress').length;
    const resolved = departmentIssues.filter(issue => issue.status === 'resolved').length;
    
    // Update metric displays
    document.getElementById('deptPendingCount').textContent = pending;
    document.getElementById('deptInProgressCount').textContent = inProgress;
    document.getElementById('deptResolvedCount').textContent = resolved;
    
    // Calculate average resolution time (mock data)
    const avgTime = calculateAverageResolutionTime(departmentIssues);
    document.getElementById('deptAvgTime').textContent = avgTime;
}

// Load district overview
function loadDistrictOverview() {
    const session = getDepartmentSession();
    if (!session) return;
    
    const districtGrid = document.getElementById('districtGrid');
    if (!districtGrid) return;
    
    districtGrid.innerHTML = '';
    
    // Get issues by district
    const allIssues = getAllDepartmentIssues();
    const departmentIssues = filterIssuesForDepartment(allIssues);
    
    const districtStats = {};
    
    // Group issues by district
    departmentIssues.forEach(issue => {
        if (!districtStats[issue.district]) {
            districtStats[issue.district] = {
                total: 0,
                pending: 0,
                inProgress: 0,
                resolved: 0
            };
        }
        
        districtStats[issue.district].total++;
        districtStats[issue.district][issue.status.replace('_', '')]++;
    });
    
    // Create district cards
    Object.entries(districtStats).forEach(([district, stats]) => {
        const districtCard = document.createElement('div');
        districtCard.className = 'district-card';
        districtCard.innerHTML = `
            <div class="district-header">
                <h4>${capitalizeFirst(district)} District</h4>
                <span class="district-total">${stats.total} issues</span>
            </div>
            <div class="district-stats">
                <div class="district-stat pending">
                    <span class="stat-number">${stats.pending || 0}</span>
                    <span class="stat-label">Pending</span>
                </div>
                <div class="district-stat in-progress">
                    <span class="stat-number">${stats.inProgress || 0}</span>
                    <span class="stat-label">In Progress</span>
                </div>
                <div class="district-stat resolved">
                    <span class="stat-number">${stats.resolved || 0}</span>
                    <span class="stat-label">Resolved</span>
                </div>
            </div>
            <div class="district-actions">
                <button class="btn btn-small btn-primary" onclick="filterByDistrict('${district}')">
                    <i class="fas fa-eye"></i>
                    View Issues
                </button>
            </div>
        `;
        
        districtGrid.appendChild(districtCard);
    });
}

// Load department issues
function loadDepartmentIssues() {
    if (currentView === 'list') {
        loadIssuesList();
    } else {
        loadDistrictView();
    }
}

// Load issues in list format
function loadIssuesList() {
    const tableBody = document.getElementById('deptIssuesTableBody');
    if (!tableBody) return;
    
    const allIssues = getAllDepartmentIssues();
    const departmentIssues = filterIssuesForDepartment(allIssues);
    const filteredIssues = applyDepartmentFilters(departmentIssues);
    
    tableBody.innerHTML = '';
    
    if (filteredIssues.length === 0) {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td colspan="8" style="text-align: center; padding: 40px; color: #64748b;">
                <i class="fas fa-inbox" style="font-size: 24px; margin-bottom: 8px;"></i><br>
                No issues found for your department and district.
            </td>
        `;
        tableBody.appendChild(row);
        return;
    }
    
    filteredIssues.forEach(issue => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><input type="checkbox" value="${issue.id}" onchange="updateSelectedCount()"></td>
            <td>#${issue.id}</td>
            <td>
                <div class="table-cell-content">
                    <strong>${issue.title}</strong>
                    <small><i class="fas fa-map-marker-alt"></i> ${issue.location}</small>
                </div>
            </td>
            <td>
                <span class="district-badge">${capitalizeFirst(issue.district)}</span>
            </td>
            <td>
                <span class="priority-badge priority-${issue.priority}">${capitalizeFirst(issue.priority)}</span>
            </td>
            <td>
                <span class="status-badge status-${issue.status}">${capitalizeFirst(issue.status.replace('_', ' '))}</span>
            </td>
            <td>${formatDate(issue.date)}</td>
            <td>
                <div class="table-actions">
                    <button class="btn btn-small btn-secondary" onclick="viewDeptIssue(${issue.id})" title="View Details">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-small btn-primary" onclick="updateIssueStatus(${issue.id})" title="Update Status">
                        <i class="fas fa-edit"></i>
                    </button>
                    ${hasPermission('resolve') ? `
                        <button class="btn btn-small btn-success" onclick="resolveIssue(${issue.id})" title="Mark Resolved">
                            <i class="fas fa-check"></i>
                        </button>
                    ` : ''}
                </div>
            </td>
        `;
        tableBody.appendChild(row);
    });
    
    updateSelectedCount();
}

// Load district view
function loadDistrictView() {
    const districtSections = document.getElementById('districtSections');
    if (!districtSections) return;
    
    const session = getDepartmentSession();
    if (!session) return;
    
    const allIssues = getAllDepartmentIssues();
    const departmentIssues = filterIssuesForDepartment(allIssues);
    const filteredIssues = applyDepartmentFilters(departmentIssues);
    
    // Group issues by district
    const issuesByDistrict = {};
    filteredIssues.forEach(issue => {
        if (!issuesByDistrict[issue.district]) {
            issuesByDistrict[issue.district] = [];
        }
        issuesByDistrict[issue.district].push(issue);
    });
    
    districtSections.innerHTML = '';
    
    // Create sections for each district
    Object.entries(issuesByDistrict).forEach(([district, issues]) => {
        const districtSection = document.createElement('div');
        districtSection.className = 'district-section';
        districtSection.innerHTML = `
            <div class="district-section-header">
                <h3>${capitalizeFirst(district)} District</h3>
                <span class="district-count">${issues.length} issues</span>
            </div>
            <div class="district-issues-grid">
                ${issues.map(issue => `
                    <div class="dept-issue-card" onclick="viewDeptIssue(${issue.id})">
                        <div class="issue-priority-bar priority-${issue.priority}"></div>
                        <div class="issue-card-content">
                            <div class="issue-card-header">
                                <h5>${issue.title}</h5>
                                <span class="status-badge status-${issue.status}">${capitalizeFirst(issue.status.replace('_', ' '))}</span>
                            </div>
                            <div class="issue-card-details">
                                <p><i class="fas fa-map-marker-alt"></i> ${issue.location}</p>
                                <p><i class="fas fa-calendar"></i> ${formatDate(issue.date)}</p>
                                <p><i class="fas fa-user"></i> ${issue.reporter}</p>
                            </div>
                            <div class="issue-card-actions">
                                <button class="btn btn-small btn-primary" onclick="event.stopPropagation(); updateIssueStatus(${issue.id})">
                                    Update Status
                                </button>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
        
        districtSections.appendChild(districtSection);
    });
}

// Get all department issues from shared data
function getAllDepartmentIssues() {
    // Use shared data from shared-data.js
    return window.sharedIssuesData || [];
}

// Apply department filters
function applyDepartmentFilters(issues) {
    return issues.filter(issue => {
        // District filter
        if (currentDistrictFilter !== 'all' && issue.district !== currentDistrictFilter) {
            return false;
        }
        
        // Status filter
        if (currentDeptFilters.status && issue.status !== currentDeptFilters.status) {
            return false;
        }
        
        // Priority filter
        if (currentDeptFilters.priority && issue.priority !== currentDeptFilters.priority) {
            return false;
        }
        
        // Date filters
        if (currentDeptFilters.dateFrom && new Date(issue.date) < new Date(currentDeptFilters.dateFrom)) {
            return false;
        }
        
        if (currentDeptFilters.dateTo && new Date(issue.date) > new Date(currentDeptFilters.dateTo)) {
            return false;
        }
        
        return true;
    });
}

// Filter by district
function filterByDistrict(district = null) {
    if (district) {
        currentDistrictFilter = district;
        document.getElementById('currentDistrictFilter').value = district;
    } else {
        currentDistrictFilter = document.getElementById('currentDistrictFilter').value;
    }
    
    loadDepartmentIssues();
    showToast(`Filtered by ${currentDistrictFilter === 'all' ? 'All Districts' : capitalizeFirst(currentDistrictFilter)}`, 'success');
}

// Filter department issues
function filterDeptIssues() {
    currentDeptFilters = {
        status: document.getElementById('deptStatusFilter').value,
        priority: document.getElementById('deptPriorityFilter').value,
        dateFrom: document.getElementById('deptDateFrom').value,
        dateTo: document.getElementById('deptDateTo').value
    };
    
    loadDepartmentIssues();
}

// Clear department filters
function clearDeptFilters() {
    currentDeptFilters = { status: '', priority: '', dateFrom: '', dateTo: '' };
    
    document.getElementById('deptStatusFilter').value = '';
    document.getElementById('deptPriorityFilter').value = '';
    document.getElementById('deptDateFrom').value = '';
    document.getElementById('deptDateTo').value = '';
    
    loadDepartmentIssues();
    showToast('Filters cleared', 'success');
}

// Toggle between list and district view
function toggleDistrictView() {
    currentView = currentView === 'list' ? 'district' : 'list';
    
    const listView = document.getElementById('issuesListView');
    const districtView = document.getElementById('issuesDistrictView');
    const toggleBtn = document.getElementById('districtViewToggle');
    
    if (currentView === 'district') {
        listView.style.display = 'none';
        districtView.style.display = 'block';
        toggleBtn.textContent = 'List View';
        loadDistrictView();
    } else {
        listView.style.display = 'block';
        districtView.style.display = 'none';
        toggleBtn.textContent = 'District View';
        loadIssuesList();
    }
}

// View department issue details
function viewDeptIssue(issueId) {
    const allIssues = getAllDepartmentIssues();
    const issue = allIssues.find(i => i.id === issueId);
    
    if (!issue) {
        showToast('Issue not found', 'error');
        return;
    }
    
    const modalContent = document.getElementById('deptIssueContent');
    const session = getDepartmentSession();
    const deptConfig = DEPARTMENT_CONFIG[session.department];
    
    modalContent.innerHTML = `
        <div class="dept-issue-detail">
            <div class="issue-detail-header">
                <div class="issue-title-section">
                    <h4>${issue.title}</h4>
                    <div class="issue-badges">
                        <span class="status-badge status-${issue.status}">${capitalizeFirst(issue.status.replace('_', ' '))}</span>
                        <span class="priority-badge priority-${issue.priority}">${capitalizeFirst(issue.priority)}</span>
                        <span class="district-badge">${capitalizeFirst(issue.district)} District</span>
                    </div>
                </div>
            </div>
            
            <div class="issue-detail-content">
                <div class="issue-info-grid">
                    <div class="info-item">
                        <strong>Location:</strong>
                        <span>${issue.location}</span>
                    </div>
                    <div class="info-item">
                        <strong>Reported by:</strong>
                        <span>${issue.reporter}</span>
                    </div>
                    <div class="info-item">
                        <strong>Contact:</strong>
                        <span>${issue.phone}</span>
                    </div>
                    <div class="info-item">
                        <strong>Date:</strong>
                        <span>${formatDate(issue.date)}</span>
                    </div>
                    <div class="info-item">
                        <strong>Category:</strong>
                        <span>${capitalizeFirst(issue.category.replace('_', ' '))}</span>
                    </div>
                    <div class="info-item">
                        <strong>Department:</strong>
                        <span>${deptConfig.name}</span>
                    </div>
                </div>
                
                <div class="issue-description">
                    <h5>Description</h5>
                    <p>${issue.description}</p>
                </div>
                
                ${hasPermission('resolve') ? `
                    <div class="issue-actions-section">
                        <h5>Department Actions</h5>
                        <div class="dept-action-buttons">
                            <button class="btn btn-primary" onclick="updateIssueStatusModal(${issue.id})">
                                <i class="fas fa-edit"></i>
                                Update Status
                            </button>
                            <button class="btn btn-success" onclick="resolveIssue(${issue.id})">
                                <i class="fas fa-check"></i>
                                Mark as Resolved
                            </button>
                            <button class="btn btn-secondary" onclick="assignIssue(${issue.id})">
                                <i class="fas fa-users"></i>
                                Assign Team
                            </button>
                            <button class="btn btn-warning" onclick="scheduleFieldVisitForIssue(${issue.id})">
                                <i class="fas fa-calendar"></i>
                                Schedule Visit
                            </button>
                        </div>
                    </div>
                ` : ''}
            </div>
        </div>
    `;
    
    openDeptModal('deptIssueModal');
}

// Update issue status
function updateIssueStatus(issueId) {
    const allIssues = getAllDepartmentIssues();
    const issue = allIssues.find(i => i.id === issueId);
    
    if (!issue) {
        showToast('Issue not found', 'error');
        return;
    }
    
    if (!hasPermission('resolve', issue.category, issue.district)) {
        showToast('You do not have permission to update this issue', 'error');
        return;
    }
    
    const newStatus = prompt('Enter new status (pending/in_progress/resolved/closed):', issue.status);
    
    if (newStatus && ['pending', 'in_progress', 'resolved', 'closed'].includes(newStatus)) {
        issue.status = newStatus;
        showToast(`Issue #${issueId} status updated to ${capitalizeFirst(newStatus.replace('_', ' '))}`, 'success');
        loadDepartmentDashboard();
    }
}

// Resolve issue
function resolveIssue(issueId) {
    const allIssues = getAllDepartmentIssues();
    const issue = allIssues.find(i => i.id === issueId);
    
    if (!issue) {
        showToast('Issue not found', 'error');
        return;
    }
    
    if (!hasPermission('resolve', issue.category, issue.district)) {
        showToast('You do not have permission to resolve this issue', 'error');
        return;
    }
    
    if (confirm(`Are you sure you want to mark issue #${issueId} as resolved?`)) {
        issue.status = 'resolved';
        showToast(`Issue #${issueId} marked as resolved`, 'success');
        closeDeptModal('deptIssueModal');
        loadDepartmentDashboard();
    }
}

// Setup quick actions based on department
function setupQuickActions(department) {
    const quickActions = document.querySelectorAll('.quick-action');
    
    quickActions.forEach(action => {
        const deptAttr = action.getAttribute('data-dept');
        if (deptAttr === 'all' || deptAttr === department) {
            action.style.display = 'flex';
        } else {
            action.style.display = 'none';
        }
    });
}

// Quick action functions
function markAllReviewed() {
    showToast('All visible issues marked as reviewed', 'success');
}

function assignToTeam() {
    showToast('Bulk assignment feature - Coming soon', 'info');
}

function scheduleFieldVisit() {
    openDeptModal('fieldVisitModal');
    populateFieldVisitIssues();
}

function scheduleFieldVisitForIssue(issueId) {
    openDeptModal('fieldVisitModal');
    populateFieldVisitIssues();
    document.getElementById('fieldVisitIssue').value = issueId;
}

function populateFieldVisitIssues() {
    const issueSelect = document.getElementById('fieldVisitIssue');
    const allIssues = getAllDepartmentIssues();
    const departmentIssues = filterIssuesForDepartment(allIssues);
    const pendingIssues = departmentIssues.filter(issue => issue.status === 'pending');
    
    issueSelect.innerHTML = '<option value="">Choose Issue</option>';
    
    pendingIssues.forEach(issue => {
        const option = document.createElement('option');
        option.value = issue.id;
        option.textContent = `#${issue.id} - ${issue.title} (${capitalizeFirst(issue.district)})`;
        issueSelect.appendChild(option);
    });
}

function requestMaterials() {
    showToast('Material request submitted to procurement department', 'success');
}

function waterQualityTest() {
    showToast('Water quality testing scheduled for tomorrow', 'success');
}

function powerOutageAlert() {
    showToast('Power outage alert sent to all residents in affected area', 'success');
}

function bulkResolveModal() {
    openDeptModal('bulkActionModal');
    updateSelectedCount();
}

// Toggle quick actions panel
function toggleQuickActions() {
    const content = document.getElementById('quickActionsContent');
    const toggle = document.querySelector('.collapse-toggle i');
    
    if (content.style.display === 'none') {
        content.style.display = 'block';
        toggle.classList.remove('fa-chevron-down');
        toggle.classList.add('fa-chevron-up');
    } else {
        content.style.display = 'none';
        toggle.classList.remove('fa-chevron-up');
        toggle.classList.add('fa-chevron-down');
    }
}

// Update selected issues count
function updateSelectedCount() {
    const selectedCheckboxes = document.querySelectorAll('#deptIssuesTableBody input[type="checkbox"]:checked');
    const count = selectedCheckboxes.length;
    
    const countElement = document.getElementById('selectedIssuesCount');
    if (countElement) {
        countElement.textContent = count;
    }
}

// Modal functions
function openDeptModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('show');
        document.body.style.overflow = 'hidden';
    }
}

function closeDeptModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('show');
        document.body.style.overflow = 'auto';
    }
}

// Dashboard actions
function refreshDeptDashboard() {
    loadDepartmentDashboard();
    showToast('Dashboard refreshed', 'success');
}

function exportDeptReport() {
    const session = getDepartmentSession();
    const deptConfig = DEPARTMENT_CONFIG[session.department];
    showToast(`Exporting ${deptConfig.name} report for ${currentDistrictFilter === 'all' ? 'all districts' : capitalizeFirst(currentDistrictFilter)}...`, 'success');
}

// Calculate average resolution time
function calculateAverageResolutionTime(issues) {
    const resolvedIssues = issues.filter(issue => issue.status === 'resolved');
    if (resolvedIssues.length === 0) return '0';
    
    // Mock calculation - in real app, this would use actual resolution timestamps
    const totalDays = resolvedIssues.length * 3.2; // Average 3.2 days
    return (totalDays / resolvedIssues.length).toFixed(1);
}

// Utility functions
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

// Handle select all checkbox
document.addEventListener('change', function(event) {
    if (event.target.id === 'selectAllDeptIssues') {
        const checkboxes = document.querySelectorAll('#deptIssuesTableBody input[type="checkbox"]');
        checkboxes.forEach(checkbox => {
            checkbox.checked = event.target.checked;
        });
        updateSelectedCount();
    }
});

// Close modals when clicking outside
document.addEventListener('click', function(event) {
    if (event.target.classList.contains('dept-modal')) {
        const modalId = event.target.id;
        closeDeptModal(modalId);
    }
});

// Field visit form submission
document.addEventListener('submit', function(event) {
    if (event.target.id === 'fieldVisitForm') {
        event.preventDefault();
        
        const issueId = document.getElementById('fieldVisitIssue').value;
        const visitDate = document.getElementById('fieldVisitDate').value;
        const visitTime = document.getElementById('fieldVisitTime').value;
        const team = document.getElementById('fieldVisitTeam').value;
        const notes = document.getElementById('fieldVisitNotes').value;
        
        showToast(`Field visit scheduled for Issue #${issueId} on ${visitDate} at ${visitTime}`, 'success');
        closeDeptModal('fieldVisitModal');
        
        // Reset form
        event.target.reset();
    }
});

console.log('Department Dashboard JS loaded successfully');
