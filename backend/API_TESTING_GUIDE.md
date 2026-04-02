# WorkTrackPro API Testing Guide

## 🚀 Quick Start

### 1. Setup & Run Backend

```bash
# Install dependencies
pnpm install

# Create .env file (copy from .env.example)
cp .env.example .env

# Start MongoDB and Redis (if using Docker)
docker-compose up -d

# Seed test users
pnpm seed:users

# Start backend in development mode
pnpm start:dev
```

Backend will run on: http://localhost:4000
Swagger docs: http://localhost:4000/docs

---

## 🧪 Testing with Swagger UI

### Step 1: Open Swagger
Navigate to: http://localhost:4000/docs

### Step 2: Login to Get JWT Token

1. Find **Auth** section
2. Click on **POST /api/v1/auth/login**
3. Click **Try it out**
4. Use test credentials:

```json
{
  "email": "admin@test.com",
  "password": "password123"
}
```

5. Click **Execute**
6. Copy the `accessToken` from response

### Step 3: Authorize in Swagger

1. Click the **🔓 Authorize** button at the top right
2. In the popup, enter: `Bearer <paste_your_token_here>`
3. Click **Authorize**
4. Click **Close**

Now you can test all protected endpoints! 🎉

---

## 📝 API Flow Examples

### Example 1: Complete User Registration & Login Flow

#### 1.1 Register New User
**POST** `/api/v1/auth/register`

```json
{
  "fullName": "Test User",
  "email": "test@example.com",
  "password": "password123",
  "role": "employee"
}
```

**Response:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "fullName": "Test User",
    "email": "test@example.com",
    "role": "employee"
  }
}
```

#### 1.2 Login
**POST** `/api/v1/auth/login`

```json
{
  "email": "test@example.com",
  "password": "password123"
}
```

#### 1.3 Get Current User Profile
**GET** `/api/v1/auth/me`

Headers: `Authorization: Bearer <your_token>`

**Response:**
```json
{
  "sub": "507f1f77bcf86cd799439011",
  "email": "test@example.com",
  "role": "employee"
}
```

---

### Example 2: Company & Team Setup

#### 2.1 Create Company
**POST** `/api/v1/companies`

```json
{
  "name": "Acme Corp",
  "description": "Software development company"
}
```

**Response:**
```json
{
  "_id": "60d5ec49f1b2c72b8c8e4f1a",
  "name": "Acme Corp",
  "ownerId": "507f1f77bcf86cd799439011",
  "createdAt": "2024-01-15T10:30:00.000Z"
}
```

#### 2.2 Create Team
**POST** `/api/v1/teams`

```json
{
  "companyId": "60d5ec49f1b2c72b8c8e4f1a",
  "name": "Development Team",
  "description": "Backend developers",
  "memberIds": ["507f1f77bcf86cd799439011"]
}
```

---

### Example 3: Project & Task Management

#### 3.1 Create Project
**POST** `/api/v1/projects`

```json
{
  "companyId": "60d5ec49f1b2c72b8c8e4f1a",
  "name": "Mobile App",
  "description": "iOS and Android app development",
  "status": "active"
}
```

#### 3.2 Create Task
**POST** `/api/v1/tasks`

```json
{
  "projectId": "60d5ec49f1b2c72b8c8e4f1b",
  "title": "Implement login screen",
  "description": "Create UI for user authentication",
  "assignedTo": "507f1f77bcf86cd799439011",
  "status": "in-progress",
  "priority": "high"
}
```

---

### Example 4: Time Tracking Flow

#### 4.1 Clock In (Attendance)
**POST** `/api/v1/attendance/clock-in`

```json
{
  "companyId": "60d5ec49f1b2c72b8c8e4f1a"
}
```

#### 4.2 Start Time Entry
**POST** `/api/v1/time-entries/start`

```json
{
  "projectId": "60d5ec49f1b2c72b8c8e4f1b",
  "taskId": "60d5ec49f1b2c72b8c8e4f1c",
  "description": "Working on login feature"
}
```

#### 4.3 Stop Time Entry
**POST** `/api/v1/time-entries/stop`

```json
{
  "timeEntryId": "60d5ec49f1b2c72b8c8e4f1d"
}
```

#### 4.4 Clock Out
**POST** `/api/v1/attendance/clock-out`

```json
{
  "attendanceId": "60d5ec49f1b2c72b8c8e4f1e"
}
```

---

### Example 5: Activity & Screenshot Tracking

#### 5.1 Upload Screenshot
**POST** `/api/v1/screenshots/upload`

Form Data:
- `file`: (select image file)
- `timeEntryId`: "60d5ec49f1b2c72b8c8e4f1d"

#### 5.2 Log Activity Event
**POST** `/api/v1/activity/events`

```json
{
  "timeEntryId": "60d5ec49f1b2c72b8c8e4f1d",
  "eventType": "keyboard",
  "metadata": {
    "keyCount": 150
  }
}
```

---

## 🧪 Test Users (After running `pnpm seed:users`)

| Role     | Email                | Password     |
|----------|---------------------|--------------|
| Admin    | admin@test.com      | password123  |
| Manager  | manager@test.com    | password123  |
| Employee | employee@test.com   | password123  |

---

## 🔐 Authentication Notes

### Protected Endpoints
All endpoints except `/auth/register` and `/auth/login` require authentication.

### How to Add Token in Swagger
1. Login to get token
2. Click **Authorize** button (🔓)
3. Enter: `Bearer <your_token>`
4. Token persists across page reloads

### How to Add Token in Postman
1. Go to **Authorization** tab
2. Select **Bearer Token**
3. Paste your token

### How to Add Token in cURL
```bash
curl -H "Authorization: Bearer <your_token>" \
  http://localhost:4000/api/v1/auth/me
```

---

## 📊 Common API Patterns

### Pagination
Most list endpoints support pagination:
```
GET /api/v1/projects?page=1&limit=10
```

### Filtering
```
GET /api/v1/tasks?status=in-progress&priority=high
```

### Sorting
```
GET /api/v1/time-entries?sortBy=createdAt&order=desc
```

---

## ❌ Common Errors

### 401 Unauthorized
- Token missing or invalid
- Token expired (default: 7 days)
- Solution: Login again to get new token

### 403 Forbidden
- User doesn't have permission
- Check role requirements in API docs

### 400 Bad Request
- Validation error
- Check request body format
- Read error message for details

### 409 Conflict
- Resource already exists (e.g., email already registered)

---

## 🛠️ Troubleshooting

### Swagger not loading?
- Check if backend is running: `pnpm start:dev`
- Visit: http://localhost:4000/docs

### Can't login?
- Run seed script: `pnpm seed:users`
- Check MongoDB is running
- Check .env file has correct MONGO_URI

### Token not working?
- Make sure you added "Bearer " prefix
- Check token hasn't expired
- Try logging in again

---

## 📚 Additional Resources

- **Swagger UI**: http://localhost:4000/docs
- **API Base URL**: http://localhost:4000/api/v1
- **Backend README**: See README_BACKEND.md

---

## 💡 Pro Tips

1. **Use Swagger's "Try it out"** - It's the easiest way to test
2. **Keep token handy** - Copy it to a text file for quick access
3. **Test in order** - Follow the API flow (register → login → create company → etc.)
4. **Check response IDs** - You'll need them for subsequent requests
5. **Use test users** - Faster than creating new accounts each time

Happy Testing! 🚀
