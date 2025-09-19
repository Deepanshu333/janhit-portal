/**
 * CIVIC REPORTER - New Community Tab Implementation
 * Clean, bug-free implementation with upvote/downvote functionality
 * Replaces the old buggy community system
 */

// ===================================
// COMMUNITY STATE MANAGEMENT
// ===================================

class CommunityManager {
    constructor() {
        this.filteredIssues = [];
        this.issuesData = []; // Store all issues from Supabase
        this.currentPage = 1;
        this.itemsPerPage = 9; // Show 9 cards per page (3x3 grid)
        this.currentIssue = null;
        this.isInitialized = false;
    }

    // Initialize the community section
    async init() {
        if (this.isInitialized) return;
        
        console.log('🔄 Initializing new community tab...');
        
        // Check if community section exists
        if (!document.getElementById('community')) {
            console.log('❌ Community section not found');
            return;
        }

        // Show loading state immediately
        this.showLoadingState();
        
        this.setupEventListeners();
        
        try {
            await this.loadIssues(); // Wait for issues to load
            this.updateStats();
        } catch (error) {
            console.error('❌ Error during initialization:', error);
            this.showEmptyState();
        }
        
        this.isInitialized = true;
        console.log('✅ Community tab initialized successfully');
    }
    
    // Activate the community section when it becomes visible
    async activate() {
        console.log('🔄 Activating community tab...');
        
        // Check if community section exists
        const communitySection = document.getElementById('community');
        if (!communitySection) {
            console.log('❌ Community section not found');
            return;
        }
        
        // If not initialized, initialize first
        if (!this.isInitialized) {
            await this.init();
            return;
        }
        
        // If already initialized but no data or empty display, reload
        if (!this.issuesData || this.issuesData.length === 0 || 
            document.getElementById('communityIssuesGrid')?.children.length === 0) {
            console.log('🔄 Community data missing or empty, reloading...');
            
            try {
                this.showLoadingState();
                await this.loadIssues();
                this.updateStats();
            } catch (error) {
                console.error('❌ Error during community activation:', error);
                this.showEmptyState();
            }
        } else {
            // Data exists, just refresh the display
            console.log('✅ Community data exists, refreshing display');
            this.applyFilters();
            this.updateStats();
        }
    }

