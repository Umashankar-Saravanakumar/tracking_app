# Getting Started with Activity Tracker

Welcome to your new Activity Tracker application! This guide will help you get up and running quickly.

## 🚀 Quick Start (5 minutes)

### Option 1: Automated Setup (Recommended)

1. **Open a terminal** in the project root directory
2. **Copy environment file**:
   ```bash
   cp .env.example .env
   ```
3. **Start development servers**:
   ```bash
   # On Linux/Mac
   chmod +x deploy.sh
   ./deploy.sh dev
   
   # On Windows
   # Run the commands in SETUP.md manually
   ```
4. **Open your browser** and go to http://localhost:3000
5. **Create your account** and start tracking activities!

### Option 2: Manual Setup

**Terminal 1 - Backend:**
```bash
cd backend
npm install
npm run dev
```

**Terminal 2 - Web App:**
```bash
cd web
npm install
npm start
```

**Access the app:** http://localhost:3000

## 📱 First Steps

### 1. Create Your Account
- Go to http://localhost:3000
- Click "Sign up" 
- Fill in your details and create an account

### 2. Set Up Categories
- Navigate to the "Categories" tab
- You'll see default categories (Work, Exercise, Study, etc.)
- Add your own custom categories with colors and icons

### 3. Start Your First Activity
- Go to the "Dashboard"
- Click the blue "+" button
- Enter an activity title and select a category
- Click "Start" to begin tracking

### 4. Explore Analytics
- Let the activity run for a few minutes
- Stop the activity using the "Stop" button
- Visit the "Analytics" tab to see your data visualized

## 🎯 Key Features to Try

### Real-Time Tracking
- ✅ Start an activity and watch the timer count up
- ✅ The active activity shows in the sidebar
- ✅ Stop activities when you're done

### Category Management
- ✅ Create categories for different types of work
- ✅ Use colors to visually organize your activities
- ✅ View statistics for each category

### Analytics Dashboard
- ✅ See daily, weekly, and monthly summaries
- ✅ View charts showing your activity patterns
- ✅ Track your productivity streaks

### Activity Management
- ✅ View all your past activities
- ✅ Edit activity details and times
- ✅ Search and filter your activities

## 📊 Understanding Your Data

### Dashboard Metrics
- **Today's Activities**: Number of activities started today
- **Total Duration**: Time spent on activities today
- **Active Now**: Currently running activities
- **This Week/Month**: Broader time period summaries

### Analytics Insights
- **Time Series**: See trends over time
- **Category Breakdown**: Which categories take most time
- **Productive Days**: Your most active days of the week
- **Streaks**: Consecutive days with activities

## 🔧 Customization Tips

### Environment Configuration
Edit `.env` file to customize:
- API port (default: 3001)
- Web app port (default: 3000)
- JWT secret for security
- Database location

### Adding Categories
Best practices for categories:
- Keep them broad enough to be reusable
- Use distinct colors for easy recognition
- Choose meaningful icons
- Examples: Work, Personal, Learning, Health, Creative

### Activity Naming
Good activity titles:
- Be specific: "Team standup meeting" vs "Meeting"
- Include context: "React component development"
- Use consistent naming patterns

## 📱 Mobile App (Optional)

### Setup Mobile App
1. Install Expo CLI: `npm install -g @expo/cli`
2. Navigate to mobile folder: `cd mobile`
3. Install dependencies: `npm install`
4. Update API URL in `src/utils/api.js` with your computer's IP
5. Start Expo: `npm start`
6. Scan QR code with Expo Go app on your phone

### Mobile Features
- Dashboard with active activity timer
- Quick activity start/stop
- Basic activity and category management
- Synchronized with web app data

## 🛠️ Troubleshooting

### Common Issues

**Port Already in Use:**
- Change PORT in `.env` file
- Or kill the process: `lsof -ti:3001 | xargs kill -9`

**Can't Connect to API:**
- Ensure backend is running on port 3001
- Check CORS_ORIGIN in backend `.env`
- Verify no firewall blocking connections

**Database Issues:**
- Check if `backend/data/` directory exists
- Ensure write permissions for database file
- Delete database file to reset (will lose data)

**Mobile App Can't Connect:**
- Use your computer's IP address, not localhost
- Ensure phone and computer on same network
- Check firewall settings

### Getting Help
1. Check browser console for errors (F12)
2. Check terminal output for error messages
3. Verify all dependencies installed correctly
4. Ensure environment variables are set

## 🎉 What's Next?

### Immediate Goals
- [ ] Track activities for a full day
- [ ] Create 3-5 meaningful categories
- [ ] Review your first analytics report
- [ ] Try the mobile app

### Advanced Usage
- [ ] Export your data for external analysis
- [ ] Set up production deployment with Docker
- [ ] Customize the UI colors and branding
- [ ] Integrate with external calendars (future feature)

### Productivity Tips
- **Start small**: Begin with just 2-3 categories
- **Be consistent**: Try to track activities daily
- **Review regularly**: Check analytics weekly
- **Adjust categories**: Refine based on your patterns
- **Use mobile app**: Track on-the-go activities

## 📚 Additional Resources

- **API Documentation**: See `API.md` for complete API reference
- **Setup Guide**: See `SETUP.md` for detailed installation
- **Features Overview**: See `FEATURES.md` for all capabilities
- **Project README**: See `README.md` for project overview

## 🤝 Contributing

This is your personal activity tracker, but you can:
- Customize the code for your needs
- Add new features you want
- Share improvements with others
- Use as a learning project

## 🎯 Success Metrics

After one week of use, you should be able to:
- ✅ See patterns in your daily activities
- ✅ Identify your most productive times
- ✅ Track time spent on different categories
- ✅ Have a clear picture of how you spend your time

## 🔮 Future Enhancements

Potential features you could add:
- Team collaboration and shared workspaces
- Calendar integration (Google Calendar, Outlook)
- Advanced reporting and goal setting
- Time blocking and scheduling
- Integration with other productivity tools
- Machine learning insights
- Automated activity detection

---

**Happy tracking!** 🎉

Remember: The goal is to understand your time usage patterns and make informed decisions about how you spend your time. Start simple, be consistent, and let the data guide your productivity improvements.
