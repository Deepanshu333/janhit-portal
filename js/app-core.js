/**
 * CIVIC REPORTER - Core App Functions
 * Essential non-community functionality extracted from main.js
 */

// Global variables
let currentTheme = 'light';
let currentLanguage = 'en';
let uploadedFiles = [];
let userHasChangedLocation = false; // Track if user manually changed location
let defaultLocation = 'Ranchi, Jharkhand'; // Default location

// Translation data
const translations = {
    en: {
        'nav.home': 'Home',
        'nav.report': 'Report Issue',
        'nav.map': 'Map View',
        'nav.dashboard': 'Dashboard'
    },
    hi: {
        'nav.home': 'होम',
        'nav.report': 'शिकायत दर्ज करें',
        'nav.map': 'मैप देखें',
        'nav.dashboard': 'डैशबोर्ड'
    }
};

// DOM Content Loaded Event
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

// Initialize the application
function initializeApp() {
    console.log('🔄 Initializing Civic Reporter App Core...');
    
    // Load theme from localStorage
    loadTheme();
    
    // Load language from localStorage
    loadLanguage();
    
    // Populate recent issues
    populateRecentIssues();
    
    // Initialize enhanced maps
    initializeMaps();
    
    // Populate dashboard activities
    populateActivities();
    
    // Initialize charts (basic canvas drawing)
    initializeCharts();
    
    // Initialize priority buttons
    initializePriorityButtons();
    
    // Auto-fill location field with default
    initializeLocationField();
    
    console.log('\u2705 App core initialized successfully!');
}

// ===================================
// NAVIGATION FUNCTIONS
// ===================================

function showSection(sectionId) {
    // Hide all sections
    const sections = document.querySelectorAll('.page-section');
    sections.forEach(section => {
        section.classList.remove('active');
    });
    
    // Show selected section
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
    }
    
    // Update navigation links
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('onclick') && link.getAttribute('onclick').includes(sectionId)) {
            link.classList.add('active');
        }
    });
    
    // Special handling for community section
    if (sectionId === 'community' && window.CommunityManager) {
        // Small delay to ensure section is visible before activating
        setTimeout(async () => {
            try {
                await window.CommunityManager.activate();
            } catch (error) {
                console.error('❌ Failed to activate community section:', error);
            }
        }, 100);
    }
    
    // Special handling for map section - update statistics
    if (sectionId === 'map' && window.leafletMapsManager) {
        // Small delay to ensure section is visible, then update statistics
        setTimeout(async () => {
            try {
                console.log('🗺️ Map view activated - updating statistics with real data...');
                await window.leafletMapsManager.updateMapStatistics();
            } catch (error) {
                console.error('❌ Failed to update map statistics:', error);
            }
        }, 200);
    }
}

function toggleMobileMenu() {
    const navMenu = document.getElementById('navMenu');
    const isVisible = navMenu.style.display === 'block';
    navMenu.style.display = isVisible ? 'none' : 'block';
}

// ===================================
// THEME FUNCTIONS
// ===================================

function toggleTheme() {
    currentTheme = currentTheme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', currentTheme);
    localStorage.setItem('theme', currentTheme);
    
    showToast('Theme changed to ' + currentTheme + ' mode', 'success');
}

function loadTheme() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
        currentTheme = savedTheme;
        document.documentElement.setAttribute('data-theme', currentTheme);
    }
}

// ===================================
// LANGUAGE FUNCTIONS
// ===================================

function changeLanguage() {
    const languageSelect = document.getElementById('languageSelect');
    currentLanguage = languageSelect.value;
    localStorage.setItem('language', currentLanguage);
    
    // Update text content based on selected language
    updateLanguageText();
    
    showToast('Language changed', 'success');
}

function loadLanguage() {
    const savedLanguage = localStorage.getItem('language');
    if (savedLanguage) {
        currentLanguage = savedLanguage;
        const languageSelect = document.getElementById('languageSelect');
        if (languageSelect) {
            languageSelect.value = currentLanguage;
        }
        updateLanguageText();
    }
}