    // Set up all event listeners
    setupEventListeners() {
        const searchInput = document.getElementById('communitySearchInput');
        const statusFilter = document.getElementById('communityStatusFilter');
        const categoryFilter = document.getElementById('communityCategoryFilter');
        const districtFilter = document.getElementById('communityDistrictFilter');
        const sortFilter = document.getElementById('communitySortFilter');

        if (searchInput) searchInput.addEventListener('input', this.debounce(() => this.applyFilters(), 300));
        if (statusFilter) statusFilter.addEventListener('change', () => this.applyFilters());
        if (categoryFilter) categoryFilter.addEventListener('change', () => this.applyFilters());
        if (districtFilter) districtFilter.addEventListener('change', () => this.applyFilters());
        if (sortFilter) sortFilter.addEventListener('change', () => this.applyFilters());

        // Fix comment button event handler
        this.setupCommentButton();

        // Modal event listeners
        document.addEventListener('click', (e) => this.handleModalClick(e));
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));
    }
    
    // Setup comment button with proper event handler
    setupCommentButton() {
        const button = document.querySelector('button[onclick="addCommunityComment()"]');
        if (button) {
            // Remove the onclick attribute and add proper event listener
            button.removeAttribute('onclick');
            button.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('🔄 Comment button clicked...');
                this.addComment();
            });
            console.log('✅ Comment button event handler attached');
        }
    }

    // Debounce utility function
    debounce(func, wait) {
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

    // Load issues from Supabase using shared client
    async loadIssues() {
        console.log('🔄 Loading issues from Supabase for community tab...');
        
        this.showLoadingState();
        
        // Initialize empty arrays to prevent errors
        this.issuesData = [];
        this.filteredIssues = [];
        
        try {
            // Use shared Supabase client
            const supabase = window.getSharedSupabaseClient ? window.getSharedSupabaseClient() : null;
            
            if (supabase) {
                console.log('🔄 Fetching issues from database...');
                
                const { data, error } = await supabase
                    .from('issues')
                    .select('*')
                    .order('created_at', { ascending: false });
                
                if (error) {
                    console.error('❌ Supabase query error:', error);
                    throw new Error(error.message);
                }
                
                if (data && data.length > 0) {
                    console.log(`✅ Loaded ${data.length} issues from Supabase for community`);
                    
                    // Transform data to include upvote/downvote counts from database
                    this.issuesData = data.map(issue => ({
                        ...issue,
                        upvotes: parseInt(issue.upvotes) || 0,
                        downvotes: parseInt(issue.downvotes) || 0,
                        userVote: issue.userVote || null, // 'up', 'down', or null
                        // Ensure date field exists
                        date: issue.created_at || issue.date || new Date().toISOString(),
                        // Initialize comments array and count
                        comments: issue.comments || [],
                        commentCount: this.getCommentCount(issue)
                    }));
                    
                    this.filteredIssues = [...this.issuesData];
                    
                    // Update global shared data too
                    window.sharedIssuesData = this.issuesData;
                    
                    // Load comment counts for all issues
                    await this.loadCommentCounts();
                    
                    // Debug data integrity after loading
                    this.debugDataIntegrity();
                    
                    await this.loadUserVotes(); // Load user's voting history
                    this.applyFilters();
                } else {
                    console.log('⚠️ No issues found in Supabase');
                    this.issuesData = [];
                    this.filteredIssues = [];
                    this.applyFilters(); // Still call applyFilters to show empty state
                }
            } else {
                console.log('⚠️ Shared Supabase client not available, using fallback');
                // Fallback to shared data if available
                if (window.sharedIssuesData && window.sharedIssuesData.length > 0) {
                    console.log(`🔄 Using existing shared data: ${window.sharedIssuesData.length} issues`);
                    this.issuesData = window.sharedIssuesData.map(issue => ({
                        ...issue,
                        upvotes: issue.upvotes || 0,
                        downvotes: issue.downvotes || 0,
                        userVote: issue.userVote || null
                    }));
                    this.filteredIssues = [...this.issuesData];
                    this.applyFilters();
                } else {
                    console.log('⚠️ No data available from any source');
                    this.issuesData = [];
                    this.filteredIssues = [];
                    this.applyFilters(); // Still call applyFilters to show empty state
                }
            }
        } catch (error) {
            console.error('❌ Error loading issues:', error);
            
            // Try fallback to shared data on error
            if (window.sharedIssuesData && window.sharedIssuesData.length > 0) {
                console.log('🔄 Error occurred, falling back to shared data');
                this.issuesData = window.sharedIssuesData.map(issue => ({
                    ...issue,
                    upvotes: issue.upvotes || 0,
                    downvotes: issue.downvotes || 0,
                    userVote: issue.userVote || null
                }));
                this.filteredIssues = [...this.issuesData];
                this.applyFilters();
            } else {
                this.issuesData = [];
                this.filteredIssues = [];
                this.applyFilters(); // Still call applyFilters to show empty state
            }
        }
    }

    // Apply filters and sorting
    applyFilters() {
        if (!this.issuesData) return;

        const query = (document.getElementById('communitySearchInput')?.value || '').toLowerCase();
        const status = document.getElementById('communityStatusFilter')?.value || '';
        const category = document.getElementById('communityCategoryFilter')?.value || '';
        const district = document.getElementById('communityDistrictFilter')?.value || '';
        const sort = document.getElementById('communitySortFilter')?.value || 'newest';

        let issues = [...this.issuesData];

        // Apply filters
        if (query) {
            issues = issues.filter(issue =>
                issue.title.toLowerCase().includes(query) ||
                issue.description.toLowerCase().includes(query) ||
                issue.location.toLowerCase().includes(query) ||
                issue.reporter.toLowerCase().includes(query)
            );
        }

        if (status) issues = issues.filter(issue => issue.status === status);
        if (category) issues = issues.filter(issue => issue.category === category);
        if (district) issues = issues.filter(issue => issue.district === district);

        // Apply sorting
        switch (sort) {
            case 'newest':
                issues.sort((a, b) => new Date(b.date) - new Date(a.date));
                break;
            case 'oldest':
                issues.sort((a, b) => new Date(a.date) - new Date(b.date));
                break;
            case 'most_voted':
                issues.sort((a, b) => this.getTotalVotes(b) - this.getTotalVotes(a));
                break;
            case 'priority':
                const priorityOrder = { emergency: 4, high: 3, medium: 2, low: 1 };
                issues.sort((a, b) => (priorityOrder[b.priority] || 0) - (priorityOrder[a.priority] || 0));
                break;
        }

        this.filteredIssues = issues;
        this.currentPage = 1;
        this.renderIssues();
        this.updatePagination();
    }

    // Get total votes (upvotes - downvotes)
    getTotalVotes(issue) {
        const upvotes = issue.upvotes || 0;
        const downvotes = issue.downvotes || 0;
        return upvotes - downvotes;
    }

    // Render issues grid
    renderIssues() {
        const container = document.getElementById('communityIssuesGrid');
        const loading = document.getElementById('communityLoadingState');
        const empty = document.getElementById('communityEmptyState');

        if (!container) {
            console.log('⚠️ Cannot render issues: communityIssuesGrid not found');
            return;
        }

        if (loading) loading.style.display = 'none';

        const start = (this.currentPage - 1) * this.itemsPerPage;
        const end = start + this.itemsPerPage;
        const pageIssues = this.filteredIssues.slice(start, end);
        
        console.log(`🔄 Rendering ${pageIssues.length} issues (page ${this.currentPage})`);

        if (pageIssues.length === 0) {
            container.style.display = 'none';
            if (empty) {
                empty.style.display = 'block';
                console.log('📋 Showing empty state');
            }
            return;
        }

        container.style.display = 'grid';
        if (empty) empty.style.display = 'none';

        container.innerHTML = pageIssues.map(issue => this.createIssueCard(issue)).join('');

        // Add click listeners to cards
        pageIssues.forEach(issue => {
            const card = container.querySelector(`[data-issue-id="${issue.id}"]`);
            if (card) {
                card.addEventListener('click', () => this.openIssueModal(issue.id));
            }
        });
        
        console.log(`✅ Successfully rendered ${pageIssues.length} issue cards`);
    }

    // Create issue card HTML
    createIssueCard(issue) {
        const totalVotes = this.getTotalVotes(issue);
        const voteClass = totalVotes > 0 ? 'positive' : totalVotes < 0 ? 'negative' : 'neutral';
        const upvotes = issue.upvotes || 0;
        const downvotes = issue.downvotes || 0;
        const commentCount = this.getCommentCount(issue);
        
        return `
            <div class="issue-card" data-issue-id="${issue.id}">
                <div class="issue-header">
                    <span class="issue-id">#${issue.id}</span>
                    <span class="issue-status status-${issue.status.replace('_', '-')}">${this.formatStatus(issue.status)}</span>
                </div>
                <h3 class="issue-title">${issue.title}</h3>
                <p class="issue-description">${this.truncateText(issue.description, 100)}</p>
                
                <div class="issue-meta">
                    <div class="issue-location">
                        <i class="fas fa-map-marker-alt"></i>
                        ${issue.location}
                    </div>
                    <div class="issue-date">
                        <i class="fas fa-calendar-alt"></i>
                        ${this.formatDate(issue.date)}
                    </div>
                </div>
                
                <div class="issue-tags">
                    <div class="issue-category-tag category-${issue.category}">
                        <i class="fas ${this.getCategoryIcon(issue.category)}"></i>
                        ${this.formatCategory(issue.category)}
                    </div>
                    <div class="issue-priority-tag priority-${issue.priority}">
                        <i class="fas ${this.getPriorityIcon(issue.priority)}"></i>
                        ${this.formatPriority(issue.priority)}
                    </div>
                </div>
                
                <div class="issue-footer">
                    <div class="issue-stats">
                        <div class="vote-display ${voteClass}" title="Net votes: ${totalVotes} (${upvotes} up, ${downvotes} down)">
                            <i class="fas fa-thumbs-up"></i>
                            ${totalVotes}
                        </div>
                        <div class="comment-count" title="${commentCount} comments">
                            <i class="fas fa-comment"></i>
                            ${commentCount}
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    // Open issue modal
    async openIssueModal(issueId) {
        const issue = this.issuesData.find(i => i.id === issueId);
        if (!issue) {
            console.log('❌ Issue not found:', issueId);
            return;
        }

        this.currentIssue = { ...issue }; // Create a copy to avoid direct mutation
        await this.loadIssueComments(issueId); // Load comments from Supabase
        this.populateModal(this.currentIssue);
        this.showModal();
    }

    // Populate modal with issue data
    populateModal(issue) {
        // Basic info
        this.setText('communityModalTitle', issue.title);
        this.setText('communityModalIssueId', `#${issue.id}`);
        this.setText('communityModalLocation', issue.location);
        this.setText('communityModalDate', this.formatDate(issue.date));
        this.setText('communityModalReporter', issue.reporter);
        this.setText('communityModalDescription', issue.description);

        // Status, category, priority
        const statusEl = document.getElementById('communityModalStatus');
        if (statusEl) {
            statusEl.textContent = this.formatStatus(issue.status);
            statusEl.className = `issue-status status-${issue.status.replace('_', '-')}`;
        }

        const categoryEl = document.getElementById('communityModalCategory');
        if (categoryEl) {
            categoryEl.textContent = this.formatCategory(issue.category);
            categoryEl.className = `issue-category category-${issue.category}`;
        }

        const priorityEl = document.getElementById('communityModalPriority');
        if (priorityEl) {
            priorityEl.textContent = this.formatPriority(issue.priority);
            priorityEl.className = `issue-priority priority-${issue.priority}`;
        }

        // Images - check multiple possible sources
        let images = issue.images || [];
        
        // Also check for image_url from database
        if ((!images || images.length === 0) && issue.image_url) {
            images = [issue.image_url];
        }
        
        // Check for files field (from form uploads)
        if ((!images || images.length === 0) && issue.files && issue.files.length > 0) {
            images = issue.files.map(file => file.url || file.src || file).filter(url => url);
        }
        
        console.log('🖼️ Modal images from issue:', {
            originalImages: issue.images,
            imageUrl: issue.image_url, 
            files: issue.files,
            finalImages: images
        });
        
        this.populateImages(images);

        // Voting
        this.updateVotingUI(issue);

        // Comments
        this.populateComments(issue.comments || []);

        // User name will be automatically retrieved when commenting
    }

    // Show modal
    showModal() {
        const modal = document.getElementById('communityIssueModal');
        if (modal) {
            modal.classList.add('show');
            document.body.style.overflow = 'hidden';
            
            // Ensure comment button is properly set up when modal opens
            setTimeout(() => this.setupCommentButton(), 100);
        }
    }

    // Close modal
    closeModal() {
        const modal = document.getElementById('communityIssueModal');
        if (modal) {
            modal.classList.remove('show');
            document.body.style.overflow = 'auto';
        }
        this.currentIssue = null;
    }

    // Handle modal clicks
    handleModalClick(e) {
        const modal = document.getElementById('communityIssueModal');
        if (modal && e.target === modal) {
            this.closeModal();
        }
    }

    // Handle keydown events
    handleKeyDown(e) {
        if (e.key === 'Escape') {
            this.closeModal();
        }
    }

    // Update voting UI
    updateVotingUI(issue) {
        const upvoteBtn = document.getElementById('upvoteBtn');
        const downvoteBtn = document.getElementById('downvoteBtn');
        const upvoteCount = document.getElementById('upvoteCount');
        const downvoteCount = document.getElementById('downvoteCount');
        const totalVotes = document.getElementById('totalVotes');

        if (upvoteBtn && downvoteBtn) {
            // Reset classes
            upvoteBtn.classList.remove('voted');
            downvoteBtn.classList.remove('voted');

            // Set active state based on user's vote
            if (issue.userVote === 'up') {
                upvoteBtn.classList.add('voted');
            } else if (issue.userVote === 'down') {
                downvoteBtn.classList.add('voted');
            }
        }

        if (upvoteCount) upvoteCount.textContent = issue.upvotes || 0;
        if (downvoteCount) downvoteCount.textContent = issue.downvotes || 0;
        if (totalVotes) {
            const total = this.getTotalVotes(issue);
            totalVotes.textContent = total;
            totalVotes.className = `total-votes ${total > 0 ? 'positive' : total < 0 ? 'negative' : 'neutral'}`;
        }
    }

    // Load user's voting history from Supabase
    async loadUserVotes() {
        if (!this.isUserLoggedIn()) return;
        
        try {
            const userPhone = this.getCurrentUserPhone();
            if (!userPhone || typeof SupabaseSync === 'undefined') return;
            
            // Load user votes from issue_votes table
            if (typeof supabase !== 'undefined') {
                const { data: votes, error } = await supabase
                    .from('issue_votes')
                    .select('issue_id, vote_type')
                    .eq('voter_phone', userPhone);
                    
                if (!error && votes) {
                    // Update user vote status for each issue
                    this.issuesData.forEach(issue => {
                        const userVote = votes.find(vote => vote.issue_id === issue.id);
                        if (userVote) {
                            issue.userVote = userVote.vote_type; // 'up' or 'down'
                        }
                    });
                    console.log(`✅ Loaded ${votes.length} user votes`);
                }
            }
        } catch (error) {
            console.log('⚠️ Error loading user votes:', error);
        }
    }
    
    // Load comments for a specific issue
    async loadIssueComments(issueId) {
        if (!this.currentIssue) return;
        
        try {
            if (typeof SupabaseSync !== 'undefined' && typeof SupabaseSync.loadIssueComments === 'function') {
                const result = await SupabaseSync.loadIssueComments(issueId);
                
                if (result.success) {
                    this.currentIssue.comments = result.data;
                    // Update the issue in local data to reflect new comment count
                    this.updateIssueInLocalData();
                    console.log(`✅ Loaded ${result.data.length} comments for issue ${issueId}`);
                } else {
                    this.currentIssue.comments = [];
                    console.log('⚠️ No comments found for issue:', issueId);
                }
            } else {
                // Fallback to local comments
                this.currentIssue.comments = this.currentIssue.comments || [];
            }
        } catch (error) {
            console.error('❌ Error loading comments:', error);
            this.currentIssue.comments = [];
        }
    }
    
    // Sync vote to Supabase
    async syncVoteToSupabase(issueId, voteType) {
        if (!this.isUserLoggedIn()) {
            this.showToast('Please log in to vote', 'warning');
            return false;
        }
        
        try {
            const userPhone = this.getCurrentUserPhone();
            if (!userPhone || typeof supabase === 'undefined') {
                return false;
            }
            
            // First, remove any existing vote by this user for this issue
            await supabase
                .from('issue_votes')
                .delete()
                .eq('issue_id', issueId)
                .eq('voter_phone', userPhone);
            
            // If voteType is provided, add the new vote
            if (voteType) {
                const { error } = await supabase
                    .from('issue_votes')
                    .insert([{
                        issue_id: issueId,
                        voter_phone: userPhone,
                        vote_type: voteType,
                        created_at: new Date().toISOString()
                    }]);
                
                if (error) {
                    console.error('Error syncing vote:', error);
                    return false;
                }
            }
            
            // Update issue vote counts in the issues table
            await this.updateIssueVoteCounts(issueId);
            return true;
            
        } catch (error) {
            console.error('❌ Error syncing vote to Supabase:', error);
            return false;
        }
    }
    
    // Update vote counts in the issues table
    async updateIssueVoteCounts(issueId) {
        if (typeof supabase === 'undefined') return;
        
        try {
            // Count upvotes and downvotes
            const { data: upvotes } = await supabase
                .from('issue_votes')
                .select('id')
                .eq('issue_id', issueId)
                .eq('vote_type', 'up');
                
            const { data: downvotes } = await supabase
                .from('issue_votes')
                .select('id')
                .eq('issue_id', issueId)
                .eq('vote_type', 'down');
            
            const upvoteCount = upvotes ? upvotes.length : 0;
            const downvoteCount = downvotes ? downvotes.length : 0;
            
            // Update the issues table
            await supabase
                .from('issues')
                .update({ 
                    upvotes: upvoteCount,
                    downvotes: downvoteCount
                })
                .eq('id', issueId);
                
            console.log(`✅ Updated vote counts: ${upvoteCount} up, ${downvoteCount} down`);
            
        } catch (error) {
            console.error('Error updating vote counts:', error);
        }
    }
    
    // Sync comment to Supabase
    async syncCommentToSupabase(issueId, commentData) {
        if (!this.isUserLoggedIn()) {
            this.showToast('Please log in to comment', 'warning');
            return false;
        }
        
        try {
            if (typeof SupabaseSync !== 'undefined' && typeof SupabaseSync.syncComment === 'function') {
                const result = await SupabaseSync.syncComment(issueId, commentData);
                
                if (result.success) {
                    console.log('✅ Comment synced to Supabase');
                    return true;
                } else {
                    console.log('⚠️ Comment sync failed:', result.error);
                    return false;
                }
            }
            return false;
        } catch (error) {
            console.error('❌ Error syncing comment:', error);
            return false;
        }
    }
    
    // Check if user is logged in
    isUserLoggedIn() {
        return typeof SupabaseUserAuth !== 'undefined' && SupabaseUserAuth.isLoggedIn();
    }
    
    // Get current user's phone number
    getCurrentUserPhone() {
        if (typeof SupabaseUserAuth !== 'undefined') {
            return SupabaseUserAuth.getPhoneNumber();
        }
        return null;
    }
    
    // Get current user's full name
    getUserFullName() {
        if (typeof SupabaseUserAuth !== 'undefined' && SupabaseUserAuth.isLoggedIn()) {
            const userData = SupabaseUserAuth.getCurrentUser();
            if (userData && userData.fullName) {
                return userData.fullName;
            }
        }
        return null;
    }
    
    // Show loading state
    showLoadingState() {
        const container = document.getElementById('communityIssuesGrid');
        const loading = document.getElementById('communityLoadingState');
        const empty = document.getElementById('communityEmptyState');
        
        if (container) {
            container.style.display = 'none';
            container.innerHTML = ''; // Clear any existing content
        }
        if (loading) {
            loading.style.display = 'block';
        }
        if (empty) {
            empty.style.display = 'none';
        }
        
        console.log('🔄 Loading state activated');
    }
    
    // Show empty state
    showEmptyState() {
        const container = document.getElementById('communityIssuesGrid');
        const loading = document.getElementById('communityLoadingState');
        const empty = document.getElementById('communityEmptyState');
        
        if (container) container.style.display = 'none';
        if (loading) loading.style.display = 'none';
        if (empty) empty.style.display = 'block';
    }

    // Handle upvote
    async upvote() {
        if (!this.currentIssue) return;

        const wasUpvoted = this.currentIssue.userVote === 'up';
        const newVoteType = wasUpvoted ? null : 'up'; // Toggle upvote or set upvote
        
        // Show loading state
        const upvoteBtn = document.getElementById('upvoteBtn');
        if (upvoteBtn) upvoteBtn.disabled = true;
        
        try {
            // Sync to Supabase
            const success = await this.syncVoteToSupabase(this.currentIssue.id, newVoteType);
            
            if (success) {
                // Update local state
                const wasDownvoted = this.currentIssue.userVote === 'down';
                
                if (wasUpvoted) {
                    // Remove upvote
                    this.currentIssue.userVote = null;
                    this.currentIssue.upvotes = Math.max(0, (this.currentIssue.upvotes || 0) - 1);
                    this.showToast('Upvote removed', 'info');
                } else {
                    // Add upvote
                    this.currentIssue.userVote = 'up';
                    this.currentIssue.upvotes = (this.currentIssue.upvotes || 0) + 1;
                    
                    // Remove downvote if it existed
                    if (wasDownvoted) {
                        this.currentIssue.downvotes = Math.max(0, (this.currentIssue.downvotes || 0) - 1);
                    }
                    
                    this.showToast('Issue upvoted!', 'success');
                }
                
                this.updateIssueInLocalData();
                this.updateVotingUI(this.currentIssue);
                this.refreshDisplayIfNeeded();
                this.renderIssues(); // Refresh cards to update vote counts
            } else {
                this.showToast('Failed to update vote. Please try again.', 'error');
            }
        } catch (error) {
            console.error('❌ Upvote error:', error);
            this.showToast('Error updating vote', 'error');
        } finally {
            if (upvoteBtn) upvoteBtn.disabled = false;
        }
    }

    // Handle downvote
    async downvote() {
        if (!this.currentIssue) return;

        const wasDownvoted = this.currentIssue.userVote === 'down';
        const newVoteType = wasDownvoted ? null : 'down'; // Toggle downvote or set downvote
        
        // Show loading state
        const downvoteBtn = document.getElementById('downvoteBtn');
        if (downvoteBtn) downvoteBtn.disabled = true;
        
        try {
            // Sync to Supabase
            const success = await this.syncVoteToSupabase(this.currentIssue.id, newVoteType);
            
            if (success) {
                // Update local state
                const wasUpvoted = this.currentIssue.userVote === 'up';
                
                if (wasDownvoted) {
                    // Remove downvote
                    this.currentIssue.userVote = null;
                    this.currentIssue.downvotes = Math.max(0, (this.currentIssue.downvotes || 0) - 1);
                    this.showToast('Downvote removed', 'info');
                } else {
                    // Add downvote
                    this.currentIssue.userVote = 'down';
                    this.currentIssue.downvotes = (this.currentIssue.downvotes || 0) + 1;
                    
                    // Remove upvote if it existed
                    if (wasUpvoted) {
                        this.currentIssue.upvotes = Math.max(0, (this.currentIssue.upvotes || 0) - 1);
                    }
                    
                    this.showToast('Issue downvoted', 'info');
                }
                
                this.updateIssueInLocalData();
                this.updateVotingUI(this.currentIssue);
                this.refreshDisplayIfNeeded();
                this.renderIssues(); // Refresh cards to update vote counts
            } else {
                this.showToast('Failed to update vote. Please try again.', 'error');
            }
        } catch (error) {
            console.error('❌ Downvote error:', error);
            this.showToast('Error updating vote', 'error');
        } finally {
            if (downvoteBtn) downvoteBtn.disabled = false;
        }
    }

    // Add comment
    async addComment() {
        if (!this.currentIssue) {
            this.showToast('Please select an issue first', 'error');
            return;
        }

        if (!this.isUserLoggedIn()) {
            this.showToast('Please log in to comment', 'warning');
            return;
        }

        const textEl = document.getElementById('communityCommentText');

        if (!textEl) {
            this.showToast('Comment form not available', 'error');
            return;
        }

        const text = textEl.value.trim();
        const name = this.getUserFullName();

        if (!text) {
            this.showToast('Please enter a comment', 'error');
            return;
        }

        if (!name) {
            this.showToast('Unable to get user name. Please log in again.', 'error');
            return;
        }

        // Show loading state
        const submitBtn = textEl.parentElement.querySelector('button');
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Adding...';
        }

        try {
            const commentData = {
                user: name,
                commenter_name: name,
                comment: text,
                comment_text: text
            };

            // Sync to Supabase
            const success = await this.syncCommentToSupabase(this.currentIssue.id, commentData);
            
            if (success) {
                // Reload comments from Supabase to get the updated list
                await this.loadIssueComments(this.currentIssue.id);
                
                // Update UI
                this.populateComments(this.currentIssue.comments);
                
                // Clear comment form and focus back
                this.clearCommentForm();
                
                this.showToast('Comment added successfully!', 'success');
                this.renderIssues(); // Refresh to update comment count
            } else {
                // Fallback to local storage
                const newComment = {
                    id: Date.now(),
                    user: name,
                    commenter_name: name,
                    comment: text,
                    comment_text: text,
                    date: new Date().toLocaleDateString('en-US'),
                    comment_date: new Date().toLocaleDateString('en-US'),
                    time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                    comment_time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
                };

                // Add to current issue
                if (!this.currentIssue.comments) this.currentIssue.comments = [];
                this.currentIssue.comments.unshift(newComment);

                // Update local data
                this.updateIssueInLocalData();

                // Update UI
                this.populateComments(this.currentIssue.comments);
                
                // Clear comment form and focus back
                this.clearCommentForm();
                
                this.showToast('Comment added locally (database not available)', 'warning');
                this.renderIssues(); // Refresh to update comment count
            }
        } catch (error) {
            console.error('❌ Comment error:', error);
            this.showToast('Error adding comment', 'error');
        } finally {
            // Restore button state
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.innerHTML = '<i class="fas fa-comment"></i> Add Comment';
            }
        }
    }

    // Update issue in local data
    updateIssueInLocalData() {
        if (!this.currentIssue || !this.issuesData) return;

        const index = this.issuesData.findIndex(i => i.id === this.currentIssue.id);
        if (index !== -1) {
            this.issuesData[index] = { ...this.currentIssue };
            // Also update filtered issues if needed
            const filteredIndex = this.filteredIssues.findIndex(i => i.id === this.currentIssue.id);
            if (filteredIndex !== -1) {
                this.filteredIssues[filteredIndex] = { ...this.currentIssue };
            }
        }
    }

    // Refresh display if sorting by votes
    refreshDisplayIfNeeded() {
        const sortFilter = document.getElementById('communitySortFilter');
        if (sortFilter && sortFilter.value === 'most_voted') {
            this.applyFilters();
        }
    }

    // Populate comments
    populateComments(comments) {
        const list = document.getElementById('communityCommentsList');
        const empty = document.getElementById('communityCommentsEmpty');

        if (!comments || comments.length === 0) {
            if (list) list.style.display = 'none';
            if (empty) empty.style.display = 'block';
            return;
        }

        if (list) list.style.display = 'block';
        if (empty) empty.style.display = 'none';

        if (list) {
            list.innerHTML = comments.map(comment => `
                <div class="comment-item">
                    <div class="comment-header">
                        <span class="comment-author">${comment.user || comment.commenter_name}</span>
                        <span class="comment-date">${comment.date || comment.comment_date}${comment.time || comment.comment_time ? ' at ' + (comment.time || comment.comment_time) : ''}</span>
                    </div>
                    <div class="comment-text">${comment.comment || comment.comment_text}</div>
                </div>
            `).join('');
        }
    }

    // Populate images with enhanced data handling
    populateImages(images) {
        const container = document.getElementById('communityModalImages');
        if (!container) {
            console.log('⚠️ Modal images container not found');
            return;
        }

        console.log('🖼️ Processing images for modal:', images);
        
        // Handle different image data formats
        let imageArray = [];
        
        if (images) {
            if (typeof images === 'string') {
                // Single image URL or comma-separated URLs
                if (images.includes(',')) {
                    imageArray = images.split(',').map(url => url.trim()).filter(url => url);
                } else if (images.trim()) {
                    imageArray = [images.trim()];
                }
            } else if (Array.isArray(images)) {
                // Array of image URLs or objects
                imageArray = images.map(img => {
                    if (typeof img === 'string') {
                        return img;
                    } else if (img && img.url) {
                        return img.url; // Handle objects with url property
                    } else if (img && img.src) {
                        return img.src; // Handle objects with src property
                    }
                    return null;
                }).filter(url => url && url.trim());
            }
        }
        
        // Also check for image_url field from database
        if (this.currentIssue && this.currentIssue.image_url && imageArray.length === 0) {
            if (typeof this.currentIssue.image_url === 'string' && this.currentIssue.image_url.trim()) {
                imageArray = [this.currentIssue.image_url.trim()];
            }
        }

        console.log('🖼️ Final image array:', imageArray);

        if (!imageArray || imageArray.length === 0) {
            container.style.display = 'none';
            console.log('⚠️ No valid images found, hiding container');
            return;
        }

        container.style.display = 'block';
        
        // Create image HTML with flexible aspect ratio handling
        container.innerHTML = `
            <h4 style="margin-bottom: 15px; color: var(--text-primary);">🖼️ Issue Photos</h4>
            <div class="issue-images-grid" style="display: flex; flex-wrap: wrap; gap: 15px; justify-content: flex-start;">
                ${imageArray.map((img, index) => `
                    <div class="issue-image-wrapper" style="position: relative; border-radius: 8px; overflow: hidden; border: 1px solid var(--border-color); background: var(--bg-secondary); min-width: 200px; max-width: 300px; flex: 1;">
                        <img 
                            src="${img}" 
                            alt="Issue photo ${index + 1}" 
                            style="width: 100%; height: auto; max-height: 400px; object-fit: contain; cursor: pointer; transition: all 0.3s ease; display: block;"
                            onclick="toggleImageEnlarge(this)"
                            onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
                            loading="lazy"
                            onload="this.parentElement.style.minHeight = 'auto';"
                        >
                        <div class="image-error" style="display: none; width: 100%; min-height: 200px; background: var(--bg-secondary); align-items: center; justify-content: center; color: var(--text-muted); font-size: 14px;">
                            <i class="fas fa-image" style="margin-right: 8px;"></i>
                            Image not available
                        </div>
                    </div>
                `).join('')}
            </div>
            <small style="color: var(--text-muted); margin-top: 10px; display: block;">💡 Click on any image to view full size</small>
        `;
        
        // Add image enlargement script if not already added
        if (!window.toggleImageEnlarge) {
            window.toggleImageEnlarge = function(img) {
                // Create or toggle fullscreen overlay
                let overlay = document.getElementById('imageOverlay');
                
                if (overlay) {
                    // Close existing overlay
                    document.body.removeChild(overlay);
                    return;
                }
                
                // Create fullscreen overlay
                overlay = document.createElement('div');
                overlay.id = 'imageOverlay';
                overlay.style.cssText = `
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background: rgba(0, 0, 0, 0.9);
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    z-index: 9999;
                    cursor: pointer;
                    backdrop-filter: blur(5px);
                `;
                
                const enlargedImg = document.createElement('img');
                enlargedImg.src = img.src;
                enlargedImg.alt = img.alt;
                enlargedImg.style.cssText = `
                    max-width: 90vw;
                    max-height: 90vh;
                    object-fit: contain;
                    border-radius: 8px;
                    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
                `;
                
                const closeBtn = document.createElement('div');
                closeBtn.innerHTML = '×';
                closeBtn.style.cssText = `
                    position: absolute;
                    top: 20px;
                    right: 30px;
                    color: white;
                    font-size: 40px;
                    font-weight: bold;
                    cursor: pointer;
                    user-select: none;
                    text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
                `;
                
                overlay.appendChild(enlargedImg);
                overlay.appendChild(closeBtn);
                
                // Close on click
                overlay.addEventListener('click', () => {
                    document.body.removeChild(overlay);
                });
                
                // Close on Escape key
                const escHandler = (e) => {
                    if (e.key === 'Escape') {
                        document.body.removeChild(overlay);
                        document.removeEventListener('keydown', escHandler);
                    }
                };
                document.addEventListener('keydown', escHandler);
                
                document.body.appendChild(overlay);
            };
        }
        
        console.log('✅ Images populated in modal');
    }

    // Clean comment form after successful submission
    clearCommentForm() {
        const textEl = document.getElementById('communityCommentText');
        if (textEl) {
            textEl.value = '';
            textEl.focus(); // Focus back to textarea for better UX
        }
    }

    // Update statistics
    updateStats() {
        if (!this.issuesData) return;

        const total = this.issuesData.length;
        const pending = this.issuesData.filter(i => i.status === 'pending').length;
        const inProgress = this.issuesData.filter(i => i.status === 'in_progress').length;
        const resolved = this.issuesData.filter(i => i.status === 'resolved').length;

        this.setText('communityTotalIssues', total);
        this.setText('communityPendingIssues', pending);
        this.setText('communityInProgressIssues', inProgress);
        this.setText('communityResolvedIssues', resolved);
    }

    // Update pagination
    updatePagination() {
        const totalPages = Math.ceil(this.filteredIssues.length / this.itemsPerPage) || 1;
        
        this.setText('communityCurrentPage', this.currentPage);
        this.setText('communityTotalPages', totalPages);

        const prevBtn = document.getElementById('communityPrevBtn');
        const nextBtn = document.getElementById('communityNextBtn');

        if (prevBtn) prevBtn.disabled = this.currentPage === 1;
        if (nextBtn) nextBtn.disabled = this.currentPage === totalPages;

        const wrapper = document.getElementById('communityPagination');
        if (wrapper) {
            wrapper.style.display = totalPages > 1 ? 'flex' : 'none';
        }
    }

    // Change page
    changePage(delta) {
        const totalPages = Math.ceil(this.filteredIssues.length / this.itemsPerPage) || 1;
        const newPage = this.currentPage + delta;

        if (newPage >= 1 && newPage <= totalPages) {
            this.currentPage = newPage;
            this.renderIssues();
            this.updatePagination();

            // Scroll to top of issues grid
            const section = document.getElementById('community');
            if (section) section.scrollIntoView({ behavior: 'smooth' });
        }
    }

    // Utility functions
    setText(id, text) {
        const el = document.getElementById(id);
        if (el) el.textContent = text;
    }

    formatStatus(status) {
        const statusMap = {
            'pending': 'Pending',
            'in_progress': 'In Progress',
            'resolved': 'Resolved'
        };
        return statusMap[status] || status;
    }

    formatCategory(category) {
        const categoryMap = {
            'pothole': 'Potholes',
            'garbage': 'Garbage',
            'streetlight': 'Street Lights',
            'water': 'Water',
            'electricity': 'Electricity',
            'infrastructure': 'Infrastructure'
        };
        return categoryMap[category] || category;
    }

    formatPriority(priority) {
        return priority.charAt(0).toUpperCase() + priority.slice(1);
    }
    
    getCategoryIcon(category) {
        const iconMap = {
            'pothole': 'fa-road',
            'garbage': 'fa-trash',
            'streetlight': 'fa-lightbulb',
            'water': 'fa-tint',
            'electricity': 'fa-bolt',
            'infrastructure': 'fa-hammer'
        };
        return iconMap[category] || 'fa-tag';
    }
    
    getPriorityIcon(priority) {
        const iconMap = {
            'emergency': 'fa-exclamation-triangle',
            'high': 'fa-arrow-up',
            'medium': 'fa-minus',
            'low': 'fa-arrow-down'
        };
        return iconMap[priority] || 'fa-info';
    }

    formatDate(dateStr) {
        return new Date(dateStr).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    truncateText(text, maxLength) {
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength) + '...';
    }

    showToast(message, type = 'info') {
        // Use the existing toast system if available
        if (typeof showToast === 'function') {
            showToast(message, type);
        } else {
            console.log(`Toast: ${message} (${type})`);
        }
    }
    
    // Load comment counts for all issues
    async loadCommentCounts() {
        if (!this.issuesData || this.issuesData.length === 0) {
            console.log('⚠️ No issues data available for comment count loading');
            return;
        }
        
        console.log(`💬 Loading comment counts for ${this.issuesData.length} issues...`);
        
        try {
            const supabase = window.getSharedSupabaseClient ? window.getSharedSupabaseClient() : null;
            
            if (!supabase) {
                console.log('⚠️ Supabase not available for comment counts, setting all to 0');
                this.issuesData.forEach((issue, index) => {
                    issue.commentCount = 0;
                });
                return;
            }
            
            // Check if there's a comments table by trying a simple query
            const { data: commentData, error: commentError } = await supabase
                .from('comments')
                .select('issue_id')
                .limit(1);
                
            if (commentError) {
                console.log('⚠️ No comments table found, setting all comment counts to 0');
                console.log('Error details:', commentError);
                // Set all comment counts to 0 instead of random for consistency
                this.issuesData.forEach((issue, index) => {
                    issue.commentCount = 0;
                });
                return;
            }
            
            console.log('✅ Comments table found, loading actual counts...');
            
            // If comments table exists, get actual counts
            let totalComments = 0;
            for (const issue of this.issuesData) {
                const { data: comments, error } = await supabase
                    .from('comments')
                    .select('id')
                    .eq('issue_id', issue.id);
                    
                if (!error && comments) {
                    issue.commentCount = comments.length;
                    totalComments += comments.length;
                    console.log(`📝 Issue #${issue.id}: ${comments.length} comments`);
                } else {
                    issue.commentCount = 0;
                    if (error) {
                        console.log(`❌ Error loading comments for issue #${issue.id}:`, error);
                    }
                }
            }
            
            console.log(`✅ Comment counts loaded: ${totalComments} total comments across all issues`);
            
        } catch (error) {
            console.error('❌ Error loading comment counts:', error);
            // Fallback: set all comment counts to 0 for consistency
            this.issuesData.forEach((issue, index) => {
                issue.commentCount = 0;
            });
        }
        
        // Update the UI after loading comment counts
        this.renderIssues();
    }
    
    // Diagnostic method to check data integrity
    debugDataIntegrity() {
        console.log('🔍 DEBUGGING DATA INTEGRITY:');
        console.log('Total issues loaded:', this.issuesData.length);
        
        if (this.issuesData.length > 0) {
            const sampleIssue = this.issuesData[0];
            console.log('Sample issue data:', {
                id: sampleIssue.id,
                title: sampleIssue.title,
                status: sampleIssue.status,
                category: sampleIssue.category,
                priority: sampleIssue.priority,
                upvotes: sampleIssue.upvotes,
                downvotes: sampleIssue.downvotes,
                commentCount: sampleIssue.commentCount,
                comment_count: sampleIssue.comment_count,
                comments_count: sampleIssue.comments_count,
                comments: sampleIssue.comments ? sampleIssue.comments.length : 'null',
                date: sampleIssue.date,
                created_at: sampleIssue.created_at,
                reporter: sampleIssue.reporter,
                location: sampleIssue.location
            });
        }
        
        // Check comment counts specifically
        this.issuesData.forEach((issue, index) => {
            const calculatedCount = this.getCommentCount(issue);
            console.log(`Issue #${issue.id}: calculated comment count = ${calculatedCount}`);
        });
    }
    
    // Get comment count from various possible sources
    getCommentCount(issue) {
        // Check if there's a direct comment_count field from database
        if (issue.comment_count !== undefined) {
            return parseInt(issue.comment_count) || 0;
        }
        
        // Check if there's a comments_count field
        if (issue.comments_count !== undefined) {
            return parseInt(issue.comments_count) || 0;
        }
        
        // Check if we've set a commentCount field
        if (issue.commentCount !== undefined) {
            return parseInt(issue.commentCount) || 0;
        }
        
        // Fall back to counting comments array length
        if (issue.comments && Array.isArray(issue.comments)) {
            return issue.comments.length;
        }
        
        // Default to 0 if no comments data available
        return 0;
    }
}

