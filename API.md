# Activity Tracker API Documentation

This document describes the REST API endpoints for the Activity Tracker application.

## Base URL

```
http://localhost:3001/api
```

## Authentication

Most endpoints require authentication using JWT tokens. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## Response Format

All API responses follow this format:

```json
{
  "message": "Success message",
  "data": { ... },
  "error": "Error message (if applicable)"
}
```

## Endpoints

### Authentication

#### POST /auth/register
Register a new user account.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "message": "User registered successfully",
  "user": {
    "uuid": "user-uuid",
    "email": "john@example.com",
    "name": "John Doe"
  },
  "accessToken": "jwt-token"
}
```

#### POST /auth/login
Login with existing credentials.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "user": {
    "uuid": "user-uuid",
    "email": "john@example.com",
    "name": "John Doe"
  },
  "accessToken": "jwt-token"
}
```

#### GET /auth/me
Get current user information. Requires authentication.

**Response:**
```json
{
  "user": {
    "uuid": "user-uuid",
    "email": "john@example.com",
    "name": "John Doe"
  }
}
```

#### PUT /auth/profile
Update user profile. Requires authentication.

**Request Body:**
```json
{
  "name": "John Smith",
  "email": "johnsmith@example.com"
}
```

### Categories

#### GET /categories
Get all categories for the authenticated user.

**Response:**
```json
{
  "categories": [
    {
      "uuid": "category-uuid",
      "name": "Work",
      "color": "#EF4444",
      "icon": "briefcase",
      "created_at": "2023-01-01T00:00:00.000Z"
    }
  ]
}
```

#### POST /categories
Create a new category.

**Request Body:**
```json
{
  "name": "Exercise",
  "color": "#10B981",
  "icon": "dumbbell"
}
```

#### PUT /categories/:uuid
Update an existing category.

**Request Body:**
```json
{
  "name": "Updated Name",
  "color": "#8B5CF6",
  "icon": "star"
}
```

#### DELETE /categories/:uuid
Delete a category. Cannot delete categories with existing activities.

#### GET /categories/:uuid/stats
Get statistics for a specific category.

**Response:**
```json
{
  "stats": {
    "total_activities": 25,
    "total_duration": 7200,
    "avg_duration": 288,
    "activities_this_week": 5,
    "duration_this_week": 1800,
    "activities_today": 1,
    "duration_today": 300
  }
}
```

### Activities

#### GET /activities
Get activities for the authenticated user.

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 50, max: 100)
- `category_id` (optional): Filter by category UUID
- `date_from` (optional): ISO date string
- `date_to` (optional): ISO date string
- `is_active` (optional): Filter by active status

**Response:**
```json
{
  "activities": [
    {
      "uuid": "activity-uuid",
      "title": "Morning workout",
      "description": "Cardio and strength training",
      "start_time": "2023-01-01T08:00:00.000Z",
      "end_time": "2023-01-01T09:00:00.000Z",
      "duration": 3600,
      "is_active": false,
      "category_name": "Exercise",
      "category_color": "#10B981",
      "category_icon": "dumbbell"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 50,
    "total": 100,
    "pages": 2
  }
}
```

#### POST /activities
Start a new activity.

**Request Body:**
```json
{
  "title": "Team meeting",
  "description": "Weekly team sync",
  "category_id": "category-uuid",
  "start_time": "2023-01-01T10:00:00.000Z"
}
```

#### PUT /activities/:uuid
Update an existing activity.

**Request Body:**
```json
{
  "title": "Updated title",
  "description": "Updated description",
  "category_id": "category-uuid",
  "start_time": "2023-01-01T10:00:00.000Z",
  "end_time": "2023-01-01T11:00:00.000Z"
}
```

#### PUT /activities/:uuid/stop
Stop an active activity.

**Request Body:**
```json
{
  "end_time": "2023-01-01T11:00:00.000Z"
}
```

#### DELETE /activities/:uuid
Delete an activity.

#### GET /activities/active/current
Get the currently active activity for the user.

