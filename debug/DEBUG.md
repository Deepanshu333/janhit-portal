# 🔧 Debug Tools Documentation

This folder contains debugging tools for the Civic Reporter application to help troubleshoot issues with user data, Supabase integration, and system functionality.

## 📁 Files

- `debug-tools.js` - Main debugging functions library
- `DEBUG.md` - This documentation file

## 🛠️ Available Debug Functions

### Core Debug Functions

#### `debugUserData()`
**Purpose**: Comprehensive analysis of user authentication and profile data
**Usage**: 
```javascript
debugUserData()
```
**What it checks**:
- ✅ Login status
- 📋 LocalStorage user data structure
- 📧 Email field detection and mapping
- 📞 Phone number extraction
- 📊 Supabase profile data
- 🖥️ Current UI element values

#### `debugEmailIssue()`
**Purpose**: Specific debugging for email field issues
**Usage**:
```javascript
debugEmailIssue()
```
**What it does**:
- Scans all user data fields for email addresses
- Tests current field mapping logic
- Identifies potential email fields containing "@" symbol

#### `debugSupabase()`
**Purpose**: Test Supabase connectivity and functionality
**Usage**:
```javascript
debugSupabase()
```
**What it checks**:
- 🔧 Supabase client initialization
- 📡 Database connectivity
- 👤 User profile fetch capability
- 📋 User issues fetch functionality

#### `debugLocalStorage()`
**Purpose**: Inspect all localStorage data related to the app
**Usage**:
```javascript
debugLocalStorage()
```
**What it shows**:
- All civic reporter localStorage keys
- Data size and presence indicators
- Parsed JSON structure for user data

#### `debugIssueSync()`
**Purpose**: Test issue synchronization with Supabase
**Usage**:
```javascript
debugIssueSync()  // Uses default test data
debugIssueSync(customIssueData)  // Uses your custom data
```
**What it tests**:
- Issue sync functionality
- User data extraction for sync
- Database insertion process

### Utility Functions

#### `debugAll()`
**Purpose**: Run all debug tests in sequence
**Usage**:
```javascript
debugAll()
```
**What it does**:
- Executes all debug functions systematically
- Provides comprehensive system health check

#### `clearDebugLog()`
**Purpose**: Clear console and show available debug functions
**Usage**:
```javascript
clearDebugLog()
```

## 🚀 How to Use Debug Tools

### 1. Load Debug Tools
In your HTML file, include the debug script:
```html
<!-- Only include during development -->
<script src="debug/debug-tools.js"></script>
```

### 2. Open Browser Console
- Press `F12` or right-click → "Inspect Element"
- Go to "Console" tab

### 3. Run Debug Functions
```javascript
// Quick email troubleshooting
debugEmailIssue()

// Full user data analysis
debugUserData()

// Test Supabase connection
debugSupabase()

// Run everything
debugAll()
```

## 🔍 Common Troubleshooting Scenarios

### Email Field Issues
**Symptoms**: Email showing as empty in database
**Debug Steps**:
1. Run `debugEmailIssue()`
2. Look for "POTENTIAL EMAIL FIELD" entries
3. Check if field mapping needs updating

### User Profile Not Loading
**Symptoms**: Profile shows default values
**Debug Steps**:
1. Run `debugUserData()`
2. Check if localStorage contains user data
3. Verify Supabase profile fetch

### Supabase Connection Issues
**Symptoms**: Data not syncing to database
**Debug Steps**:
1. Run `debugSupabase()`
2. Check database connectivity
3. Verify authentication

### Issue Sync Problems
**Symptoms**: Issues not appearing in database
**Debug Steps**:
1. Run `debugIssueSync()`
2. Check user data availability
3. Verify field mapping

## 📋 Debug Output Examples

### Successful User Data Debug
```
🔍 === USER DATA DEBUG ===
Is Logged In: true

📋 LocalStorage Data: {fullName: "John Doe", phoneNumber: "1234567890", email: "john@example.com"}

🔍 All LocalStorage Fields:
  fullName: John Doe
  phoneNumber: 1234567890
  email: john@example.com

📧 Email Field Analysis:
  ✅ Found email: john@example.com
  ❌ Missing emailId
  ...

📊 Supabase Profile: {full_name: "John Doe", email: "john@example.com", ...}
✅ Profile UI initialization complete
```

### Email Field Issue Debug
```
📧 === EMAIL DEBUG ===
Raw userData: {name: "John", phone: "123", userEmailAddress: "john@example.com"}

🔍 All available fields: ['name', 'phone', 'userEmailAddress']

✅ POTENTIAL EMAIL FIELD - userEmailAddress: john@example.com

Our current email detection result: NOT FOUND
```

## ⚠️ Important Notes

### Development Only
- Debug tools should only be included during development
- Remove debug script references before production deployment

### Data Privacy
- Debug functions may log sensitive user data to console
- Only use in development environment
- Clear console logs before sharing screenshots

### Browser Compatibility
- Debug functions use modern JavaScript features
- Ensure browser supports async/await and arrow functions

## 🔧 Extending Debug Tools

To add new debug functions:

1. **Add function to `debug-tools.js`**:
```javascript
window.debugNewFeature = function() {
    console.log('🆕 === NEW FEATURE DEBUG ===');
    // Your debug logic here
    console.log('=== DEBUG COMPLETE ===\n');
};
```

2. **Update help in `clearDebugLog()`**:
```javascript
console.log('  - debugNewFeature() - Description of what it does');
```

3. **Add to `debugAll()` if needed**:
```javascript
window.debugAll = async function() {
    // ... existing functions
    debugNewFeature();
    // ...
};
```

## 📞 Support

If debug tools reveal issues that you can't resolve:

1. **Copy console output** from relevant debug function
2. **Note the specific symptoms** you're experiencing  
3. **Include browser and environment details**
4. **Provide steps to reproduce** the issue

The debug output will help identify the root cause and provide targeted solutions.