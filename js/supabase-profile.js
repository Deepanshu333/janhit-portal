/**
 * Supabase Profile Integration
 * Connects user profile data with Supabase database
 */

// Use shared Supabase client (prevents multiple instances)
let supabase = null;

// Enhanced UserAuth with Supabase integration
const SupabaseUserAuth = {
    // Initialize Supabase connection using shared client
    init() {
        try {
            if (typeof window.getSharedSupabaseClient === 'function') {
                supabase = window.getSharedSupabaseClient();
                if (supabase) {
                    console.log('✅ Shared Supabase client connected for user profile');
                    return true;
                }
            }
        } catch (error) {
            console.log('⚠️ Shared Supabase client initialization failed:', error.message);
        }
        return false;
    },
    
    // Check if user is logged in
    isLoggedIn() {
        return localStorage.getItem('isUserLoggedIn') === 'true';
    },
    
    // Get current user data
    getCurrentUser() {
        const userData = localStorage.getItem('userLoginData');
        return userData ? JSON.parse(userData) : null;
    },
    
    // Get user's phone number (for database queries)
    getPhoneNumber() {
        const user = this.getCurrentUser();
        return user ? (user.phoneNumber || user.phone_number) : null;
    },
    
    // Fetch user's profile data from Supabase
    async fetchUserProfile() {
        if (!supabase) this.init();
        if (!supabase) return null;
        
        const phoneNumber = this.getPhoneNumber();
        if (!phoneNumber) return null;
        
        try {
            // Query the registrations table
            const { data, error } = await supabase
                .from('registrations')
                .select('*')
                .eq('phone_number', phoneNumber)
                .single();
                
            if (error) {
                console.log('⚠️ Error fetching user profile:', error.message);
                return null;
            }
            
            console.log('✅ User profile fetched from Supabase:', data);
            return data;
        } catch (err) {
            console.log('⚠️ Exception fetching user profile:', err.message);
            return null;
        }
    },
    
    // Fetch user's reported issues
    async fetchUserIssues() {
        if (!supabase) this.init();
        if (!supabase) return [];
        
        const phoneNumber = this.getPhoneNumber();
        if (!phoneNumber) return [];
        
        try {
            // Query issues table for user's reports
            const { data, error } = await supabase
                .from('issues')
                .select('*')
                .eq('phone_number', phoneNumber)
                .order('created_at', { ascending: false });
                
            if (error) {
                console.log('⚠️ Error fetching user issues:', error.message);
                return [];
            }
            
            console.log(`✅ Fetched ${data.length} user issues from Supabase`);
            return data || [];
        } catch (err) {
            console.log('⚠️ Exception fetching user issues:', err.message);
            return [];
        }
    },
    
    // Fetch user's votes (simulated since votes are tracked in issues table)
    async fetchUserVotes() {
        if (!supabase) this.init();
        if (!supabase) return [];
        
        const phoneNumber = this.getPhoneNumber();
        if (!phoneNumber) return [];
        
        try {
            // Since votes are stored in the issues table, we'll simulate vote tracking
            // by counting issues where the user has participated (for now, return empty)
            // This could be enhanced later with a separate user_votes tracking table
            
            console.log('📊 Vote tracking simulated (votes stored in issues table)');
            return []; // Return empty for now since vote tracking is in the issues table
        } catch (err) {
            console.log('⚠️ Exception fetching user votes:', err.message);
            return [];
        }
    },
    
    // Update user profile in Supabase
    async updateUserProfile(updates) {
        if (!supabase) this.init();
        if (!supabase) return { success: false, message: 'Supabase not available' };
        
        const phoneNumber = this.getPhoneNumber();
        if (!phoneNumber) return { success: false, message: 'User not logged in' };
        
        try {
            // Update the registrations table
            const { data, error } = await supabase
                .from('registrations')
                .update(updates)
                .eq('phone_number', phoneNumber)
                .select();
                
            if (error) {
                console.log('⚠️ Error updating user profile:', error.message);
                return { success: false, message: error.message };
            }
            
            console.log('✅ User profile updated in Supabase:', data);
            
            // Update local storage with new data
            if (data && data.length > 0) {
                const currentUser = this.getCurrentUser();
                const updatedUser = { ...currentUser, ...updates };
                localStorage.setItem('userLoginData', JSON.stringify(updatedUser));
            }
            
            return { success: true, data: data };
        } catch (err) {
            console.log('⚠️ Exception updating user profile:', err.message);
            return { success: false, message: err.message };
        }
    },
    
    // Clear user session (logout)
    logout() {
        localStorage.removeItem('isUserLoggedIn');
        localStorage.removeItem('userLoginData');
        localStorage.removeItem('userProfilePicture');
        window.location.href = 'user-login.html';
    }
};

