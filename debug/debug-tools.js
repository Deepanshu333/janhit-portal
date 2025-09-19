/**
 * Debugging Tools for Civic Reporter
 * Contains functions for debugging user data, Supabase integration, and system issues
 */

// Debug function to inspect user data (can be called from console)
window.debugUserData = async function() {
    console.log('\n🔍 === USER DATA DEBUG ===');
    
    // Check login status
    const isLoggedIn = SupabaseUserAuth.isLoggedIn();
    console.log('Is Logged In:', isLoggedIn);
    
    if (!isLoggedIn) {
        console.log('⚠️ User not logged in');
        return;
    }
    
    // Check localStorage data
    const localData = SupabaseUserAuth.getCurrentUser();
    console.log('\n📋 LocalStorage Data:', localData);
    
    // Show all available fields in localStorage data
    if (localData) {
        console.log('\n🔍 All LocalStorage Fields:');
        Object.keys(localData).forEach(key => {
            console.log(`  ${key}:`, localData[key]);
        });
        
        // Check specifically for email-related fields
        console.log('\n📧 Email Field Analysis:');
        const emailFields = ['email', 'emailId', 'email_id', 'userEmail', 'Email', 'emailAddress', 'mail'];
        emailFields.forEach(field => {
            if (localData[field]) {
                console.log(`  ✅ Found ${field}:`, localData[field]);
            } else {
                console.log(`  ❌ Missing ${field}`);
            }
        });
    }
    
    // Check phone number
    const phone = SupabaseUserAuth.getPhoneNumber();
    console.log('\n📞 Phone Number:', phone);
    
    // Check Supabase profile
    console.log('\n📊 Fetching Supabase profile...');
    const supabaseProfile = await SupabaseUserAuth.fetchUserProfile();
    console.log('Supabase Profile:', supabaseProfile);
    
    // Show all available fields in Supabase profile
    if (supabaseProfile) {
        console.log('\n🔍 All Supabase Profile Fields:');
        Object.keys(supabaseProfile).forEach(key => {
            console.log(`  ${key}:`, supabaseProfile[key]);
        });
        
        // Check specifically for email-related fields in Supabase
        console.log('\n📧 Supabase Email Field Analysis:');
        const emailFields = ['email', 'email_address', 'user_email', 'contact_email'];
        emailFields.forEach(field => {
            if (supabaseProfile[field]) {
                console.log(`  ✅ Found ${field}:`, supabaseProfile[field]);
            } else {
                console.log(`  ❌ Missing ${field}`);
            }
        });
    }
    
    // Check current UI elements
    console.log('\n🖥️ Current UI Elements:');
    const profileName = document.getElementById('profileName')?.textContent;
    const profileDisplayName = document.getElementById('profileDisplayName')?.textContent;
    const profileEmail = document.getElementById('profileEmail')?.textContent;
    const profileLocationText = document.getElementById('profileLocationText')?.textContent;
    
    console.log('Profile Name:', profileName);
    console.log('Profile Display Name:', profileDisplayName);
    console.log('Profile Email:', profileEmail);
    console.log('Profile Location:', profileLocationText);
    
    console.log('\n=== DEBUG COMPLETE ===\n');
    
    return {
        isLoggedIn,
        localData,
        phone,
        supabaseProfile,
        uiElements: {
            profileName,
            profileDisplayName,
            profileEmail,
            profileLocationText
        }
    };
};

// Immediate email debug function
window.debugEmailIssue = function() {
    console.log('\n📧 === EMAIL DEBUG ===');
    
    const userData = SupabaseUserAuth.getCurrentUser();
    console.log('Raw userData:', userData);
    
    if (userData) {
        console.log('\nChecking all possible email fields:');
        const allFields = Object.keys(userData);
        console.log('All available fields:', allFields);
        
        // Check each field that might contain email
        allFields.forEach(field => {
            const value = userData[field];
            if (typeof value === 'string' && value.includes('@')) {
                console.log(`✅ POTENTIAL EMAIL FIELD - ${field}:`, value);
            }
        });
        
        // Test our current mapping
        const testEmail = userData.email || userData.emailId || userData.email_id || userData.userEmail || userData.Email || userData.emailAddress || userData.mail;
        console.log('\nOur current email detection result:', testEmail || 'NOT FOUND');
    } else {
        console.log('⚠️ No user data found in localStorage');
    }
    
    console.log('=== EMAIL DEBUG COMPLETE ===\n');
};

