# 🏛️ Jharkhand Civic Reporter - Full Stack Platform

## जनता की आवाज - People's Voice

A comprehensive civic reporting platform that connects citizens with local government, featuring real-time issue tracking, community engagement, and administrative oversight across Jharkhand.

## 🌟 Current Features

### 🔐 User Management System
- **User Registration & Authentication** - Complete login system with phone + Aadhar verification
- **Enhanced Profile Management** - Real-time profile data with database integration
- **User Dashboard** - Personal statistics, reported issues, and community engagement tracking
- **Profile Dropdown** - Live user stats with issues count and vote counts

### 📊 Database Integration (Supabase)
- **Real-time Data Sync** - All user actions automatically sync with cloud database
- **Profile Data Management** - User information stored and retrieved from Supabase
- **Issue Tracking** - Complete lifecycle management from report to resolution
- **Community Features** - Voting, commenting, and engagement tracking
- **Graceful Fallbacks** - System works with or without database connectivity

### 📋 Issue Reporting System
- **Multi-Category Support** - Roads, garbage, lighting, water, electricity, and more
- **Rich Media Support** - Photo uploads with location tagging
- **Priority Levels** - Low, medium, high, and emergency classifications
- **GPS Location** - Automatic location detection and manual entry options
- **Real-time Sync** - Issues immediately saved to database with user attribution

### 🗺️ Interactive Map System
- **Visual Issue Tracking** - All reported issues displayed on interactive map
- **Advanced Filtering** - Filter by status, category, priority, and date
- **Real-time Updates** - Live issue status updates and new reports
- **Detailed Overlays** - Click any marker for full issue details

### 👥 Community Engagement
- **Issue Voting** - Community members can support issues for prioritization  
- **Comment System** - Public discussion and updates on issue progress
- **Activity Feed** - Real-time community engagement and municipal responses
- **Social Validation** - Community verification of issue importance

### 🎛️ Administrative Dashboard
- **Municipal Panel** - Dedicated interface for government officials
- **Department Integration** - Role-based access for different civic departments
- **Status Management** - Update issue status and assign to departments
- **Analytics & Reports** - Comprehensive statistics and trend analysis

### 🌐 Multi-language & Accessibility
- **English/Hindi Support** - Complete bilingual interface
- **Dark/Light Themes** - User preference with persistent storage
- **Responsive Design** - Optimized for desktop, tablet, and mobile
- **Emergency Reporting** - Quick access floating action button

## 🏗️ Technical Architecture

### Frontend Technologies
- **HTML5** - Modern semantic markup with accessibility features
- **CSS3** - Advanced styling with CSS Grid, Flexbox, and custom properties
- **Vanilla JavaScript** - ES6+ features with modular architecture
- **Canvas API** - Custom charts and data visualizations
- **Geolocation API** - GPS integration for location services

### Backend Integration
- **Supabase Database** - PostgreSQL with real-time subscriptions
- **Row Level Security** - Secure data access with user-based permissions
- **API Integration** - RESTful endpoints for all data operations
- **File Storage** - Cloud storage for issue images and documents

### Security Features  
- **Data Encryption** - All sensitive data encrypted in transit and at rest
- **User Authentication** - Phone number and Aadhar-based verification
- **Privacy Protection** - GDPR-compliant data handling
- **Secure Communications** - HTTPS-only with certificate pinning

## 📁 Project Structure

```
civic-reporter-frontend/
├── index.html                 # Main application entry point
├── user-login.html           # User authentication system
├── admin-dashboard.html      # Administrative interface
├── department-login.html     # Department access portal
│
├── css/
│   └── styles.css           # Complete styling system
│
├── js/
│   ├── main.js             # Core application logic
│   ├── shared-data.js      # Mock data and shared utilities
│   ├── supabase-profile.js # Database integration layer
│   ├── safe-profile.js     # User profile management
│   ├── admin-dashboard.js  # Administrative functionality
│   ├── department-auth.js  # Department authentication
│   └── user-dashboard.js   # User dashboard features
│
├── debug/
│   ├── debug-tools.js      # Development debugging utilities
│   └── DEBUG.md           # Debugging documentation
│
├── docs/
│   ├── README.md          # This documentation
│   ├── SUPABASE_INTEGRATION.md  # Database integration guide
│   └── pdf_/README.md     # Frontend-only version documentation
│
└── assets/               # Images and media files
```

## 🚀 Getting Started

### Prerequisites
- Modern web browser (Chrome 80+, Firefox 75+, Safari 13+, Edge 80+)
- Internet connection for database features
- Supabase account and project (for full functionality)

### Quick Start
1. **Clone or Download** the project files
2. **Open** `index.html` in your web browser  
3. **Register** a new account via `user-login.html`
4. **Start Reporting** civic issues and engaging with the community!

### For Developers

