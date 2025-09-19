// ===================================
// DEPARTMENT AUTHENTICATION SYSTEM
// Role-based authentication for different departments
// ===================================

// Department credentials and configuration
const DEPARTMENT_CONFIG = {
    pwd: {
        name: 'Public Works Department',
        shortName: 'PWD',
        icon: 'fas fa-road',
        color: '#dc2626',
        categories: ['pothole', 'road_damage', 'bridge', 'infrastructure'],
        credentials: { employeeId: 'pwd001', password: 'pwd123' }
    },
    water: {
        name: 'Water Supply Department',
        shortName: 'Water Dept',
        icon: 'fas fa-tint',
        color: '#0891b2',
        categories: ['water', 'pipeline', 'water_quality', 'drainage'],
        credentials: { employeeId: 'water001', password: 'water123' }
    },
    electricity: {
        name: 'Electricity Board',
        shortName: 'JSEB',
        icon: 'fas fa-bolt',
        color: '#f59e0b',
        categories: ['electricity', 'streetlight', 'power_outage', 'electrical_hazard'],
        credentials: { employeeId: 'elec001', password: 'elec123' }
    },
    sanitation: {
        name: 'Sanitation Department',
        shortName: 'Sanitation',
        icon: 'fas fa-recycle',
        color: '#10b981',
        categories: ['garbage', 'waste_management', 'cleanliness', 'pollution'],
        credentials: { employeeId: 'sani001', password: 'sani123' }
    },
    health: {
        name: 'Health Department',
        shortName: 'Health Dept',
        icon: 'fas fa-hospital',
        color: '#ef4444',
        categories: ['health_hazard', 'sanitation', 'public_health', 'water_quality'],
        credentials: { employeeId: 'health001', password: 'health123' }
    },
    transport: {
        name: 'Transport Department',
        shortName: 'Transport',
        icon: 'fas fa-bus',
        color: '#8b5cf6',
        categories: ['traffic', 'public_transport', 'parking', 'road_safety'],
        credentials: { employeeId: 'trans001', password: 'trans123' }
    }
};

// Jharkhand districts
const JHARKHAND_DISTRICTS = [
    'ranchi', 'jamshedpur', 'dhanbad', 'bokaro', 'hazaribagh', 
    'deoghar', 'giridih', 'ramgarh', 'chaibasa', 'dumka'
];

// Session management
const DEPT_SESSION_KEY = 'civic_reporter_dept_session';
let selectedDepartment = null;

// Initialize department auth
document.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.includes('department-login.html')) {
        initializeDepartmentLogin();
    } else if (window.location.pathname.includes('department-dashboard.html')) {
        checkDepartmentAuth();
    }
});

// Initialize department login page
function initializeDepartmentLogin() {
    console.log('Initializing Department Login...');
    
    // Setup department selection handlers
    setupDepartmentSelection();
    
    // Check if redirected from dashboard (session expired)
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('expired') === 'true') {
        showToast('Session expired. Please login again.', 'warning');
    }
}

// Setup department selection
function setupDepartmentSelection() {
    const departmentCards = document.querySelectorAll('.department-card');
    
    departmentCards.forEach(card => {
        card.addEventListener('click', function() {
            const deptCode = this.getAttribute('data-dept');
            selectDepartment(deptCode);
        });
        
        // Add hover effects
        card.addEventListener('mouseenter', function() {
            const deptCode = this.getAttribute('data-dept');
            const deptConfig = DEPARTMENT_CONFIG[deptCode];
            
            // Update header with department theme
            updateLoginHeaderTheme(deptConfig);
        });
    });
}

// Select department
function selectDepartment(deptCode) {
    selectedDepartment = deptCode;
    const deptConfig = DEPARTMENT_CONFIG[deptCode];
    
    if (!deptConfig) {
        showToast('Department not found', 'error');
        return;
    }
    
    // Hide department selection
    const departmentSelection = document.getElementById('departmentSelection');
    const loginForm = document.getElementById('departmentLoginForm');
    
    departmentSelection.style.display = 'none';
    loginForm.style.display = 'block';
    
    // Update selected department display
    updateSelectedDepartmentDisplay(deptConfig);
    
    // Update header theme
    updateLoginHeaderTheme(deptConfig);
    
    // Focus on employee ID field
    document.getElementById('deptEmployeeId').focus();
}

// Update selected department display
function updateSelectedDepartmentDisplay(deptConfig) {
    const selectedDeptElement = document.getElementById('selectedDepartment');
    
    selectedDeptElement.innerHTML = `
        <div class="selected-dept-info">
            <div class="selected-dept-icon ${selectedDepartment}">
                <i class="${deptConfig.icon}"></i>
            </div>
            <div class="selected-dept-details">
                <h4>${deptConfig.name}</h4>
                <p>Login with your department credentials</p>
            </div>
        </div>
    `;
    
    selectedDeptElement.style.display = 'block';
    
    // Update login button theme
    const loginBtn = document.getElementById('deptLoginBtn');
    loginBtn.style.backgroundColor = deptConfig.color;
}