// Enhanced profile dropdown with Supabase data
const SupabaseProfileUI = {
    // Initialize the profile UI
    async init() {
        // Check if user is logged in
        if (!SupabaseUserAuth.isLoggedIn()) {
            console.log('⚠️ User not logged in, skipping profile UI init');
            return;
        }
        
        console.log('🔄 Initializing profile UI...');
        
        // Update UI with data from localStorage
        this.updateUIFromLocalStorage();
        
        // Try to fetch additional data from Supabase
        console.log('📋 Fetching user profile from Supabase...');
        const profile = await SupabaseUserAuth.fetchUserProfile();
        if (profile) {
            console.log('✅ Found Supabase profile, updating UI...');
            this.updateUIFromSupabase(profile);
        } else {
            console.log('⚠️ No Supabase profile found, using localStorage data only');
        }
        
        // Add user's reported issues count
        this.updateIssuesCount();
        
        console.log('✅ Profile UI initialization complete');
    },
    
    // Update UI from localStorage data
    updateUIFromLocalStorage() {
        try {
            const userData = SupabaseUserAuth.getCurrentUser();
            if (!userData) return;
            
            console.log('📋 LocalStorage user data:', userData);
            
            // Extract name from various possible field names
            const fullName = userData.fullName || userData.name || userData.full_name || userData.userName || 'User';
            const email = userData.email || userData.emailId || userData.email_id || userData.userEmail || userData.Email || userData.emailAddress || userData.mail || '';
            
            // Update profile name (first name only)
            const profileName = document.getElementById('profileName');
            if (profileName) {
                const firstName = fullName.split(' ')[0] || 'User';
                profileName.textContent = firstName;
            }
            
            // Update profile display name and email
            const profileDisplayName = document.getElementById('profileDisplayName');
            const profileEmail = document.getElementById('profileEmail');
            
            if (profileDisplayName) profileDisplayName.textContent = fullName;
            if (profileEmail) profileEmail.textContent = email;
            
            // Load profile picture if exists
            const profilePicture = localStorage.getItem('userProfilePicture');
            if (profilePicture) {
                this.updateAllAvatars(profilePicture);
            }
        } catch (error) {
            console.error('Error updating UI from localStorage:', error);
        }
    },
    
    // Update UI with Supabase data (overrides localStorage data)
    updateUIFromSupabase(profile) {
        try {
            console.log('📊 Supabase profile data:', profile);
            
            // Update name fields from Supabase if available
            if (profile.full_name || profile.name) {
                const fullName = profile.full_name || profile.name;
                const firstName = fullName.split(' ')[0] || 'User';
                
                const profileName = document.getElementById('profileName');
                const profileDisplayName = document.getElementById('profileDisplayName');
                
                if (profileName) profileName.textContent = firstName;
                if (profileDisplayName) profileDisplayName.textContent = fullName;
            }
            
            // Update email from Supabase if available
            if (profile.email) {
                const profileEmail = document.getElementById('profileEmail');
                if (profileEmail) profileEmail.textContent = profile.email;
            }
            
            // Update location/district information
            const profileLocation = document.getElementById('profileLocationText');
            if (profileLocation) {
                const location = profile.district || profile.location || profile.address || 'Location';
                profileLocation.textContent = location;
            }
            
            // Update localStorage with Supabase data to keep them in sync
            const currentUserData = SupabaseUserAuth.getCurrentUser() || {};
            const updatedUserData = {
                ...currentUserData,
                fullName: profile.full_name || profile.name || currentUserData.fullName,
                email: profile.email || currentUserData.email,
                district: profile.district || currentUserData.district,
                aadharNumber: profile.aadhar_number || currentUserData.aadharNumber
            };
            
            localStorage.setItem('userLoginData', JSON.stringify(updatedUserData));
            console.log('✅ Updated localStorage with Supabase profile data');
            
        } catch (error) {
            console.error('Error updating UI from Supabase:', error);
        }
    },
    
    // Update issues count in the profile
    async updateIssuesCount() {
        try {
            const issues = await SupabaseUserAuth.fetchUserIssues();
            const issuesCount = document.getElementById('userIssuesCount');
            
            if (issuesCount) {
                issuesCount.textContent = issues.length.toString();
            }
            
            // Also update votes count
            await this.updateVotesCount();
        } catch (error) {
            console.error('Error updating issues count:', error);
        }
    },
    
    // Update votes count in the profile
    async updateVotesCount() {
        try {
            const votes = await SupabaseUserAuth.fetchUserVotes();
            const votesCount = document.getElementById('userVotesCount');
            
            if (votesCount) {
                votesCount.textContent = votes.length.toString();
            }
        } catch (error) {
            console.error('Error updating votes count:', error);
        }
    },
    
    // Update all avatar elements with image
    updateAllAvatars(imageDataUrl) {
        const avatarIds = ['profileAvatar', 'profileAvatarLarge', 'profileAvatarPreview'];
        
        avatarIds.forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                element.innerHTML = `<img src="${imageDataUrl}" alt="Profile" style="width: 100%; height: 100%; object-fit: cover; border-radius: 50%;" />`;
            }
        });
    },
    
    // Toggle profile dropdown
    toggleDropdown() {
        const dropdown = document.getElementById('profileDropdown');
        if (dropdown) {
            dropdown.classList.toggle('open');
        }
    },
    
    // Handle logout
    logout() {
        if (confirm('Are you sure you want to logout?')) {
            SupabaseUserAuth.logout();
        }
    }
};