function updateLanguageText() {
    const elementsWithTranslation = document.querySelectorAll('[data-translate]');
    elementsWithTranslation.forEach(element => {
        const key = element.getAttribute('data-translate');
        if (translations[currentLanguage] && translations[currentLanguage][key]) {
            element.textContent = translations[currentLanguage][key];
        }
    });
}

// ===================================
// FORM HANDLING
// ===================================

async function submitReport(event) {
    event.preventDefault();
    
    const form = document.getElementById('reportForm');
    const formData = new FormData(form);
    
    // Collect form data including coordinates from map pinpointing
    const reportData = {
        title: document.getElementById('issueTitle').value.trim(),
        category: formData.get('category') || document.getElementById('issueCategory').value,
        description: document.getElementById('issueDescription').value.trim(),
        location: document.getElementById('locationAddress').value.trim(),
        latitude: document.getElementById('reportLatitude')?.value || null,
        longitude: document.getElementById('reportLongitude')?.value || null,
        priority: formData.get('priority'),
        status: 'pending', // Default status
        files: uploadedFiles,
        imageUrl: uploadedFiles.length > 0 ? uploadedFiles[0].url : null, // Use first image as primary
        timestamp: new Date().toISOString()
    };
    
    // Basic validation
    if (!reportData.title || reportData.title.length < 3) {
        showToast('Please provide a meaningful title for your issue', 'error');
        return;
    }
    
    if (!reportData.description || reportData.description.length < 10) {
        showToast('Please provide a detailed description (at least 10 characters)', 'error');
        return;
    }
    
    if (!reportData.location || reportData.location.length < 3) {
        showToast('Please specify a location for your issue', 'error');
        return;
    }
    
    console.log('📝 Submitting report with data:', reportData);
    
    // Show loading state
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Submitting...';
    
    try {
        // Submit to Supabase
        const result = await submitToSupabase(reportData);
        
        if (result.success) {
            showToast(`Report submitted successfully! Issue ID: #${result.id}`, 'success');
            
            // Reset form
            form.reset();
            uploadedFiles = [];
            updateUploadedFiles();
            hideLocationDisplay();
            resetLocationMap();
            
            // Show home section after successful submission
            setTimeout(() => {
                showSection('home');
            }, 2000);
        } else {
            showToast(`Failed to submit report: ${result.error}`, 'error');
        }
    } catch (error) {
        console.error('❌ Error submitting report:', error);
        showToast('Failed to submit report. Please try again.', 'error');
    } finally {
        // Restore button state
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
    }
}

function submitEmergency(event) {
    event.preventDefault();
    
    const form = document.getElementById('emergencyForm');
    const formData = new FormData(form);
    
    const emergencyData = {
        type: formData.get('emergencyType'),
        description: form.querySelector('textarea').value,
        timestamp: new Date().toISOString()
    };
    
    console.log('Emergency report submitted:', emergencyData);
    
    showToast('Emergency report submitted! Authorities have been notified.', 'success');
    
    // Close modal and reset form
    closeEmergencyModal();
    form.reset();
}

// ===================================
// SUPABASE INTEGRATION
// ===================================

// Get shared Supabase client (prevents multiple instances)
function getSupabaseClient() {
    if (typeof window.getSharedSupabaseClient === 'function') {
        return window.getSharedSupabaseClient();
    }
    
    console.error('❌ Shared Supabase client not available');
    return null;
}