// Update login header theme
function updateLoginHeaderTheme(deptConfig) {
    const deptLogo = document.getElementById('departmentLogo');
    deptLogo.innerHTML = `<i class="${deptConfig.icon}"></i>`;
    deptLogo.style.backgroundColor = deptConfig.color + '20';
    deptLogo.style.color = deptConfig.color;
}

// Back to department selection
function backToDepartmentSelection() {
    const departmentSelection = document.getElementById('departmentSelection');
    const loginForm = document.getElementById('departmentLoginForm');
    
    departmentSelection.style.display = 'block';
    loginForm.style.display = 'none';
    
    // Reset form
    loginForm.reset();
    selectedDepartment = null;
    
    // Reset header theme
    const deptLogo = document.getElementById('departmentLogo');
    deptLogo.innerHTML = '<i class="fas fa-building"></i>';
    deptLogo.style.backgroundColor = '';
    deptLogo.style.color = '';
}

// Handle department login
function handleDepartmentLogin(event) {
    event.preventDefault();
    
    if (!selectedDepartment) {
        showToast('Please select a department first', 'error');
        return;
    }
    
    const employeeId = document.getElementById('deptEmployeeId').value;
    const password = document.getElementById('deptPassword').value;
    const assignedDistrict = document.getElementById('assignedDistrict').value;
    
    const deptConfig = DEPARTMENT_CONFIG[selectedDepartment];
    const submitBtn = document.getElementById('deptLoginBtn');
    const originalText = submitBtn.innerHTML;
    
    // Show loading state
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Authenticating...';
    submitBtn.disabled = true;
    
    // Simulate authentication delay
    setTimeout(() => {
        if (employeeId === deptConfig.credentials.employeeId && 
            password === deptConfig.credentials.password) {
            
            // Create department session
            createDepartmentSession(selectedDepartment, employeeId, assignedDistrict);
            
            showToast(`Welcome to ${deptConfig.name}!`, 'success');
            
            // Redirect to department dashboard
            setTimeout(() => {
                window.location.href = 'department-dashboard.html';
            }, 1500);
            
        } else {
            // Failed login
            showToast('Invalid credentials. Please check Employee ID and password.', 'error');
            
            // Reset form
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
            document.getElementById('deptPassword').value = '';
            document.getElementById('deptPassword').focus();
        }
    }, 1500);
}

// Create department session
function createDepartmentSession(department, employeeId, district) {
    const now = new Date().getTime();
    const sessionDuration = 8 * 60 * 60 * 1000; // 8 hours
    
    const sessionData = {
        authenticated: true,
        department: department,
        employeeId: employeeId,
        assignedDistrict: district,
        loginTime: now,
        expires: now + sessionDuration,
        permissions: getDepartmentPermissions(department, district)
    };
    
    localStorage.setItem(DEPT_SESSION_KEY, JSON.stringify(sessionData));
}

// Get department permissions
function getDepartmentPermissions(department, district) {
    const deptConfig = DEPARTMENT_CONFIG[department];
    
    return {
        categories: deptConfig.categories,
        districts: district === 'all' ? JHARKHAND_DISTRICTS : [district],
        canAssign: true,
        canResolve: true,
        canComment: true,
        canViewAll: district === 'all',
        isSupervisor: district === 'all'
    };
}

// Check department authentication
function checkDepartmentAuth() {
    const session = localStorage.getItem(DEPT_SESSION_KEY);
    
    if (!session) {
        redirectToDepartmentLogin();
        return false;
    }
    
    try {
        const sessionData = JSON.parse(session);
        const now = new Date().getTime();
        
        if (now > sessionData.expires) {
            localStorage.removeItem(DEPT_SESSION_KEY);
            redirectToDepartmentLogin('expired');
            return false;
        }
        
        if (!sessionData.authenticated) {
            redirectToDepartmentLogin();
            return false;
        }
        
        // Update dashboard with department info
        updateDashboardHeader(sessionData);
        
        return sessionData;
        
    } catch (error) {
        console.error('Error parsing department session:', error);
        localStorage.removeItem(DEPT_SESSION_KEY);
        redirectToDepartmentLogin();
        return false;
    }
}

// Redirect to department login
function redirectToDepartmentLogin(reason = '') {
    let url = 'department-login.html';
    if (reason) {
        url += `?${reason}=true`;
    }
    
    setTimeout(() => {
        window.location.href = url;
    }, 100);
}

