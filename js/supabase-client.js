/**
 * SINGLE SHARED SUPABASE CLIENT
 * Prevents multiple GoTrueClient instances warning
 * Used by all other JavaScript files
 */

// Supabase Configuration
const SUPABASE_URL = 'https://zmtmuwxxsvozpsrxhnfy.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InptdG11d3h4c3ZvenBzcnhobmZ5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY1NDEwMTUsImV4cCI6MjA3MjExNzAxNX0.bR7mFyJyvbYEXfOn09MhWX_MJ2qYpPMYWRYiXx7_OIg';

// Global single Supabase client instance
let globalSupabaseClient = null;

// Initialize and get shared Supabase client
function getSharedSupabaseClient() {
    // Return existing instance if already created
    if (globalSupabaseClient) {
        return globalSupabaseClient;
    }
    
    // Create new instance only if Supabase is available
    if (typeof window.supabase !== 'undefined') {
        try {
            globalSupabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
            console.log('✅ Single shared Supabase client initialized');
            return globalSupabaseClient;
        } catch (error) {
            console.error('❌ Error creating Supabase client:', error);
            return null;
        }
    }
    
    console.log('⚠️ Supabase library not available');
    return null;
}

// Make globally accessible
window.getSharedSupabaseClient = getSharedSupabaseClient;

// Initialize immediately if Supabase is already loaded
if (typeof window.supabase !== 'undefined') {
    getSharedSupabaseClient();
}

console.log('📦 Shared Supabase client module loaded');