// Integration hooks for existing functions
function setupSupabaseHooks() {
    // Prevent multiple hook setups
    if (window._supabaseHooksSetup) {
        return; // Already setup
    }
    
    // Setting up Supabase hooks...
    
    // Hook into existing report submission
    const originalSubmitReport = window.submitReport;
    if (originalSubmitReport) {
        window.submitReport = function(event) {
            event.preventDefault();
            
            const form = document.getElementById('reportForm');
            const formData = new FormData(form);
            
            const reportData = {
                title: `${typeof capitalizeFirst === 'function' ? capitalizeFirst(document.getElementById('issueCategory').value) : document.getElementById('issueCategory').value} issue reported`,
                category: document.getElementById('issueCategory').value,
                description: document.getElementById('issueDescription').value,
                location: document.getElementById('locationAddress').value,
                priority: formData.get('priority'),
                images: typeof uploadedFiles !== 'undefined' ? uploadedFiles.map(f => f.name || f) : [],
                timestamp: new Date().toISOString()
            };
            
            // Call original function first (maintains frontend functionality)
            originalSubmitReport(event);
            
            // Background sync to Supabase (doesn't affect frontend)
            SupabaseSync.syncIssue(reportData).then(result => {
                if (result.success) {
                    console.log('📊 Issue synced to database');
                }
            });
        };
    }
    
    // Hook into community voting (if exists)
    const originalToggleVote = window.toggleCommunityVote;
    if (originalToggleVote) {
        // Prevent multiple hook setups
        if (window.toggleCommunityVote._supabaseHooked) {
            return; // Already hooked
        }
        
        window.toggleCommunityVote = async function() {
            if (!window.communityCurrentIssue) return;
            
            // Prevent duplicate submissions
            if (this._processing) {
                return; // Already processing
            }
            this._processing = true;
            
            try {
                const issue = window.communityCurrentIssue;
                const wasVoted = issue.userVoted;
                const action = wasVoted ? 'remove' : 'add';
                
                // Update local state first
                console.log(`📊 Before vote: Issue ${issue.id} userVoted=${issue.userVoted}, voteCount=${issue.voteCount}`);
                
                issue.userVoted = !wasVoted;
                if (issue.userVoted) {
                    issue.voteCount = (issue.voteCount || 0) + 1;
                    console.log(`⬆️ Vote added: Issue ${issue.id} now userVoted=${issue.userVoted}, voteCount=${issue.voteCount}`);
                    if (typeof showToast === 'function') {
                        showToast('Thank you for supporting this issue!', 'success');
                    }
                } else {
                    issue.voteCount = Math.max(0, (issue.voteCount || 0) - 1);
                    console.log(`⬇️ Vote removed: Issue ${issue.id} now userVoted=${issue.userVoted}, voteCount=${issue.voteCount}`);
                    if (typeof showToast === 'function') {
                        showToast('Vote removed', 'success');
                    }
                }
                
                // Update shared data
                if (window.sharedIssuesData) {
                    const idx = window.sharedIssuesData.findIndex(i => i.id === issue.id);
                    if (idx !== -1) {
                        console.log(`📋 Updating shared data at index ${idx} for issue ${issue.id}`);
                        window.sharedIssuesData[idx] = issue;
                        
                        // Verify the update worked
                        console.log(`✅ Shared data updated: Issue ${issue.id} userVoted=${window.sharedIssuesData[idx].userVoted}, voteCount=${window.sharedIssuesData[idx].voteCount}`);
                        
                        // Check if any other issues were accidentally affected
                        const otherVotedIssues = window.sharedIssuesData.filter(i => i.id !== issue.id && i.userVoted);
                        if (otherVotedIssues.length > 0) {
                            console.log(`⚠️ WARNING: Other issues also marked as voted:`, otherVotedIssues.map(i => `Issue ${i.id}`).join(', '));
                        }
                    } else {
                        console.log(`❌ Issue ${issue.id} not found in shared data for update`);
                    }
                } else {
                    console.log(`❌ No shared data available for update`);
                }
                
                // Update UI immediately
                if (typeof updateCommunityVoting === 'function') {
                    updateCommunityVoting(issue);
                }
                
                // Refresh filters if needed
                const sortFilter = document.getElementById('communitySortFilter');
                if (sortFilter && sortFilter.value === 'most_voted') {
                    if (typeof applyCommunityFilters === 'function') {
                        applyCommunityFilters();
                    }
                }
                
                // Background sync to Supabase
                const syncResult = await SupabaseSync.syncVote(issue.id, action);
                
                if (syncResult.success) {
                    console.log('✅ Vote synced to database');
                } else {
                    console.log('⚠️ Vote sync failed, but frontend still updated');
                }
                
            } catch (error) {
                console.log('❌ Error in toggleCommunityVote:', error);
                if (typeof showToast === 'function') {
                    showToast('Error updating vote', 'error');
                }
            }
            
            // Clear processing flag
            this._processing = false;
        };
        
        // Mark as hooked to prevent duplicate hooks
        window.toggleCommunityVote._supabaseHooked = true;
    }
    
    // Hook into community comments (if exists)
    const originalAddComment = window.addCommunityComment;
    if (originalAddComment) {
        // Prevent multiple hook setups
        if (window.addCommunityComment._supabaseHooked) {
            return; // Already hooked
        }
        
        window.addCommunityComment = async function() {
            if (!window.communityCurrentIssue) return;
            
            // Prevent duplicate submissions
            if (this._processing) {
                return; // Already processing
            }
            this._processing = true;
            
            const nameEl = document.getElementById('communityCommenterName');
            const textEl = document.getElementById('communityCommentText');
            const name = nameEl?.value.trim();
            const text = textEl?.value.trim();
            
            if (!name || !text) {
                this._processing = false;
                if (typeof showToast === 'function') {
                    showToast('Please enter your name and comment', 'error');
                }
                return;
            }
            
            const commentData = {
                user: name,
                commenter_name: name,
                comment: text,
                comment_text: text,
                date: new Date().toLocaleDateString('en-US'),
                comment_date: new Date().toLocaleDateString('en-US'),
                time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                comment_time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
            };
            
            // Sync to Supabase first
            const syncResult = await SupabaseSync.syncComment(window.communityCurrentIssue.id, commentData);
            
            if (syncResult.success) {
                console.log('✅ Comment synced to database');
                
                // Get existing local comments (preserve mock/local data)
                const existingComments = window.communityCurrentIssue.comments || [];
                
                // Reload comments from database to get the new one
                const commentsResult = await SupabaseSync.loadIssueComments(window.communityCurrentIssue.id);
                if (commentsResult.success) {
                    // Merge database comments with existing local comments
                    // Remove duplicates by comment text and user combination
                    const mergedComments = [...commentsResult.data];
                    
                    existingComments.forEach(localComment => {
                        const isDuplicate = commentsResult.data.some(dbComment => 
                            dbComment.comment_text === localComment.comment_text && 
                            dbComment.commenter_name === localComment.commenter_name
                        );
                        if (!isDuplicate) {
                            mergedComments.push(localComment);
                        }
                    });
                    
                    // Sort comments by date/time (newest first)
                    mergedComments.sort((a, b) => {
                        const aTime = new Date(a.created_at || `${a.date || a.comment_date} ${a.time || a.comment_time}`);
                        const bTime = new Date(b.created_at || `${b.date || b.comment_date} ${b.time || b.comment_time}`);
                        return bTime - aTime;
                    });
                    
                    window.communityCurrentIssue.comments = mergedComments;
                    console.log(`✅ Merged comments: ${commentsResult.data.length} from DB + ${existingComments.length} local = ${mergedComments.length} total`);
                    
                    if (typeof populateCommunityComments === 'function') {
                        populateCommunityComments(mergedComments);
                    }
                } else {
                    // If loading from DB fails, just call the original function
                    console.log('⚠️ Could not load comments from DB, using original function');
                    this._processing = false;
                    originalAddComment();
                    return;
                }
                
                // Clear the comment text but keep the name
                if (textEl) textEl.value = '';
                
                if (typeof showToast === 'function') {
                    showToast('Comment added successfully!', 'success');
                }
            } else {
                // Fall back to original function if sync fails
                console.log('⚠️ Comment sync failed, using local storage');
                this._processing = false;
                originalAddComment();
            }
            
            // Clear processing flag
            this._processing = false;
        };
        
        // Mark as hooked to prevent duplicate hooks
        window.addCommunityComment._supabaseHooked = true;
    }
    
    // Load initial data immediately when community section is accessed
    let communityDataLoaded = false;
    
    // Hook into showSection to ensure community loads properly
    const originalShowSection = window.showSection;
    if (originalShowSection) {
        window.showSection = async function(sectionId) {
            // Call original function first
            originalShowSection(sectionId);
            
            // For community section, trigger the new CommunityManager activation
            if (sectionId === 'community') {
                console.log('🔄 Community section selected, activating CommunityManager...');
                
                // Small delay to ensure DOM is ready
                setTimeout(async () => {
                    try {
                        if (window.CommunityManager && typeof window.CommunityManager.activate === 'function') {
                            await window.CommunityManager.activate();
                        } else {
                            console.log('⚠️ CommunityManager not available, falling back to legacy loading');
                            
                            // Fallback for legacy community loading
                            const result = await SupabaseSync.loadAllIssues();
                            if (result.success && result.data.length > 0) {
                                window.sharedIssuesData = result.data;
                                console.log(`✅ Loaded ${result.data.length} issues from Supabase (fallback)`);
                                
                                if (typeof applyCommunityFilters === 'function') {
                                    applyCommunityFilters();
                                }
                                if (typeof updateCommunityStats === 'function') {
                                    updateCommunityStats();
                                }
                            }
                        }
                    } catch (error) {
                        console.error('❌ Failed to activate community section:', error);
                    }
                }, 50);
            }
        };
    }
    
    // Set up periodic data refresh (less frequent and only after initial load)
    setInterval(async function() {
        if (document.getElementById('community') && 
            document.getElementById('community').classList.contains('active') &&
            communityDataLoaded) {
            console.log('🔄 Refreshing community data from Supabase...');
            const result = await SupabaseSync.loadAllIssues();
            if (result.success && result.data.length > 0) {
                // Update data smoothly without disrupting UI
                if (window.sharedIssuesData) {
                    // Check if there are any changes before updating UI
                    const hasChanges = result.data.some(dbIssue => {
                        const existing = window.sharedIssuesData.find(i => i.id === dbIssue.id);
                        return !existing || JSON.stringify(existing) !== JSON.stringify(dbIssue);
                    });
                    
                    if (hasChanges) {
                        // Update existing issues with fresh data from database
                        result.data.forEach(dbIssue => {
                            const existingIndex = window.sharedIssuesData.findIndex(i => i.id === dbIssue.id);
                            if (existingIndex >= 0) {
                                // Update existing issue
                                window.sharedIssuesData[existingIndex] = dbIssue;
                            } else {
                                // Add new issue
                                window.sharedIssuesData.push(dbIssue);
                            }
                        });
                        
                        // Refresh community display if active
                        if (typeof applyCommunityFilters === 'function') {
                            applyCommunityFilters();
                        }
                        
                        console.log('✅ Community data updated');
                    }
                }
            }
        }
    }, 60000); // Refresh every 60 seconds (less frequent)
    
    // Mark hooks as setup to prevent duplicates
    window._supabaseHooksSetup = true;
    
    // Supabase hooks integrated successfully
}