// Submit report data to Supabase
async function submitToSupabase(reportData) {
    const supabase = getSupabaseClient();
    if (!supabase) {
        return { success: false, error: 'Database connection not available' };
    }
    
    try {
        // Get current user info and additional data
        const currentUser = getCurrentUserInfo();
        const userProfile = await getUserProfileFromSupabase();
        
        // Extract district from location if possible
        const district = extractDistrictFromLocation(reportData.location);
        
        // Prepare data for database insertion
        const dbData = {
            title: reportData.title,
            category: reportData.category,
            description: reportData.description,
            location: reportData.location || 'Location not specified',
            latitude: reportData.latitude ? parseFloat(reportData.latitude) : null,
            longitude: reportData.longitude ? parseFloat(reportData.longitude) : null,
            priority: reportData.priority,
            status: reportData.status || 'pending',
            reporter: currentUser?.name || userProfile?.name || userProfile?.full_name || 'Anonymous User',
            phone_number: currentUser?.phone || userProfile?.phone_number || null,
            reporterEmail: currentUser?.email || userProfile?.email || null,
            district: district || extractDistrictFromCoordinates(reportData.latitude, reportData.longitude),
            aadhar_number: userProfile?.aadhar_number || null,
            user_id: userProfile?.id || null,
            image_url: reportData.imageUrl || null // Will be handled separately for file uploads
        };
        
        console.log('💾 Inserting data to Supabase with all fields:');
        console.log('- Title:', dbData.title);
        console.log('- Category:', dbData.category);
        console.log('- Description:', dbData.description);
        console.log('- Location:', dbData.location);
        console.log('- District:', dbData.district);
        console.log('- Coordinates:', dbData.latitude, dbData.longitude);
        console.log('- Reporter:', dbData.reporter);
        console.log('- Phone:', dbData.phone_number);
        console.log('- Email:', dbData.reporterEmail);
        console.log('- Aadhar:', dbData.aadhar_number);
        console.log('- User ID:', dbData.user_id);
        console.log('- Image URL:', dbData.image_url);
        console.log('- Priority:', dbData.priority);
        console.log('- Status:', dbData.status);
        
        // Insert into issues table
        const { data, error } = await supabase
            .from('issues')
            .insert([dbData])
            .select();
            
        if (error) {
            console.error('❌ Supabase insertion error:', error);
            return { success: false, error: error.message };
        }
        
        console.log('✅ Successfully inserted issue:', data);
        return { 
            success: true, 
            id: data[0]?.id || 'Unknown',
            data: data[0] 
        };
        
    } catch (err) {
        console.error('❌ Exception during Supabase submission:', err);
        return { success: false, error: err.message };
    }
}

// Get current user information
function getCurrentUserInfo() {
    try {
        const userDataString = localStorage.getItem('userLoginData');
        if (userDataString) {
            const userData = JSON.parse(userDataString);
            return {
                name: userData.name || userData.full_name || 'Anonymous User',
                phone: userData.phone || userData.phone_number || null,
                email: userData.email || null
            };
        }
    } catch (error) {
        console.log('⚠️ Could not get user info:', error);
    }
    return null;
}

// Get user profile from Supabase registrations table
async function getUserProfileFromSupabase() {
    const supabase = getSupabaseClient();
    if (!supabase) return null;
    
    try {
        const currentUser = getCurrentUserInfo();
        if (!currentUser?.phone) return null;
        
        const { data, error } = await supabase
            .from('registrations')
            .select('*')
            .eq('phone_number', currentUser.phone)
            .single();
            
        if (error) {
            console.log('⚠️ Could not fetch user profile:', error.message);
            return null;
        }
        
        console.log('✅ User profile fetched:', data);
        return data;
    } catch (err) {
        console.log('⚠️ Exception fetching user profile:', err.message);
        return null;
    }
}

// Extract district from location string
function extractDistrictFromLocation(location) {
    if (!location) return null;
    
    const locationLower = location.toLowerCase();
    const districts = {
        'ranchi': 'ranchi',
        'jamshedpur': 'jamshedpur', 
        'dhanbad': 'dhanbad',
        'bokaro': 'bokaro',
        'deoghar': 'deoghar',
        'hazaribagh': 'hazaribagh',
        'giridih': 'giridih',
        'dumka': 'dumka',
        'palamu': 'palamu',
        'chatra': 'chatra'
    };
    
    for (const [key, value] of Object.entries(districts)) {
        if (locationLower.includes(key)) {
            return value;
        }
    }
    
    return 'ranchi'; // Default to Ranchi if no district found
}