// Update dashboard header with department info
function updateDashboardHeader(sessionData) {
    const deptConfig = DEPARTMENT_CONFIG[sessionData.department];
    
    if (!deptConfig) return;
    
    // Update department logo and name
    const deptLogo = document.getElementById('deptLogo');
    const deptName = document.getElementById('deptName');
    const deptSubtitle = document.getElementById('deptSubtitle');
    const departmentTitle = document.getElementById('departmentTitle');
    
    if (deptLogo) {
        deptLogo.innerHTML = `<i class="${deptConfig.icon}"></i>`;
        deptLogo.style.backgroundColor = deptConfig.color + '20';
        deptLogo.style.color = deptConfig.color;
    }
    
    if (deptName) {
        deptName.textContent = deptConfig.shortName;
    }
    
    if (deptSubtitle) {
        deptSubtitle.textContent = `${sessionData.assignedDistrict === 'all' ? 'All Districts' : capitalizeFirst(sessionData.assignedDistrict)} Division`;
    }
    
    if (departmentTitle) {
        departmentTitle.textContent = `${deptConfig.name} - Dashboard`;
    }
    
    // Update profile information
    const profileName = document.getElementById('deptProfileName');
    const profileRole = document.getElementById('deptProfileRole');
    const profileAvatar = document.getElementById('deptProfileAvatar');
    
    if (profileName) {
        profileName.textContent = `Officer ${sessionData.employeeId}`;
    }
    
    if (profileRole) {
        profileRole.textContent = `${deptConfig.shortName} ${sessionData.permissions.isSupervisor ? 'Supervisor' : 'Officer'}`;
    }
    
    if (profileAvatar) {
        profileAvatar.innerHTML = `<i class="${deptConfig.icon}"></i>`;
        profileAvatar.style.backgroundColor = deptConfig.color;
    }
    
    // Set district filter to user's assigned district
    const districtFilter = document.getElementById('currentDistrictFilter');
    if (districtFilter && sessionData.assignedDistrict !== 'all') {
        districtFilter.value = sessionData.assignedDistrict;
        
        // Hide other district options if not supervisor
        if (!sessionData.permissions.isSupervisor) {
            Array.from(districtFilter.options).forEach(option => {
                if (option.value !== sessionData.assignedDistrict && option.value !== 'all') {
                    option.style.display = 'none';
                }
            });
        }
    }
    
    // Update page theme
    document.documentElement.style.setProperty('--dept-primary-color', deptConfig.color);
}

// Logout department user
function logoutDepartment() {
    const session = getDepartmentSession();
    
    if (session) {
        const deptConfig = DEPARTMENT_CONFIG[session.department];
        showToast(`Logged out from ${deptConfig.name}`, 'success');
    }
    
    localStorage.removeItem(DEPT_SESSION_KEY);
    
    setTimeout(() => {
        window.location.href = 'department-login.html';
    }, 1000);
}

// Get current department session
function getDepartmentSession() {
    const session = localStorage.getItem(DEPT_SESSION_KEY);
    
    if (!session) return null;
    
    try {
        const sessionData = JSON.parse(session);
        const now = new Date().getTime();
        
        if (now > sessionData.expires) {
            localStorage.removeItem(DEPT_SESSION_KEY);
            return null;
        }
        
        return sessionData;
    } catch (error) {
        localStorage.removeItem(DEPT_SESSION_KEY);
        return null;
    }
}

// Check if user has permission for specific action
function hasPermission(action, category = null, district = null) {
    const session = getDepartmentSession();
    if (!session) return false;
    
    const permissions = session.permissions;
    
    // Check category permission
    if (category && !permissions.categories.includes(category)) {
        return false;
    }
    
    // Check district permission
    if (district && !permissions.districts.includes(district) && !permissions.canViewAll) {
        return false;
    }
    
    // Check specific action permissions
    switch (action) {
        case 'assign':
            return permissions.canAssign;
        case 'resolve':
            return permissions.canResolve;
        case 'comment':
            return permissions.canComment;
        case 'viewAll':
            return permissions.canViewAll;
        default:
            return true;
    }
}

// Filter issues by department and district
function filterIssuesForDepartment(issues) {
    const session = getDepartmentSession();
    if (!session) return [];
    
    return issues.filter(issue => {
        // Check category permission
        if (!session.permissions.categories.includes(issue.category)) {
            return false;
        }
        
        // Check district permission
        if (!session.permissions.districts.includes(issue.district) && !session.permissions.canViewAll) {
            return false;
        }
        
        return true;
    });
}