// Initialize when document is ready
document.addEventListener('DOMContentLoaded', function() {
    // Initialize Supabase
    SupabaseUserAuth.init();
    
    // If there's a profile dropdown, enhance it
    const profileDropdown = document.getElementById('profileDropdown');
    if (profileDropdown && SupabaseUserAuth.isLoggedIn()) {
        // Initialize the enhanced profile UI
        SupabaseProfileUI.init();
        
        // Override safe profile functions with enhanced versions
        window.safeToggleProfileDropdown = SupabaseProfileUI.toggleDropdown;
        window.safeHandleLogout = SupabaseProfileUI.logout;
    }
    
    console.log('🔄 Supabase Profile integration initialized');
});

// Set up hooks when everything is loaded
window.addEventListener('load', function() {
    // Longer delay to ensure all scripts are fully loaded and functions are available
    setTimeout(setupSupabaseHooks, 2000);
});

// Also set up hooks when DOM is fully ready (fallback)
document.addEventListener('DOMContentLoaded', function() {
    // Even longer delay for DOM ready
    setTimeout(function() {
        if (typeof setupSupabaseHooks === 'function') {
            setupSupabaseHooks();
        }
    }, 3000);
});

// Global functions for HTML onclick handlers
window.showUserDashboard = function() {
    // Show the community section which acts as user dashboard
    if (typeof showSection === 'function') {
        showSection('community');
    }
    
    // Close the dropdown
    const dropdown = document.getElementById('profileDropdown');
    if (dropdown) {
        dropdown.classList.remove('open');
    }
};

