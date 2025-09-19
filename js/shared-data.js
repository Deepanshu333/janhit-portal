// ===================================
// SHARED DEMO DATA
// Consistent mock data for all dashboards
// ===================================

// Shared demo issues data with enhanced fields for departmental use
let sharedIssuesData = [
    {
        id: 1,
        title: 'Large pothole on Main Street',
        category: 'pothole',
        status: 'pending',
        priority: 'high',
        location: 'Main Street, Ranchi',
        district: 'ranchi',
        date: '2024-01-15',
        description: 'Large pothole causing traffic issues near central bus stand',
        reporter: 'Rajesh Kumar',
        reporterEmail: 'rajesh.kumar@email.com',
        phone: '+91-9876543210',
        assignedTo: null,
        images: ['pothole1.jpg', 'pothole2.jpg'],
        voteCount: 23,
        userVoted: false,
        comments: [
            { user: 'Rahul Singh', comment: 'This pothole has been here for months. Very dangerous for two-wheelers.', date: '2024-01-16', time: '10:30 AM' },
            { user: 'Municipal Officer', comment: 'We have scheduled repair work for next week. Thank you for reporting.', date: '2024-01-16', time: '2:15 PM' }
        ]
    },
    {
        id: 2,
        title: 'Garbage not collected for 3 days',
        category: 'garbage',
        status: 'in_progress',
        priority: 'medium',
        location: 'Gandhi Park, Jamshedpur',
        district: 'jamshedpur',
        date: '2024-01-14',
        description: 'Overflowing garbage bins in residential area, creating hygiene issues',
        reporter: 'Priya Sharma',
        reporterEmail: 'priya.sharma@email.com',
        phone: '+91-9876543211',
        assignedTo: 'Sanitation Team A',
        images: ['garbage1.jpg'],
        voteCount: 17,
        userVoted: false,
        comments: [
            { user: 'Sanitation Officer', comment: 'Team assigned, will be resolved by tomorrow', date: '2024-01-14', time: '9:00 AM' },
            { user: 'Neha Gupta', comment: 'Please prioritize this area as it affects many families', date: '2024-01-15', time: '6:45 PM' }
        ]
    },
    {
        id: 3,
        title: 'Street light not working',
        category: 'streetlight',
        status: 'resolved',
        priority: 'medium',
        location: 'Ring Road, Dhanbad',
        district: 'dhanbad',
        date: '2024-01-13',
        description: 'Street light pole damaged after storm, area becomes dark at night',
        reporter: 'Amit Singh',
        reporterEmail: 'amit.singh@email.com',
        phone: '+91-9876543212',
        assignedTo: 'Electricity Board',
        images: ['streetlight1.jpg'],
        voteCount: 8,
        userVoted: false,
        comments: [
            { user: 'Electricity Officer', comment: 'Repair completed, light is working now', date: '2024-01-15', time: '11:20 AM' },
            { user: 'Local Resident', comment: 'Thank you for the quick resolution!', date: '2024-01-15', time: '7:30 PM' }
        ]
    },
    {
        id: 4,
        title: 'Water leakage from main pipe',
        category: 'water',
        status: 'pending',
        priority: 'high',
        location: 'Station Road, Bokaro',
        district: 'bokaro',
        date: '2024-01-12',
        description: 'Continuous water leakage from main pipeline causing road damage',
        reporter: 'Sunita Devi',
        reporterEmail: 'sunita.devi@email.com',
        phone: '+91-9876543213',
        assignedTo: null,
        images: ['water1.jpg', 'water2.jpg'],
        voteCount: 31,
        userVoted: false,
        comments: []
    },
    {
        id: 5,
        title: 'Power outage in residential area',
        category: 'electricity',
        status: 'in_progress',
        priority: 'high',
        location: 'Shyamali Colony, Ranchi',
        district: 'ranchi',
        date: '2024-01-11',
        description: 'Frequent power cuts affecting daily life of residents',
        reporter: 'Ravi Gupta',
        reporterEmail: 'ravi.gupta@email.com',
        phone: '+91-9876543214',
        assignedTo: 'JSEB Team B',
        images: [],
        voteCount: 42,
        userVoted: false,
        comments: [
            { user: 'JSEB Officer', comment: 'Transformer issue identified, repair in progress', date: '2024-01-12', time: '2:30 PM' },
            { user: 'Colony Resident', comment: 'This has been going on for weeks. Please expedite!', date: '2024-01-13', time: '8:00 AM' }
        ]
    },
    {
        id: 6,
        title: 'Road construction debris blocking traffic',
        category: 'road_damage',
        status: 'pending',
        priority: 'medium',
        location: 'Circular Road, Jamshedpur',
        district: 'jamshedpur',
        date: '2024-01-10',
        description: 'Construction materials left on main road causing traffic congestion',
        reporter: 'Neha Kumari',
        reporterEmail: 'neha.kumari@email.com',
        phone: '+91-9876543215',
        assignedTo: null,
        images: ['construction1.jpg'],
        voteCount: 15,
        userVoted: false,
        comments: []
    },
    {
        id: 7,
        title: 'Broken manhole cover on Station Road',
        category: 'infrastructure',
        status: 'pending',
        priority: 'emergency',
        location: 'Station Road, Bokaro',
        district: 'bokaro',
        date: '2024-01-15',
        description: 'Open manhole creating safety hazard for vehicles and pedestrians',
        reporter: 'Kavita Singh',
        reporterEmail: 'kavita.singh@email.com',
        phone: '+91-9876543216',
        assignedTo: null,
        images: ['manhole1.jpg', 'manhole2.jpg'],
        voteCount: 56,
        userVoted: false,
        comments: [
            { user: 'Safety Inspector', comment: 'This is extremely dangerous. Immediate action required.', date: '2024-01-15', time: '3:45 PM' }
        ]
    },
    {
        id: 8,
        title: 'Traffic signal malfunction at City Center',
        category: 'traffic',
        status: 'pending',
        priority: 'high',
        location: 'City Center, Bokaro',
        district: 'bokaro',
        date: '2024-01-14',
        description: 'Main traffic signal not working causing severe congestion',
        reporter: 'Deepak Kumar',
        reporterEmail: 'deepak.kumar@email.com',
        phone: '+91-9876543217',
        assignedTo: null,
        images: ['traffic1.jpg'],
        voteCount: 34,
        userVoted: false,
        comments: []
    },
    {
        id: 9,
        title: 'Water quality issues in Bank More',
        category: 'water_quality',
        status: 'pending',
        priority: 'high',
        location: 'Bank More, Dhanbad',
        district: 'dhanbad',
        date: '2024-01-13',
        description: 'Residents complaining about poor water quality and unusual taste',
        reporter: 'Mohan Lal',
        reporterEmail: 'mohan.lal@email.com',
        phone: '+91-9876543218',
        assignedTo: null,
        images: [],
        voteCount: 27,
        userVoted: false,
        comments: []
    },
    {
        id: 10,
        title: 'Street cleaning not done in Market area',
        category: 'cleanliness',
        status: 'pending',
        priority: 'low',
        location: 'Market Area, Hazaribagh',
        district: 'hazaribagh',
        date: '2024-01-12',
        description: 'Regular street cleaning missed for several days, accumulating dirt',
        reporter: 'Santosh Kumar',
        reporterEmail: 'santosh.kumar@email.com',
        phone: '+91-9876543219',
        assignedTo: null,
        images: ['cleaning1.jpg'],
        voteCount: 9,
        userVoted: false,
        comments: []
    },
    {
        id: 11,
        title: 'Drainage system overflow during rain',
        category: 'drainage',
        status: 'in_progress',
        priority: 'medium',
        location: 'Harmu Road, Ranchi',
        district: 'ranchi',
        date: '2024-01-09',
        description: 'Drainage system fails during monsoon causing waterlogging',
        reporter: 'Anita Sharma',
        reporterEmail: 'anita.sharma@email.com',
        phone: '+91-9876543220',
        assignedTo: 'PWD Drainage Team',
        images: ['drainage1.jpg', 'drainage2.jpg'],
        voteCount: 19,
        userVoted: false,
        comments: [
            { user: 'PWD Officer', comment: 'Cleaning drainage pipes, should be resolved soon', date: '2024-01-10', time: '4:15 PM' }
        ]
    },
    {
        id: 12,
        title: 'Public toilet facility not functional',
        category: 'public_health',
        status: 'pending',
        priority: 'medium',
        location: 'Bus Stand, Deoghar',
        district: 'deoghar',
        date: '2024-01-11',
        description: 'Public toilet at bus stand not working, creating sanitation issues',
        reporter: 'Ramesh Yadav',
        reporterEmail: 'ramesh.yadav@email.com',
        phone: '+91-9876543221',
        assignedTo: null,
        images: ['toilet1.jpg'],
        voteCount: 12,
        userVoted: false,
        comments: []
    }
];

