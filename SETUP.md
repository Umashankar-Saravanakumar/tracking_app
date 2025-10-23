# Activity Tracker Setup Guide

This guide will help you set up and run the Activity Tracker application on your local machine.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v16 or higher) - [Download here](https://nodejs.org/)
- **npm** (comes with Node.js)
- **Git** - [Download here](https://git-scm.com/)
- **Docker** (optional, for production deployment) - [Download here](https://docker.com/)

## Quick Start (Development)

1. **Clone the repository** (if not already done):
   ```bash
   git clone <your-repo-url>
   cd tracking_app
   ```

2. **Set up environment variables**:
   ```bash
   cp .env.example .env
   ```
   Edit the `.env` file with your preferred settings.

3. **Run the development setup**:
   ```bash
   # Make the deploy script executable (Linux/Mac)
   chmod +x deploy.sh
   
   # Start development servers
   ./deploy.sh dev
   ```

   **For Windows users**, run the commands manually:
   ```cmd
   # Terminal 1 - Backend
   cd backend
   npm install
   npm run dev

   # Terminal 2 - Web Frontend
   cd web
   npm install
   npm start
   ```

4. **Access the application**:
   - Web App: http://localhost:3000
   - API: http://localhost:3001
   - API Health Check: http://localhost:3001/health

## Manual Setup

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   ```bash
   cp .env.example .env
   ```
   Edit the `.env` file with your configuration.

4. Initialize the database:
   ```bash
   npm run migrate
   ```

5. Start the development server:
   ```bash
   npm run dev
   ```

### Web Frontend Setup

1. Navigate to the web directory:
   ```bash
   cd web
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```

### Mobile App Setup (Optional)

1. Install Expo CLI globally:
   ```bash
   npm install -g @expo/cli
   ```

2. Navigate to the mobile directory:
   ```bash
   cd mobile
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

4. Update the API URL in `src/utils/api.js`:
   ```javascript
   const API_BASE_URL = 'http://YOUR_LOCAL_IP:3001/api';
   ```

5. Start the Expo development server:
   ```bash
   npm start
   ```

6. Use the Expo Go app on your phone to scan the QR code and run the app.

## Production Deployment

### Using Docker (Recommended)

1. Ensure Docker and Docker Compose are installed.

2. Set up environment variables:
   ```bash
   cp .env.example .env
   ```
   Edit the `.env` file for production settings.

3. Deploy using the script:
   ```bash
   ./deploy.sh prod
   ```

   Or manually:
   ```bash
   docker-compose up --build -d
   ```

4. Access the application:
   - Web App: http://localhost:3000
   - API: http://localhost:3001

### Manual Production Deployment

#### Backend

1. Build and start the backend:
   ```bash
   cd backend
   npm install --production
   npm start
   ```

#### Web Frontend

1. Build the frontend:
   ```bash
   cd web
   npm install
   npm run build
   ```

2. Serve the built files using a web server like nginx or serve them with a simple HTTP server.

## Environment Variables

### Backend (.env)
```env
PORT=3001
JWT_SECRET=your-super-secret-jwt-key
NODE_ENV=development
DB_PATH=./data/activities.db
CORS_ORIGIN=http://localhost:3000
```

### Web Frontend
```env
REACT_APP_API_URL=http://localhost:3001/api
```

## Database

The application uses SQLite by default, which requires no additional setup. The database file will be created automatically when you first run the backend.

For production, you might want to consider using PostgreSQL or MySQL. Update the database configuration in the backend accordingly.

## Troubleshooting

### Common Issues

1. **Port already in use**:
   - Change the PORT in your `.env` file
   - Kill the process using the port: `lsof -ti:3001 | xargs kill -9` (Mac/Linux)

2. **Database connection issues**:
   - Ensure the `data` directory exists in the backend folder
   - Check file permissions

3. **CORS errors**:
   - Ensure CORS_ORIGIN in backend `.env` matches your frontend URL
   - Check that both frontend and backend are running

4. **Mobile app can't connect to API**:
   - Use your computer's local IP address instead of localhost
   - Ensure your phone and computer are on the same network
   - Check firewall settings

### Getting Help

If you encounter issues:

1. Check the console logs in your browser's developer tools
2. Check the terminal output for error messages
3. Ensure all dependencies are installed correctly
4. Verify environment variables are set correctly

## Next Steps

Once the application is running:

1. Register a new account or log in
2. Create some activity categories
3. Start tracking your first activity
4. Explore the analytics dashboard

## Development Tips

- The backend API documentation is available at `/health` endpoint
- Use the browser's developer tools to inspect network requests
- Check the database file directly if needed (SQLite browser extensions available)
- Hot reload is enabled for both frontend and backend in development mode

## Security Notes

- Change the default JWT_SECRET in production
- Use HTTPS in production
- Consider implementing rate limiting for production use
- Regularly update dependencies for security patches
