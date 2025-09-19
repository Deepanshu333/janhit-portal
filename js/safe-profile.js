/**
 * Safe Profile Management - Won't break if dependencies are missing
 */

// User authentication state management for index page
const UserAuth = {
    // Check if user is logged in
    isLoggedIn() {
        return localStorage.getItem('isUserLoggedIn') === 'true';
    },
    
    // Get current user data
    getCurrentUser() {
        const userData = localStorage.getItem('userLoginData');
        return userData ? JSON.parse(userData) : null;
    },
    
    // Clear user session
    logout() {
        localStorage.removeItem('isUserLoggedIn');
        localStorage.removeItem('userLoginData');
        localStorage.removeItem('userProfilePicture');
        window.location.href = 'user-login.html';
    }
};

// Safe profile initialization
(function() {
    'use strict';
    
    // Wait for everything to load
    window.addEventListener('load', function() {
        initSafeProfile();
    });
    
    function initSafeProfile() {
        console.log('Initializing safe profile...');
        
        try {
            // Check if we're on the main page
            const profileDropdown = document.getElementById('profileDropdown');
            const loginLink = document.getElementById('loginLink');
            
            if (!profileDropdown && !loginLink) {
                console.log('No profile elements found, skipping profile init');
                return;
            }
            
            // Check login status safely
            let isLoggedIn = false;
            try {
                if (typeof UserAuth !== 'undefined' && UserAuth.isLoggedIn) {
                    isLoggedIn = UserAuth.isLoggedIn();
                }
            } catch (e) {
                console.log('UserAuth check failed, assuming not logged in');
                isLoggedIn = localStorage.getItem('isUserLoggedIn') === 'true';
            }
            
            // Update UI based on login status
            updateProfileUI(isLoggedIn);
            
        } catch (error) {
            console.error('Error in safe profile init:', error);
            // Fallback - just show login link
            showLoginLink();
        }
    }
    
    function updateProfileUI(isLoggedIn) {
        const loginLink = document.getElementById('loginLink');
        const profileDropdown = document.getElementById('profileDropdown');
        const heroButton = document.getElementById('heroLoginButton');
        const heroButtonText = document.getElementById('heroButtonText');
        const heroButtonIcon = document.getElementById('heroButtonIcon');
        
        if (isLoggedIn) {
            // User is logged in - show profile
            if (loginLink) loginLink.style.display = 'none';
            if (profileDropdown) {
                profileDropdown.style.display = 'block';
                loadUserData();
            }
            
            // Update hero button
            if (heroButton && heroButtonText && heroButtonIcon) {
                heroButtonText.textContent = 'Report New Issue';
                heroButtonIcon.className = 'fas fa-plus';
            }
            
        } else {
            // User not logged in - show login link
            showLoginLink();
            
            // Update hero button
            if (heroButton && heroButtonText && heroButtonIcon) {
                heroButtonText.textContent = 'Login to Report';
                heroButtonIcon.className = 'fas fa-user';
            }
        }
    }
    
    function showLoginLink() {
        const loginLink = document.getElementById('loginLink');
        const profileDropdown = document.getElementById('profileDropdown');
        
        if (loginLink) loginLink.style.display = 'flex';
        if (profileDropdown) profileDropdown.style.display = 'none';
    }
    
    function loadUserData() {
        try {
            const userDataStr = localStorage.getItem('userLoginData');
            if (!userDataStr) return;
            
            const userData = JSON.parse(userDataStr);
            
            // Update profile name
            const profileName = document.getElementById('profileName');
            if (profileName && userData.fullName) {
                const firstName = userData.fullName.split(' ')[0];
                profileName.textContent = firstName;
            }
            
            // Update profile display name and email
            const profileDisplayName = document.getElementById('profileDisplayName');
            const profileEmail = document.getElementById('profileEmail');
            
            if (profileDisplayName) profileDisplayName.textContent = userData.fullName || 'User';
            if (profileEmail) profileEmail.textContent = userData.email || '';
            
            // Load profile picture if exists
            const profilePicture = localStorage.getItem('userProfilePicture');
            if (profilePicture) {
                updateAllAvatars(profilePicture);
            }
            
        } catch (error) {
            console.error('Error loading user data:', error);
        }
    }
    
    function updateAllAvatars(imageDataUrl) {
        const avatarIds = ['profileAvatar', 'profileAvatarLarge', 'profileAvatarPreview'];
        
        avatarIds.forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                element.innerHTML = `<img src="${imageDataUrl}" alt="Profile" style="width: 100%; height: 100%; object-fit: cover; border-radius: 50%;" />`;
            }
        });
    }
    
    // Make essential functions available globally
    window.safeHandleHeroLoginClick = function() {
        try {
            let isLoggedIn = false;
            try {
                if (typeof UserAuth !== 'undefined' && UserAuth.isLoggedIn) {
                    isLoggedIn = UserAuth.isLoggedIn();
                } else {
                    isLoggedIn = localStorage.getItem('isUserLoggedIn') === 'true';
                }
            } catch (e) {
                isLoggedIn = false;
            }
            
            if (isLoggedIn) {
                // User is logged in - show report section
                if (typeof showSection === 'function') {
                    showSection('report');
                } else {
                    console.log('showSection function not found');
                }
            } else {
                // Redirect to login
                window.location.href = 'user-login.html';
            }
        } catch (error) {
            console.error('Error in hero click handler:', error);
            window.location.href = 'user-login.html';
        }
    };
    
    window.safeToggleProfileDropdown = function() {
        try {
            const dropdown = document.getElementById('profileDropdown');
            if (dropdown) {
                dropdown.classList.toggle('open');
            }
        } catch (error) {
            console.error('Error toggling dropdown:', error);
        }
    };
    
    window.safeHandleLogout = function() {
        try {
            if (confirm('Are you sure you want to logout?')) {
                // Use UserAuth logout method
                UserAuth.logout();
            }
        } catch (error) {
            console.error('Error during logout:', error);
            // Fallback manual logout
            localStorage.removeItem('isUserLoggedIn');
            localStorage.removeItem('userLoginData');
            localStorage.removeItem('userProfilePicture');
            window.location.href = 'user-login.html';
        }
    };
    
    // Close dropdown when clicking outside
    document.addEventListener('click', function(event) {
        try {
            const dropdown = document.getElementById('profileDropdown');
            if (dropdown && !dropdown.contains(event.target)) {
                dropdown.classList.remove('open');
            }
        } catch (error) {
            // Ignore errors
        }
    });
    
})();