**Response:**
```json
{
  "activity": {
    "uuid": "activity-uuid",
    "title": "Current task",
    "start_time": "2023-01-01T10:00:00.000Z",
    "is_active": true,
    "category_name": "Work",
    "category_color": "#EF4444"
  }
}
```

### Analytics

#### GET /analytics/dashboard
Get dashboard overview data.

**Response:**
```json
{
  "today": {
    "activities_today": 3,
    "total_duration_today": 7200,
    "active_activities": 1
  },
  "week": {
    "activities_this_week": 15,
    "total_duration_week": 36000
  },
  "month": {
    "activities_this_month": 60,
    "total_duration_month": 144000
  },
  "top_categories": [
    {
      "name": "Work",
      "color": "#EF4444",
      "activity_count": 10,
      "total_duration": 18000
    }
  ],
  "recent_activities": [...]
}
```

#### GET /analytics/timeseries
Get time series data for charts.

**Query Parameters:**
- `period`: "day", "week", or "month"
- `days` (optional): Number of days to include (default: 30)

**Response:**
```json
{
  "timeseries": [
    {
      "period": "2023-01-01",
      "activity_count": 5,
      "total_duration": 7200,
      "unique_categories": 3
    }
  ]
}
```

#### GET /analytics/categories
Get category breakdown analytics.

**Query Parameters:**
- `period` (optional): "today", "week", "month", or "all"
- `date_from` (optional): ISO date string
- `date_to` (optional): ISO date string

**Response:**
```json
{
  "categories": [
    {
      "uuid": "category-uuid",
      "name": "Work",
      "color": "#EF4444",
      "activity_count": 25,
      "total_duration": 36000,
      "avg_duration": 1440,
      "percentage": "45.0"
    }
  ],
  "total_duration": 80000,
  "period": "week"
}
```

#### GET /analytics/insights
Get productivity insights and patterns.

**Response:**
```json
{
  "productive_days": [
    {
      "day_of_week": "Monday",
      "activity_count": 8,
      "total_duration": 14400
    }
  ],
  "productive_hours": [
    {
      "hour": "09",
      "activity_count": 15,
      "total_duration": 21600
    }
  ],
  "longest_activities": [...],
  "streaks": {
    "current_streak": 5,
    "max_streak": 12
  }
}
```

#### GET /analytics/export
Export activity data.

**Query Parameters:**
- `format` (optional): "json" or "csv" (default: "json")
- `date_from` (optional): ISO date string
- `date_to` (optional): ISO date string

**Response:**
Returns either JSON data or CSV file download.

## Error Responses

### 400 Bad Request
```json
{
  "error": "Validation failed",
  "details": [
    {
      "field": "email",
      "message": "Invalid email format"
    }
  ]
}
```

### 401 Unauthorized
```json
{
  "error": "Access token required"
}
```

### 403 Forbidden
```json
{
  "error": "Invalid token"
}
```

### 404 Not Found
```json
{
  "error": "Resource not found"
}
```

### 409 Conflict
```json
{
  "error": "User already exists"
}
```

### 500 Internal Server Error
```json
{
  "error": "Internal Server Error",
  "message": "Something went wrong"
}
```

## Rate Limiting

The API implements rate limiting:
- 100 requests per 15-minute window per IP address
- Authenticated requests have higher limits

## Data Formats

### Dates
All dates are in ISO 8601 format: `2023-01-01T10:00:00.000Z`

### Durations
Durations are in seconds (integer).

### Colors
Colors are in hex format: `#RRGGBB`

### UUIDs
All resource identifiers use UUID v4 format.

## Example Usage

### JavaScript (Axios)
```javascript
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3001/api',
  headers: {
    'Authorization': `Bearer ${token}`
  }
});

// Get activities
const activities = await api.get('/activities');

// Start new activity
const newActivity = await api.post('/activities', {
  title: 'New task',
  category_id: 'category-uuid'
});
```

### cURL
```bash
# Login
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password"}'

# Get activities (with token)
curl -X GET http://localhost:3001/api/activities \
  -H "Authorization: Bearer your-jwt-token"
```