#### Setting Up Database
1. Create a Supabase project at [supabase.com](https://supabase.com)
2. Update database credentials in `js/supabase-profile.js`
3. Set up required tables (see `SUPABASE_INTEGRATION.md`)
4. Configure Row Level Security policies

#### Development Environment
```bash
# Serve locally with Python
python -m http.server 8000

# Or with Node.js
npx http-server

# Access at http://localhost:8000
```

## 🔧 Debug Tools

### Available Debug Functions
The project includes comprehensive debugging tools in the `/debug` folder:

```javascript
// User data analysis
debugUserData()

// Email field troubleshooting  
debugEmailIssue()

// Database connectivity testing
debugSupabase()

// LocalStorage inspection
debugLocalStorage()

// Issue sync testing
debugIssueSync()

// Run all debug tests
debugAll()
```

### Using Debug Tools
1. Include debug tools: `<script src="debug/debug-tools.js"></script>`
2. Open browser console
3. Run any debug function to analyze system state
4. See `debug/DEBUG.md` for complete documentation

## 📊 Database Schema

### Core Tables
- **registrations** - User account information and profiles
- **issues** - Civic issue reports with full lifecycle tracking  
- **issue_votes** - Community voting and prioritization data
- **issue_comments** - Public discussion and municipal responses

### Data Flow
1. **User Registration** → `registrations` table
2. **Issue Reporting** → `issues` table with user attribution
3. **Community Voting** → `issue_votes` table with vote tracking
4. **Public Discussion** → `issue_comments` table with threaded comments

## 🎯 Key Features in Detail

### Smart Field Mapping
- **Flexible User Data** - Handles multiple field naming conventions
- **Email Detection** - Automatically finds email fields in various formats
- **Phone Integration** - Consistent phone number handling across systems
- **Location Services** - GPS coordinates with fallback address entry

### Real-time Synchronization
- **Background Sync** - All user actions automatically saved to database
- **Conflict Resolution** - Smart merging of local and remote data
- **Offline Support** - Continue working when database is unavailable
- **Auto-refresh** - Live updates every 30 seconds in community sections

### Community Engagement
- **Issue Prioritization** - Vote on issues to influence municipal priorities
- **Public Discussion** - Comment threads for each reported issue
- **Progress Tracking** - Real-time status updates from municipal departments
- **Social Validation** - Community verification of issue importance and resolution

## 🌐 Deployment Options

### Static Hosting
- **GitHub Pages** - Free hosting with automatic deployments
- **Netlify** - Advanced deployment with form handling
- **Vercel** - Edge deployment with serverless functions
- **Traditional Hosting** - Any web server with HTML/JS/CSS support

### CDN Integration
- All external dependencies loaded via CDN for optimal performance
- Supabase integration requires API key configuration
- Images and assets can be served from CDN for global performance

## 📈 Performance Features

### Optimization
- **Lazy Loading** - Images and components loaded on demand
- **Code Splitting** - Modular JavaScript for faster initial load
- **Caching Strategy** - Smart caching of user data and preferences
- **Compression** - Minified assets for production deployment

### Scalability
- **Database Indexing** - Optimized queries for large datasets
- **Connection Pooling** - Efficient database connection management
- **Real-time Subscriptions** - Supabase real-time for live updates
- **Rate Limiting** - Protection against abuse and spam

## 🔐 Security & Privacy

### Data Protection
- **Encrypted Storage** - All sensitive data encrypted in transit and at rest
- **User Anonymity** - Options for anonymous issue reporting
- **Data Minimization** - Only collect necessary information
- **Right to Deletion** - Users can delete their accounts and data

### Access Control
- **Role-based Permissions** - Different access levels for users, departments, admins
- **Row Level Security** - Database-level access control
- **API Authentication** - Secure endpoints with proper authorization
- **Session Management** - Secure user sessions with automatic timeout

## 📞 Support & Contributing

### Getting Help
- Check `debug/DEBUG.md` for troubleshooting guides
- Use debug tools to identify issues
- Review console logs for error information
- Check `SUPABASE_INTEGRATION.md` for database setup

### Contributing
1. Fork the repository
2. Create feature branch
3. Implement changes with tests
4. Update documentation
5. Submit pull request with detailed description

### Bug Reports
Include the following information:
- Browser and version
- Steps to reproduce
- Console error messages
- Output from relevant debug functions

## 📄 License

This project is developed for civic engagement and community improvement. Please ensure proper licensing and attribution for any production deployments.

---

## 🎉 Making Jharkhand Better Together!

This platform represents a modern approach to civic engagement, connecting citizens directly with their local government while fostering community collaboration and transparency.

**Ready to get started?** Open `index.html` and begin exploring the platform, or dive into `debug/DEBUG.md` for development guidance.

*For technical integration details, see `SUPABASE_INTEGRATION.md` for complete database setup and API documentation.*
Author - Deepanshu
mapfixed