// Function to refresh profile data
window.refreshUserProfile = async function() {
    if (SupabaseUserAuth.isLoggedIn()) {
        await SupabaseProfileUI.init();
        console.log('🔄 User profile refreshed');
    }
};

// Function to get user statistics (can be called from other scripts)
window.getUserStats = async function() {
    if (!SupabaseUserAuth.isLoggedIn()) return null;
    
    try {
        const issues = await SupabaseUserAuth.fetchUserIssues();
        const votes = await SupabaseUserAuth.fetchUserVotes();
        const profile = await SupabaseUserAuth.fetchUserProfile();
        
        return {
            issuesCount: issues.length,
            votesCount: votes.length,
            profile: profile,
            issues: issues,
            votes: votes
        };
    } catch (error) {
        console.error('Error getting user stats:', error);
        return null;
    }
};

// Issue syncing functions (moved from index.html)
const SupabaseSync = {
    // Sync issue to Supabase database
    async syncIssue(issueData) {
        if (!supabase) {
            SupabaseUserAuth.init();
            if (!supabase) return { success: false, error: 'Supabase not available' };
        }
        
        try {
            // Get user data from both localStorage and Supabase
            const userData = SupabaseUserAuth.getCurrentUser();
            const supabaseProfile = await SupabaseUserAuth.fetchUserProfile();
            
            // Merge data with preference to Supabase profile
            const reporter = supabaseProfile?.full_name || userData?.fullName || userData?.name || userData?.userName || 'Anonymous';
            const reporterEmail = supabaseProfile?.email || supabaseProfile?.email_address || supabaseProfile?.user_email || supabaseProfile?.contact_email || userData?.email || userData?.emailId || userData?.email_id || userData?.userEmail || userData?.Email || userData?.emailAddress || userData?.mail || '';
            const aadharNumber = supabaseProfile?.aadhar_number || userData?.aadharNumber || userData?.aadhar || userData?.aadhaar || userData?.aadharNo || '';
            const district = supabaseProfile?.district || userData?.district || userData?.location || userData?.city || userData?.area || 'unknown';
            
            console.log('📊 User data for issue sync:', {
                reporter,
                reporterEmail,
                aadharNumber,
                district,
                phone: SupabaseUserAuth.getPhoneNumber()
            });
            
            const { data, error } = await supabase
                .from('issues')
                .insert([{
                    title: issueData.title,
                    category: issueData.category,
                    description: issueData.description,
                    location: issueData.location,
                    priority: issueData.priority,
                    status: 'pending',
                    phone_number: SupabaseUserAuth.getPhoneNumber(),
                    reporter: reporter,
                    reporterEmail: reporterEmail,
                    aadhar_number: aadharNumber,
                    district: district,
                    image_url: issueData.images && issueData.images.length > 0 ? issueData.images[0] : null,
                    issue: issueData.description, // Assuming 'issue' is a summary field
                    voteCount: 0,
                    userVoted: false
                }])
                .select();
                
            if (error) {
                console.log('⚠️ Issue sync failed:', error.message);
                return { success: false, error: error.message };
            }
            
            console.log('✅ Issue synced to Supabase:', data);
            
            // Refresh user profile stats
            if (typeof window.refreshUserProfile === 'function') {
                setTimeout(() => window.refreshUserProfile(), 1000);
            }
            
            return { success: true, data: data[0] };
        } catch (err) {
            console.log('⚠️ Issue sync error:', err.message);
            return { success: false, error: err.message };
        }
    },
    
    // Sync vote to Supabase (update voteCount in issues table)
    async syncVote(issueId, action) {
        if (!supabase) {
            SupabaseUserAuth.init();
            if (!supabase) return { success: false, error: 'Supabase not available' };
        }
        
        // Prevent multiple simultaneous vote syncs for the same issue
        const lockKey = `vote_sync_${issueId}`;
        if (this[lockKey]) {
            return { success: false, error: 'Vote sync already in progress' };
        }
        this[lockKey] = true;
        
        try {
            const userPhone = SupabaseUserAuth.getPhoneNumber();
            if (!userPhone) {
                return { success: false, error: 'User not logged in' };
            }
            
            if (action !== 'add' && action !== 'remove') {
                return { success: false, error: 'Invalid action' };
            }
            
            // Use manual read-then-write approach (reliable and simple)
            let result;
            
            if (action === 'add') {
                // Manual increment
                const { data: currentIssue, error: fetchError } = await supabase
                    .from('issues')
                    .select('voteCount')
                    .eq('id', issueId)
                    .single();
                    
                if (fetchError) {
                    return { success: false, error: fetchError.message };
                }
                
                const newVoteCount = (currentIssue.voteCount || 0) + 1;
                const { error: updateError } = await supabase
                    .from('issues')
                    .update({ voteCount: newVoteCount })
                    .eq('id', issueId);
                    
                if (updateError) {
                    return { success: false, error: updateError.message };
                }
                
                result = { success: true, newVoteCount };
            } else {
                // For remove, always use manual approach to prevent going below 0
                const { data: currentIssue, error: fetchError } = await supabase
                    .from('issues')
                    .select('voteCount')
                    .eq('id', issueId)
                    .single();
                    
                if (fetchError) {
                    return { success: false, error: fetchError.message };
                }
                
                const newVoteCount = Math.max(0, (currentIssue.voteCount || 0) - 1);
                const { error: updateError } = await supabase
                    .from('issues')
                    .update({ voteCount: newVoteCount })
                    .eq('id', issueId);
                    
                if (updateError) {
                    return { success: false, error: updateError.message };
                }
                
                result = { success: true, newVoteCount };
            }
            
            // Refresh user profile stats
            if (typeof window.refreshUserProfile === 'function') {
                setTimeout(() => window.refreshUserProfile(), 500);
            }
            
            return result;
            
        } catch (err) {
            console.log('⚠️ Vote sync error:', err.message);
            return { success: false, error: err.message };
        } finally {
            // Always release the lock
            this[lockKey] = false;
        }
    },
    
    // Sync comment to Supabase (if comments table exists)
    async syncComment(issueId, commentData) {
        if (!supabase) {
            SupabaseUserAuth.init();
            if (!supabase) return { success: false, error: 'Supabase not available' };
        }
        
        try {
            // Try to sync comment - this will fail gracefully if table doesn't exist
            const { data, error } = await supabase
                .from('issue_comments')
                .insert([{
                    issue_id: issueId,
                    commenter_name: commentData.user,
                    comment_text: commentData.comment,
                    commenter_phone: SupabaseUserAuth.getPhoneNumber(),
                    created_at: new Date().toISOString()
                }])
                .select();
                
            if (error) {
                console.log('⚠️ Comment sync failed (table may not exist):', error.message);
                return { success: false, error: error.message };
            }
            
            console.log('✅ Comment synced to Supabase:', data);
            return { success: true, data: data[0] };
        } catch (err) {
            console.log('⚠️ Comment sync error (table may not exist):', err.message);
            return { success: false, error: err.message };
        }
    },
    
    // Load comments for a specific issue
    async loadIssueComments(issueId) {
        if (!supabase) {
            SupabaseUserAuth.init();
            if (!supabase) return { success: false, error: 'Supabase not available' };
        }
        
        try {
            const { data: comments, error } = await supabase
                .from('issue_comments')
                .select('*')
                .eq('issue_id', issueId)
                .order('created_at', { ascending: false });
                
            if (error) {
                console.log('⚠️ Comments load failed:', error.message);
                return { success: false, error: error.message };
            }
            
            // Transform data to match frontend format
            const transformedComments = comments.map(comment => ({
                id: comment.id,
                user: comment.commenter_name,
                commenter_name: comment.commenter_name,
                comment: comment.comment_text,
                comment_text: comment.comment_text,
                date: comment.created_at.split('T')[0],
                comment_date: comment.created_at.split('T')[0],
                time: new Date(comment.created_at).toLocaleTimeString('en-US', { 
                    hour: '2-digit', 
                    minute: '2-digit' 
                }),
                comment_time: new Date(comment.created_at).toLocaleTimeString('en-US', { 
                    hour: '2-digit', 
                    minute: '2-digit' 
                }),
                created_at: comment.created_at
            }));
            
            console.log(`✅ Loaded ${transformedComments.length} comments for issue ${issueId}`);
            return { success: true, data: transformedComments };
        } catch (err) {
            console.log('⚠️ Comments load error:', err.message);
            return { success: false, error: err.message };
        }
    },
    
    // Load and merge comments for a specific issue (preserves local comments)
    async loadAndMergeIssueComments(issueId, existingComments = []) {
        const commentsResult = await this.loadIssueComments(issueId);
        if (!commentsResult.success) {
            return { success: false, data: existingComments };
        }
        
        // Merge database comments with existing local comments
        // Remove duplicates by comment text and user combination
        const mergedComments = [...commentsResult.data];
        
        existingComments.forEach(localComment => {
            const isDuplicate = commentsResult.data.some(dbComment => 
                dbComment.comment_text === localComment.comment_text && 
                dbComment.commenter_name === localComment.commenter_name
            );
            if (!isDuplicate) {
                mergedComments.push(localComment);
            }
        });
        
        // Sort comments by date/time (newest first)
        mergedComments.sort((a, b) => {
            const aTime = new Date(a.created_at || `${a.date || a.comment_date} ${a.time || a.comment_time}`);
            const bTime = new Date(b.created_at || `${b.date || b.comment_date} ${b.time || b.comment_time}`);
            return bTime - aTime;
        });
        
        console.log(`✅ Merged comments for issue ${issueId}: ${commentsResult.data.length} from DB + ${existingComments.length} local = ${mergedComments.length} total`);
        return { success: true, data: mergedComments };
    },
    
    // Load all issues from Supabase
    async loadAllIssues() {
        if (!supabase) {
            SupabaseUserAuth.init();
            if (!supabase) return { success: false, error: 'Supabase not available' };
        }
        
        try {
            // Load all issues first
            const { data: issues, error: issuesError } = await supabase
                .from('issues')
                .select('*')
                .order('created_at', { ascending: false});
                
            if (issuesError) {
                console.log('⚠️ Issues load failed:', issuesError.message);
                return { success: false, error: issuesError.message };
            }
            
            // Load comment counts for all issues
            const { data: commentCounts, error: commentError } = await supabase
                .from('issue_comments')
                .select('issue_id')
                .then(({ data, error }) => {
                    if (error) return { data: [], error };
                    // Count comments per issue
                    const counts = {};
                    data.forEach(comment => {
                        counts[comment.issue_id] = (counts[comment.issue_id] || 0) + 1;
                    });
                    return { data: counts, error: null };
                });
            
            // Transform data to match frontend format  
            const transformedIssues = issues.map(issue => {
                const commentCount = commentCounts[issue.id] || 0;
                return {
                id: issue.id,
                title: issue.title,
                category: issue.category,
                status: issue.status,
                priority: issue.priority,
                location: issue.location,
                district: issue.district || 'unknown',
                date: issue.created_at.split('T')[0],
                description: issue.description,
                reporter: issue.reporter || 'Anonymous',
                reporterEmail: issue.reporterEmail || '',
                phone: issue.phone_number || '',
                assignedTo: issue.assignedTo,
                images: issue.image_url ? [issue.image_url] : [],
                // Include both old and new vote fields for compatibility
                voteCount: issue.voteCount || 0,
                upvotes: issue.upvotes || 0,
                downvotes: issue.downvotes || 0,
                userVoted: issue.userVoted || false,
                // Include comment count from database
                comments: new Array(commentCount).fill(null) // Create array with correct length for count
                };
            });
            
            console.log('✅ Issues loaded from Supabase:', transformedIssues.length);
            return { success: true, data: transformedIssues };
        } catch (err) {
            console.log('⚠️ Issues load error:', err.message);
            return { success: false, error: err.message };
        }
    }
};

// Make Supabase functions globally available (after they're defined)
window.SupabaseSync = SupabaseSync;
window.SupabaseUserAuth = SupabaseUserAuth;
window.SupabaseProfileUI = SupabaseProfileUI;