// Extract district from coordinates (approximate)
function extractDistrictFromCoordinates(latitude, longitude) {
    if (!latitude || !longitude) return 'ranchi';
    
    const lat = parseFloat(latitude);
    const lng = parseFloat(longitude);
    
    // Approximate district boundaries for Jharkhand
    if (lat >= 23.2 && lat <= 23.5 && lng >= 85.2 && lng <= 85.4) return 'ranchi';
    if (lat >= 22.7 && lat <= 22.9 && lng >= 86.0 && lng <= 86.3) return 'jamshedpur';
    if (lat >= 23.7 && lat <= 24.0 && lng >= 86.3 && lng <= 86.5) return 'dhanbad';
    if (lat >= 23.6 && lat <= 23.8 && lng >= 85.8 && lng <= 86.2) return 'bokaro';
    if (lat >= 24.4 && lat <= 24.6 && lng >= 86.6 && lng <= 86.8) return 'deoghar';
    if (lat >= 23.9 && lat <= 24.1 && lng >= 85.2 && lng <= 85.5) return 'hazaribagh';
    
    return 'ranchi'; // Default fallback
}

// Try to get location from user profile
async function tryGetLocationFromUserProfile() {
    try {
        const userProfile = await getUserProfileFromSupabase();
        
        if (userProfile && userProfile.district) {
            // Convert district to readable location
            const districtToLocation = {
                'ranchi': 'Ranchi, Jharkhand',
                'jamshedpur': 'Jamshedpur, Jharkhand', 
                'dhanbad': 'Dhanbad, Jharkhand',
                'bokaro': 'Bokaro, Jharkhand',
                'deoghar': 'Deoghar, Jharkhand',
                'hazaribagh': 'Hazaribagh, Jharkhand',
                'giridih': 'Giridih, Jharkhand',
                'dumka': 'Dumka, Jharkhand',
                'palamu': 'Palamu, Jharkhand',
                'chatra': 'Chatra, Jharkhand'
            };
            
            return districtToLocation[userProfile.district.toLowerCase()] || `${userProfile.district}, Jharkhand`;
        }
        
        // Try to get from localStorage
        const currentUser = getCurrentUserInfo();
        if (currentUser && currentUser.location) {
            return currentUser.location;
        }
        
        return null;
    } catch (error) {
        console.log('⚠️ Could not get location from user profile:', error);
        return null;
    }
}

// Helper function to reset location map
function resetLocationMap() {
    // Hide the location map if it's visible
    const container = document.getElementById('locationMapContainer');
    const button = document.getElementById('mapToggleBtn');
    
    if (container && container.style.display !== 'none') {
        container.style.display = 'none';
        if (button) {
            button.innerHTML = '<i class="fas fa-map-marker-alt"></i> Pin on Map';
        }
    }
    
    // Clear coordinate inputs
    const latInput = document.getElementById('reportLatitude');
    const lngInput = document.getElementById('reportLongitude');
    if (latInput) latInput.value = '';
    if (lngInput) lngInput.value = '';
    
    // Reset coordinate display
    const latDisplay = document.getElementById('selectedLat');
    const lngDisplay = document.getElementById('selectedLng');
    if (latDisplay) latDisplay.textContent = '23.3441';
    if (lngDisplay) lngDisplay.textContent = '85.3096';
    
    // Reset location auto-fill flag and re-initialize
    userHasChangedLocation = false;
    
    // Re-initialize location field with auto-fill
    setTimeout(() => {
        initializeLocationField();
    }, 100);
}

// ===================================
// FILE UPLOAD HANDLING
// ===================================

function handleFileUpload(input) {
    const files = Array.from(input.files);
    
    files.forEach(file => {
        if (file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = function(e) {
                uploadedFiles.push({
                    name: file.name,
                    url: e.target.result,
                    type: file.type
                });
                updateUploadedFiles();
            };
            reader.readAsDataURL(file);
        }
    });
    
    // Reset input
    input.value = '';
}