// Convert to format compatible with existing public dashboard
let mockData = {
    recentIssues: sharedIssuesData.map(issue => ({
        id: issue.id,
        title: issue.title,
        category: issue.category,
        status: issue.status,
        location: issue.location,
        date: issue.date,
        description: issue.description
    })),
    activities: [
        {
            icon: 'fas fa-plus',
            title: 'New issue reported: Pothole on Ring Road',
            time: '2 minutes ago'
        },
        {
            icon: 'fas fa-check',
            title: 'Issue resolved: Street light repair completed',
            time: '1 hour ago'
        },
        {
            icon: 'fas fa-tools',
            title: 'Issue status updated: Water leakage repair in progress',
            time: '3 hours ago'
        },
        {
            icon: 'fas fa-comment',
            title: 'New comment on garbage collection issue',
            time: '5 hours ago'
        },
        {
            icon: 'fas fa-user-plus',
            title: 'New user registered: Priya Sharma',
            time: '1 day ago'
        }
    ],
    mapMarkers: sharedIssuesData.map(issue => ({
        id: issue.id,
        x: Math.floor(Math.random() * 80) + 10, // Random positions for demo
        y: Math.floor(Math.random() * 60) + 20,
        status: issue.status,
        category: issue.category
    }))
};

// Export for use in other files
if (typeof window !== 'undefined') {
    window.sharedIssuesData = sharedIssuesData;
    window.mockData = mockData;
}