// Debug Supabase connection and functionality
window.debugSupabase = async function() {
    console.log('\n🔧 === SUPABASE DEBUG ===');
    
    // Check if Supabase is initialized
    console.log('Supabase Client:', typeof supabase !== 'undefined' ? '✅ Available' : '❌ Not Available');
    
    if (typeof supabase === 'undefined') {
        console.log('Attempting to initialize Supabase...');
        const initResult = SupabaseUserAuth.init();
        console.log('Init Result:', initResult ? '✅ Success' : '❌ Failed');
    }
    
    // Test database connectivity
    console.log('\n📡 Testing Database Connectivity...');
    try {
        const { data, error } = await supabase.from('registrations').select('count').limit(1);
        if (error) {
            console.log('❌ Database Error:', error.message);
        } else {
            console.log('✅ Database Connection: OK');
        }
    } catch (err) {
        console.log('❌ Database Connection Failed:', err.message);
    }
    
    // Test user profile fetch
    if (SupabaseUserAuth.isLoggedIn()) {
        console.log('\n👤 Testing User Profile Fetch...');
        try {
            const profile = await SupabaseUserAuth.fetchUserProfile();
            console.log('Profile Fetch Result:', profile ? '✅ Success' : '⚠️ No Profile Found');
        } catch (err) {
            console.log('❌ Profile Fetch Error:', err.message);
        }
        
        // Test user issues fetch
        console.log('\n📋 Testing User Issues Fetch...');
        try {
            const issues = await SupabaseUserAuth.fetchUserIssues();
            console.log(`User Issues: ${issues.length} found`);
        } catch (err) {
            console.log('❌ Issues Fetch Error:', err.message);
        }
    }
    
    console.log('\n=== SUPABASE DEBUG COMPLETE ===\n');
};

// Debug localStorage data
window.debugLocalStorage = function() {
    console.log('\n💾 === LOCALSTORAGE DEBUG ===');
    
    // Check all civic reporter related localStorage items
    const keys = [
        'isUserLoggedIn',
        'userLoginData', 
        'userProfilePicture',
        'sharedIssuesData',
        'currentLanguage'
    ];
    
    keys.forEach(key => {
        const value = localStorage.getItem(key);
        console.log(`${key}:`, value ? `✅ ${value.length} chars` : '❌ Not Found');
        if (value && key === 'userLoginData') {
            try {
                const parsed = JSON.parse(value);
                console.log('  Parsed Data:', parsed);
            } catch (e) {
                console.log('  ❌ Parse Error:', e.message);
            }
        }
    });
    
    console.log('\n=== LOCALSTORAGE DEBUG COMPLETE ===\n');
};

// Debug issue sync functionality
window.debugIssueSync = async function(mockIssueData = null) {
    console.log('\n📊 === ISSUE SYNC DEBUG ===');
    
    if (!SupabaseUserAuth.isLoggedIn()) {
        console.log('❌ User not logged in - cannot test issue sync');
        return;
    }
    
    // Use mock data if not provided
    const testIssue = mockIssueData || {
        title: 'Test Issue',
        category: 'pothole',
        description: 'This is a test issue for debugging',
        location: 'Test Location',
        priority: 'medium',
        images: [],
        timestamp: new Date().toISOString()
    };
    
    console.log('Test Issue Data:', testIssue);
    
    try {
        console.log('\n🔄 Attempting to sync issue...');
        const result = await SupabaseSync.syncIssue(testIssue);
        
        if (result.success) {
            console.log('✅ Issue Sync Success:', result.data);
        } else {
            console.log('❌ Issue Sync Failed:', result.error);
        }
    } catch (err) {
        console.log('❌ Issue Sync Exception:', err.message);
    }
    
    console.log('\n=== ISSUE SYNC DEBUG COMPLETE ===\n');
};

// Run all debug tests
window.debugAll = async function() {
    console.log('\n🚀 === RUNNING ALL DEBUG TESTS ===\n');
    
    // Run all debug functions in sequence
    debugLocalStorage();
    await debugSupabase();
    await debugUserData();
    debugEmailIssue();
    
    console.log('🏁 === ALL DEBUG TESTS COMPLETE ===\n');
};

// Helper function to clear all debugging console logs
window.clearDebugLog = function() {
    console.clear();
    console.log('🧹 Debug log cleared. Available debug functions:');
    console.log('  - debugUserData() - Check user data and profile');
    console.log('  - debugEmailIssue() - Debug email field issues');
    console.log('  - debugSupabase() - Test Supabase connectivity');
    console.log('  - debugLocalStorage() - Check localStorage data');
    console.log('  - debugIssueSync() - Test issue syncing');
    console.log('  - debugAll() - Run all debug tests');
    console.log('  - clearDebugLog() - Clear console and show this help');
};

console.log('🔧 Debug tools loaded. Type clearDebugLog() to see available functions.');