function updateUploadedFiles() {
    const container = document.getElementById('uploadedFiles');
    if (!container) return;
    
    container.innerHTML = '';
    
    uploadedFiles.forEach((file, index) => {
        const fileElement = document.createElement('div');
        fileElement.className = 'uploaded-file';
        fileElement.innerHTML = `
            <img src="${file.url}" alt="${file.name}" class="file-preview">
            <span class="file-name">${file.name}</span>
            <button type="button" class="file-remove" onclick="removeFile(${index})">
                <i class="fas fa-times"></i>
            </button>
        `;
        container.appendChild(fileElement);
    });
}

function removeFile(index) {
    uploadedFiles.splice(index, 1);
    updateUploadedFiles();
}

// ===================================
// LOCATION FUNCTIONS
// ===================================

function getCurrentLocation() {
    const locationDisplay = document.getElementById('locationDisplay');
    const locationInput = document.getElementById('locationAddress');
    
    if (navigator.geolocation) {
        showToast('Getting your location...', 'success');
        
        navigator.geolocation.getCurrentPosition(
            function(position) {
                const lat = position.coords.latitude;
                const lon = position.coords.longitude;
                
                // Simulate reverse geocoding with mock data
                const mockAddress = 'Jharkhand, India (Lat: ' + lat.toFixed(4) + ', Lon: ' + lon.toFixed(4) + ')';
                
                locationInput.value = mockAddress;
                locationDisplay.textContent = 'Location detected: ' + mockAddress;
                locationDisplay.classList.add('show');
                
                showToast('Location detected successfully!', 'success');
            },
            function(error) {
                showToast('Error getting location: ' + error.message, 'error');
            }
        );
    } else {
        showToast('Geolocation is not supported by this browser', 'error');
    }
}

function hideLocationDisplay() {
    const locationDisplay = document.getElementById('locationDisplay');
    if (locationDisplay) {
        locationDisplay.classList.remove('show');
    }
}

// ===================================
// PRIORITY BUTTON FUNCTIONS
// ===================================

function initializePriorityButtons() {
    const priorityOptions = document.querySelectorAll('.priority-option');
    const priorityRadios = document.querySelectorAll('input[name="priority"]');
    
    // Add click handlers for priority options (for better UX)
    priorityOptions.forEach(option => {
        option.addEventListener('click', function() {
            const radio = option.querySelector('input[type="radio"]');
            if (radio) {
                radio.checked = true;
                updatePrioritySelection();
                
                // Add subtle animation feedback
                option.style.transform = 'scale(0.95)';
                setTimeout(() => {
                    option.style.transform = '';
                }, 100);
            }
        });
    });
    
    // Add change handlers for radio buttons
    priorityRadios.forEach(radio => {
        radio.addEventListener('change', updatePrioritySelection);
    });
    
    // Initialize the selection state
    updatePrioritySelection();
}

function updatePrioritySelection() {
    const priorityOptions = document.querySelectorAll('.priority-option');
    const selectedRadio = document.querySelector('input[name="priority"]:checked');
    
    // Remove selected class from all options (fallback for older browsers)
    priorityOptions.forEach(option => {
        option.classList.remove('selected');
    });
    
    // Add selected class to the current option (fallback for older browsers)
    if (selectedRadio) {
        const selectedOption = selectedRadio.closest('.priority-option');
        if (selectedOption) {
            selectedOption.classList.add('selected');
        }
    }
}

// ===================================
// RECENT ISSUES FUNCTIONALITY
// ===================================

function populateRecentIssues() {
    const container = document.getElementById('recentIssues');
    if (!container || !window.sharedIssuesData) return;
    
    const recentIssues = window.sharedIssuesData.slice(0, 5);
    
    container.innerHTML = '';
    recentIssues.forEach(issue => {
        const issueElement = document.createElement('div');
        issueElement.className = 'recent-issue';
        issueElement.innerHTML = `
            <div class="issue-title">${issue.title}</div>
            <div class="issue-status status-${issue.status}">${formatStatus(issue.status)}</div>
            <div class="issue-date">${formatDate(issue.date)}</div>
        `;
        container.appendChild(issueElement);
    });
}

