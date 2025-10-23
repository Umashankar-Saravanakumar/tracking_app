# Daily Activity Tracker

A comprehensive cross-platform application to track your daily activities with real-time analytics and insights. Built with modern web and mobile technologies for seamless productivity tracking.

## ✨ Features

### 🎯 Core Functionality
- **⏱️ Real-Time Tracking**: Start/stop timers with live duration display
- **📊 Smart Categories**: Organize activities with custom colors and icons
- **📈 Rich Analytics**: Interactive charts and productivity insights
- **🔐 Secure Authentication**: JWT-based user accounts and data protection
- **📱 Cross-Platform**: Web app, mobile app, and API

### 📊 Analytics & Insights
- **Dashboard Overview**: Today's activities, weekly/monthly summaries
- **Time Series Charts**: Visual trends and patterns over time
- **Category Breakdown**: Pie charts and detailed time distribution
- **Productivity Insights**: Peak hours, productive days, activity streaks
- **Data Export**: CSV/JSON export for external analysis

### 🎨 User Experience
- **Modern UI**: Clean, intuitive design with TailwindCSS
- **Responsive Design**: Works perfectly on all screen sizes
- **Real-Time Updates**: Live activity timers and instant feedback
- **Dark Mode Ready**: Prepared for theme customization
- **Accessibility**: ARIA labels and keyboard navigation

## 🏗️ Architecture

```
tracking_app/
├── 🖥️  backend/         # Node.js/Express API server
│   ├── src/routes/      # API endpoints (auth, activities, analytics)
│   ├── src/database/    # SQLite database and migrations
│   └── src/middleware/  # Authentication and security
├── 🌐 web/             # React web application
│   ├── src/pages/       # Main application pages
│   ├── src/components/  # Reusable UI components
│   └── src/contexts/    # React context providers
├── 📱 mobile/          # React Native mobile app
│   ├── src/screens/     # Mobile app screens
│   ├── src/contexts/    # Shared state management
│   └── src/utils/       # API and utility functions
├── 🐳 Docker files     # Containerization setup
└── 📚 Documentation    # Comprehensive guides
```

## 🚀 Quick Start

### Option 1: Automated Setup (Recommended)
```bash
# Copy environment configuration
cp .env.example .env

# Start development servers (Linux/Mac)
chmod +x deploy.sh
./deploy.sh dev

# Access the application
# Web: http://localhost:3000
# API: http://localhost:3001
```

### Option 2: Manual Setup
```bash
# Terminal 1 - Backend API
cd backend
npm install
npm run dev

# Terminal 2 - Web Application
cd web
npm install
npm start

# Terminal 3 - Mobile App (Optional)
cd mobile
npm install
npm start
```

### Option 3: Production Deployment
```bash
# Using Docker
./deploy.sh prod

# Or manually with Docker Compose
docker-compose up --build -d
```

## 💻 Tech Stack

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js with security middleware
- **Database**: SQLite (production-ready, easily upgradeable)
- **Authentication**: JWT tokens with bcrypt password hashing
- **Validation**: Express-validator for input sanitization
- **Security**: Helmet, CORS, rate limiting

### Web Frontend
- **Framework**: React 18 with TypeScript support
- **Styling**: TailwindCSS + Shadcn/UI components
- **State Management**: React Query for server state
- **Routing**: React Router v6 with protected routes
- **Forms**: React Hook Form with validation
- **Charts**: Recharts for analytics visualization

### Mobile App
- **Framework**: React Native with Expo
- **UI Library**: React Native Paper (Material Design)
- **Navigation**: React Navigation v6
- **State**: React Context + AsyncStorage
- **Platform**: iOS and Android support

### DevOps & Deployment
- **Containerization**: Docker and Docker Compose
- **Reverse Proxy**: Nginx configuration
- **Process Management**: PM2 ready
- **Environment**: Flexible configuration management
- **Health Checks**: API monitoring and status endpoints

## 📖 Documentation

- **[🚀 Getting Started](GETTING_STARTED.md)** - Quick start guide and first steps
- **[⚙️ Setup Guide](SETUP.md)** - Detailed installation instructions
- **[🔌 API Reference](API.md)** - Complete API documentation
- **[✨ Features Overview](FEATURES.md)** - Comprehensive feature list
- **[🏗️ Architecture](docs/ARCHITECTURE.md)** - Technical architecture details

## 🎯 Getting Started

1. **Clone and Setup**:
   ```bash
   git clone <repository-url>
   cd tracking_app
   cp .env.example .env
   ```

2. **Start Development**:
   ```bash
   ./deploy.sh dev  # Automated
   # OR follow manual setup in SETUP.md
   ```

3. **Create Account**:
   - Open http://localhost:3000
   - Register a new account
   - Start tracking your first activity!

4. **Explore Features**:
   - Create custom categories
   - Track activities with real-time timers
   - View analytics and insights
   - Try the mobile app (optional)

## 🔧 Configuration

### Environment Variables
```env
# Backend
PORT=3001
JWT_SECRET=your-secret-key
DB_PATH=./data/activities.db
CORS_ORIGIN=http://localhost:3000

# Frontend
REACT_APP_API_URL=http://localhost:3001/api
```

### Database
- **Development**: SQLite (zero configuration)
- **Production**: SQLite (easily upgradeable to PostgreSQL/MySQL)
- **Migrations**: Automatic schema management
- **Backup**: Simple file-based backup system

## 🚀 Deployment Options

### Development
- **Local Development**: Hot reload for both frontend and backend
- **API Testing**: Built-in health checks and error handling
- **Database**: Automatic SQLite setup and migrations

### Production
- **Docker**: Complete containerization with docker-compose
- **Traditional**: Manual deployment with PM2 or systemd
- **Cloud**: Ready for AWS, Google Cloud, or Azure deployment
- **CDN**: Static asset optimization and caching

## 🤝 Contributing

This is a complete, production-ready application that you can:
- **Customize**: Modify for your specific needs
- **Extend**: Add new features and integrations
- **Learn**: Use as a reference for full-stack development
- **Deploy**: Run in production environments

## 📊 Project Stats

- **Backend**: 15+ API endpoints with full CRUD operations
- **Frontend**: 10+ React components with responsive design
- **Mobile**: Cross-platform app with native performance
- **Database**: Comprehensive schema with relationships
- **Security**: JWT authentication, input validation, rate limiting
- **Documentation**: 1000+ lines of comprehensive guides

## 🔮 Future Enhancements

- **Team Collaboration**: Multi-user workspaces
- **Calendar Integration**: Google Calendar, Outlook sync
- **Advanced Analytics**: Machine learning insights
- **Goal Setting**: Time-based objectives and tracking
- **Integrations**: Slack, Trello, GitHub webhooks
- **Mobile Features**: Push notifications, offline support

## 📄 License

MIT License - Feel free to use this project for personal or commercial purposes.

---

**Ready to start tracking your productivity?** 

👉 **[Get Started Now](GETTING_STARTED.md)** 👈

Built with ❤️ for productivity enthusiasts and developers learning full-stack development.