// Toggle password visibility for department login
function toggleDeptPasswordVisibility() {
    const passwordInput = document.getElementById('deptPassword');
    const toggleIcon = document.getElementById('deptPasswordToggleIcon');
    
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        toggleIcon.classList.remove('fa-eye');
        toggleIcon.classList.add('fa-eye-slash');
    } else {
        passwordInput.type = 'password';
        toggleIcon.classList.remove('fa-eye-slash');
        toggleIcon.classList.add('fa-eye');
    }
}

// Setup dropdown functionality for department dashboard
function setupDepartmentDropdowns() {
    // Profile dropdown
    const profileTrigger = document.getElementById('deptProfileTrigger');
    const profileDropdown = document.getElementById('deptProfileDropdown');
    
    if (profileTrigger && profileDropdown) {
        profileTrigger.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            profileDropdown.classList.toggle('show');
        });
    }
    
    // Notification bell
    const notificationBell = document.getElementById('deptNotificationBell');
    
    if (notificationBell) {
        notificationBell.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            loadDepartmentNotifications();
        });
    }
    
    // Close dropdowns when clicking outside
    document.addEventListener('click', function() {
        if (profileDropdown) {
            profileDropdown.classList.remove('show');
        }
    });
}

// Load department-specific notifications
function loadDepartmentNotifications() {
    const session = getDepartmentSession();
    if (!session) return;
    
    const deptConfig = DEPARTMENT_CONFIG[session.department];
    
    // Department-specific notifications
    const notifications = [
        {
            title: `New ${deptConfig.shortName} Issue`,
            message: `New issue reported in ${capitalizeFirst(session.assignedDistrict)}`,
            time: '5 minutes ago',
            type: 'urgent'
        },
        {
            title: 'Field Team Update',
            message: 'Team A completed inspection in Sector 7',
            time: '1 hour ago',
            type: 'success'
        },
        {
            title: 'Monthly Report Ready',
            message: `${deptConfig.name} monthly report is available`,
            time: '1 day ago',
            type: 'info'
        }
    ];
    
    showToast(`${notifications.length} new notifications for ${deptConfig.shortName}`, 'info');
    
    // Update notification badge
    const badge = document.getElementById('deptNotificationBadge');
    if (badge) {
        badge.textContent = notifications.length;
    }
}

// Auto-fill demo credentials
function fillDemoCredentials() {
    if (selectedDepartment && document.getElementById('deptEmployeeId')) {
        const deptConfig = DEPARTMENT_CONFIG[selectedDepartment];
        document.getElementById('deptEmployeeId').value = deptConfig.credentials.employeeId;
        document.getElementById('deptPassword').value = deptConfig.credentials.password;
        showToast('Demo credentials filled', 'info');
    }
}

// Session timeout check for departments
function checkDepartmentSessionTimeout() {
    const session = getDepartmentSession();
    if (!session) return;
    
    const now = new Date().getTime();
    const timeLeft = session.expires - now;
    
    // Warn if less than 30 minutes left
    if (timeLeft < 30 * 60 * 1000 && timeLeft > 0) {
        const minutesLeft = Math.ceil(timeLeft / (60 * 1000));
        showToast(`Session expires in ${minutesLeft} minutes`, 'warning');
    }
    
    // Auto logout if expired
    if (timeLeft <= 0) {
        logoutDepartment();
    }
}

// Initialize department dashboard
function initializeDepartmentDashboard() {
    console.log('Initializing Department Dashboard...');
    
    const session = checkDepartmentAuth();
    if (!session) return;
    
    // Setup dropdown functionality
    setupDepartmentDropdowns();
    
    // Setup session timeout checking
    setInterval(checkDepartmentSessionTimeout, 5 * 60 * 1000); // Check every 5 minutes
    
    console.log('Department Dashboard initialized');
}

// Utility functions
function capitalizeFirst(str) {
    if (!str || typeof str !== 'string') return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
}

// Keyboard shortcuts for department portal
document.addEventListener('keydown', function(event) {
    // Ctrl+Shift+L for quick logout
    if (event.ctrlKey && event.shiftKey && event.key === 'L') {
        event.preventDefault();
        const session = getDepartmentSession();
        if (session) {
            if (confirm('Are you sure you want to logout?')) {
                logoutDepartment();
            }
        }
    }
    
    // Ctrl+Shift+D for demo credentials fill
    if (event.ctrlKey && event.shiftKey && event.key === 'D') {
        event.preventDefault();
        fillDemoCredentials();
    }
});

// Export for use in other files
window.departmentAuth = {
    getSession: getDepartmentSession,
    hasPermission: hasPermission,
    filterForDepartment: filterIssuesForDepartment,
    getDepartmentConfig: (dept) => DEPARTMENT_CONFIG[dept],
    getDistricts: () => JHARKHAND_DISTRICTS
};

console.log('Department Auth system loaded');