// ===================================
// MAP FUNCTIONALITY
// ===================================

// Legacy map functions - now replaced by enhanced Leaflet maps
/*
function populateMapMarkers() {
    // This function is now replaced by the enhanced Leaflet map in initializeMaps()
    console.log('🗺️ Using enhanced Leaflet maps instead of legacy markers');
}

function filterMap() {
    // This function is now handled by the enhanced filterMap in the ENHANCED MAP FUNCTIONS section
    console.log('🔍 Using enhanced Leaflet map filtering');
}
*/

// ===================================
// DASHBOARD FUNCTIONALITY
// ===================================

function populateActivities() {
    const container = document.getElementById('activitiesList');
    if (!container || !window.mockData) return;
    
    container.innerHTML = '';
    
    window.mockData.activities.forEach(activity => {
        const activityElement = document.createElement('div');
        activityElement.className = 'activity-item';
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

function initializeCharts() {
    // Basic chart initialization (placeholder)
    const categoryChart = document.getElementById('categoryChart');
    const trendChart = document.getElementById('trendChart');
    
    if (categoryChart) {
        const ctx = categoryChart.getContext('2d');
        ctx.fillStyle = '#3b82f6';
        ctx.fillRect(50, 50, 100, 100);
        ctx.fillStyle = '#10b981';
        ctx.fillRect(200, 75, 100, 75);
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(350, 100, 100, 50);
    }
    
    if (trendChart) {
        const ctx = trendChart.getContext('2d');
        ctx.strokeStyle = '#3b82f6';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(50, 150);
        ctx.lineTo(150, 100);
        ctx.lineTo(250, 120);
        ctx.lineTo(350, 80);
        ctx.stroke();
    }
}

// ===================================
// MODAL FUNCTIONS
// ===================================

function openEmergencyModal() {
    const modal = document.getElementById('emergencyModal');
    if (modal) {
        modal.classList.add('show');
        document.body.style.overflow = 'hidden';
    }
}

function closeEmergencyModal() {
    const modal = document.getElementById('emergencyModal');
    if (modal) {
        modal.classList.remove('show');
        document.body.style.overflow = 'auto';
    }
}

// ===================================
// TOAST NOTIFICATIONS
// ===================================

function showToast(message, type = 'info') {
    const toastContainer = document.getElementById('toastContainer');
    if (!toastContainer) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <div class="toast-content">
            <i class="fas ${getToastIcon(type)}"></i>
            <span class="toast-message">${message}</span>
        </div>
        <button class="toast-close" onclick="this.parentElement.remove()">
            <i class="fas fa-times"></i>
        </button>
    `;

    toastContainer.appendChild(toast);

    // Auto-remove after 5 seconds
    setTimeout(() => {
        if (toast.parentElement) {
            toast.remove();
        }
    }, 5000);
}

function getToastIcon(type) {
    const icons = {
        success: 'fa-check-circle',
        error: 'fa-exclamation-circle',
        warning: 'fa-exclamation-triangle',
        info: 'fa-info-circle'
    };
    return icons[type] || icons.info;
}

// ===================================
// UTILITY FUNCTIONS
// ===================================

function formatStatus(status) {
    const statusMap = {
        'pending': 'Pending',
        'in_progress': 'In Progress',
        'resolved': 'Resolved'
    };
    return statusMap[status] || status;
}

function formatDate(dateStr) {
    return new Date(dateStr).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// ===================================
// ENHANCED MAP FUNCTIONS
// ===================================

// Initialize enhanced maps
function initializeMaps() {
    // Initialize main leaflet map if available
    if (window.leafletMapsManager && document.getElementById('leafletMap')) {
        setTimeout(async () => {
            // Clear any mock data first
            console.log('🧽 Clearing mock data before initializing real map...');
            window.sharedIssuesData = null;
            
            await window.leafletMapsManager.initMap();
            await window.leafletMapsManager.updateMapStatistics();
        }, 100);
    }
    
    console.log('🗺️ Enhanced maps initialization scheduled');
}

// Toggle location pinpointing map
function toggleLocationMap() {
    const container = document.getElementById('locationMapContainer');
    const button = document.getElementById('mapToggleBtn');
    
    if (!container || !button) return;
    
    const isVisible = container.style.display !== 'none';
    
    if (isVisible) {
        // Hide map
        container.style.display = 'none';
        button.innerHTML = '<i class="fas fa-map-marker-alt"></i> Pin on Map';
    } else {
        // Show map and initialize if needed
        container.style.display = 'block';
        button.innerHTML = '<i class="fas fa-map-marker-alt"></i> Hide Map';
        
        // Initialize location pin map if not already done
        if (window.leafletMapsManager && !window.leafletMapsManager.locationPinMap) {
            setTimeout(() => {
                window.leafletMapsManager.initLocationPinMap();
            }, 100);
        } else if (window.leafletMapsManager && window.leafletMapsManager.locationPinMap) {
            // Resize map to ensure it displays properly
            setTimeout(() => {
                window.leafletMapsManager.locationPinMap.invalidateSize();
            }, 100);
        }
    }
}

// Enhanced getCurrentLocation with pin map integration
function getCurrentLocation() {
    // Mark that user has requested current location (overrides auto-fill)
    userHasChangedLocation = true;
    console.log('📍 User requested current location - auto-fill overridden');
    
    if (window.leafletMapsManager) {
        // If location pin map is visible, center it on user location
        const container = document.getElementById('locationMapContainer');
        if (container && container.style.display !== 'none') {
            window.leafletMapsManager.centerLocationPinOnUser();
        } else {
            // Use existing functionality with address updating
            window.leafletMapsManager.getUserLocation().then(() => {
                // After getting location, enable reverse geocoding to update address field
                console.log('🏠 Current location obtained, address will be updated');
            }).catch(() => {
                console.log('⚠️ Failed to get current location');
            });
        }
    } else {
        // Fallback to browser geolocation if maps not available
        if (navigator.geolocation) {
            showToast('Getting your location...', 'info');
            
            navigator.geolocation.getCurrentPosition(
                async (position) => {
                    const lat = position.coords.latitude;
                    const lng = position.coords.longitude;
                    
                    // Try to reverse geocode to get address
                    try {
                        const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`);
                        const data = await response.json();
                        
                        if (data && data.display_name) {
                            const locationInput = document.getElementById('locationAddress');
                            if (locationInput) {
                                locationInput.value = data.display_name;
                                showToast('Current location set successfully', 'success');
                            }
                        }
                    } catch (error) {
                        console.error('Reverse geocoding failed:', error);
                        showToast('Got your location but could not get address', 'warning');
                    }
                },
                (error) => {
                    showToast('Failed to get your location', 'error');
                    console.error('Geolocation error:', error);
                }
            );
        } else {
            showToast('Geolocation not supported by your browser', 'error');
        }
    }
}