// ===================================
// GLOBAL INSTANCE AND FUNCTIONS
// ===================================

// Create global instance
window.CommunityManager = new CommunityManager();

// Global functions for HTML onclick handlers
window.openCommunityIssueModal = (issueId) => window.CommunityManager.openIssueModal(issueId);
window.closeCommunityIssueModal = () => window.CommunityManager.closeModal();
window.upvoteIssue = () => window.CommunityManager.upvote();
window.downvoteIssue = () => window.CommunityManager.downvote();
window.addCommunityComment = () => window.CommunityManager.addComment();
window.changeCommunityPage = (delta) => window.CommunityManager.changePage(delta);
window.activateCommunity = () => window.CommunityManager.activate();
window.debugCommunityData = () => window.CommunityManager.debugDataIntegrity();

// Initialize when DOM is loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', async () => {
        try {
            await window.CommunityManager.init();
        } catch (error) {
            console.error('❌ Failed to initialize CommunityManager:', error);
        }
    });
} else {
    // DOM is already loaded, initialize immediately
    setTimeout(async () => {
        try {
            await window.CommunityManager.init();
        } catch (error) {
            console.error('❌ Failed to initialize CommunityManager:', error);
        }
    }, 100); // Small delay to ensure all scripts are loaded
}

console.log('✅ New Community Tab loaded successfully');