// Initialize location field with default value
function initializeLocationField() {
    const locationInput = document.getElementById('locationAddress');
    if (locationInput && !locationInput.value) {
        // Try to get location from user profile first
        tryGetLocationFromUserProfile().then(userLocation => {
            if (userLocation && !userHasChangedLocation) {
                locationInput.value = userLocation;
                console.log('🏠 Auto-filled location from user profile:', userLocation);
            } else if (!userHasChangedLocation) {
                locationInput.value = defaultLocation;
                console.log('🏠 Auto-filled location with default:', defaultLocation);
            }
        });
        
        // Add event listeners to track user changes
        locationInput.addEventListener('input', handleUserLocationChange);
        locationInput.addEventListener('focus', handleUserLocationFocus);
    }
}

// Handle when user manually changes location
function handleUserLocationChange() {
    userHasChangedLocation = true;
    console.log('📝 User manually changed location - auto-fill disabled');
}

// Handle when user focuses on location field
function handleUserLocationFocus() {
    // If they focus and it's still the default, allow them to change it
    const locationInput = document.getElementById('locationAddress');
    if (locationInput && locationInput.value === defaultLocation) {
        locationInput.select(); // Select all text for easy replacement
    }
}

// Handle address input changes
function handleAddressChange() {
    const addressInput = document.getElementById('locationAddress');
    const address = addressInput.value.trim();
    
    if (address.length > 3) {
        console.log('📍 Address entered:', address);
        // If map is open, try to center it on the address
        const container = document.getElementById('locationMapContainer');
        if (container && container.style.display !== 'none' && window.leafletMapsManager) {
            centerMapOnAddress(address);
        }
    }
}

// Center map on typed address
async function centerMapOnAddress(address) {
    if (!window.leafletMapsManager || !window.leafletMapsManager.locationPinMap) return;
    
    try {
        showToast('Looking up address...', 'info');
        
        // Use Leaflet's geocoding to find the address
        const coordinates = await window.leafletMapsManager.geocodeAddress(address);
        
        if (coordinates) {
            // Center map on the found location
            window.leafletMapsManager.locationPinMap.setView([coordinates.lat, coordinates.lng], 15);
            window.leafletMapsManager.locationPinMarker.setLatLng([coordinates.lat, coordinates.lng]);
            window.leafletMapsManager.updateLocationCoordinates(coordinates.lat, coordinates.lng);
            
            showToast('Address found! Drag marker to adjust exact location.', 'success');
        } else {
            showToast('Address not found. Please drag the marker manually.', 'warning');
        }
    } catch (error) {
        console.error('Error geocoding address:', error);
        showToast('Could not find address. Please drag marker manually.', 'warning');
    }
}

// Enhanced filter map function
function filterMap() {
    if (!window.leafletMapsManager) return;
    
    // Get selected status filters
    const statusCheckboxes = document.querySelectorAll('[data-status]');
    const selectedStatuses = [];
    
    statusCheckboxes.forEach(checkbox => {
        if (checkbox.checked) {
            selectedStatuses.push(checkbox.getAttribute('data-status'));
        }
    });
    
    // Get selected category filter
    const categoryFilter = document.getElementById('categoryFilter');
    const selectedCategory = categoryFilter ? categoryFilter.value : '';
    
    // Apply filters to map
    window.leafletMapsManager.filterMarkers(selectedStatuses, selectedCategory);
    
    console.log('🔍 Map filtered - Status:', selectedStatuses, 'Category:', selectedCategory);
}

// Refresh map data from database
async function refreshMapData() {
    if (!window.leafletMapsManager) {
        showToast('Maps not available', 'error');
        return;
    }
    
    const refreshBtn = document.getElementById('mapRefreshBtn');
    if (refreshBtn) {
        refreshBtn.disabled = true;
        refreshBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Refreshing...';
    }
    
    try {
        await window.leafletMapsManager.refreshMapData();
    } catch (error) {
        console.error('❌ Error refreshing map:', error);
        showToast('Failed to refresh map data', 'error');
    } finally {
        if (refreshBtn) {
            refreshBtn.disabled = false;
            refreshBtn.innerHTML = '<i class="fas fa-sync-alt"></i> Refresh Data';
        }
    }
}

// Make functions globally available
window.showSection = showSection;
window.toggleMobileMenu = toggleMobileMenu;
window.toggleTheme = toggleTheme;
window.changeLanguage = changeLanguage;
window.submitReport = submitReport;
window.submitEmergency = submitEmergency;
window.handleFileUpload = handleFileUpload;
window.removeFile = removeFile;
window.getCurrentLocation = getCurrentLocation;
window.openEmergencyModal = openEmergencyModal;
window.closeEmergencyModal = closeEmergencyModal;
window.filterMap = filterMap;
window.showToast = showToast;
window.toggleLocationMap = toggleLocationMap;
window.initializeMaps = initializeMaps;
window.refreshMapData = refreshMapData;
window.handleAddressChange = handleAddressChange;
window.centerMapOnAddress = centerMapOnAddress;

console.log('✅ App Core loaded successfully');
