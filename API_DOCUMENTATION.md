# API Documentation - User Management Endpoints

## Authentication

All requests require Bearer token in Authorization header:
```
Authorization: Bearer <jwt_token>
```

---

## User Management Endpoints

### 1. Get All Users
**Endpoint:** `GET /api/users`  
**Authentication:** Required (Super Admin only)  
**Query Parameters:**
- `search` - Search by name or email
- `role` - Filter by role (super_admin, admin, instructor, student)
- `status` - Filter by status (active, inactive, locked)

**Request:**
```bash
GET /api/users?search=john&role=admin&status=active
```

**Response (200):**
```json
{
  "success": true,
  "count": 5,
  "users": [
    {
      "_id": "64f5a1b2c3d4e5f6g7h8i9j0",
      "fullName": "John Admin",
      "email": "john@taekwondo.com",
      "role": "admin",
      "status": "active",
      "phone": "+977-1-1234567",
      "photo": "",
      "lastLogin": "2026-07-11T08:30:00Z",
      "failedLoginAttempts": 0,
      "createdAt": "2026-07-10T10:00:00Z",
      "updatedAt": "2026-07-11T08:30:00Z"
    }
    // ... more users
  ]
}
```

---

### 2. Get User Statistics
**Endpoint:** `GET /api/users/stats`  
**Authentication:** Required (Super Admin only)

**Request:**
```bash
GET /api/users/stats
```

**Response (200):**
```json
{
  "success": true,
  "stats": {
    "totalUsers": 12,
    "byRole": {
      "superAdmins": 1,
      "admins": 2,
      "instructors": 3,
      "students": 6
    },
    "byStatus": {
      "active": 11,
      "inactive": 1,
      "locked": 0
    }
  }
}
```

---

### 3. Get User by ID
**Endpoint:** `GET /api/users/:id`  
**Authentication:** Required (Super Admin only)  
**Parameters:**
- `id` - User ID (MongoDB ObjectId)

**Request:**
```bash
GET /api/users/64f5a1b2c3d4e5f6g7h8i9j0
```

**Response (200):**
```json
{
  "success": true,
  "user": {
    "_id": "64f5a1b2c3d4e5f6g7h8i9j0",
    "fullName": "John Admin",
    "email": "john@taekwondo.com",
    "role": "admin",
    "status": "active",
    "phone": "+977-1-1234567",
    "createdAt": "2026-07-10T10:00:00Z"
  }
}
```

**Error Responses:**
- `404 Not Found` - User doesn't exist

---

### 4. Create New User
**Endpoint:** `POST /api/users`  
**Authentication:** Required (Super Admin only)  
**Body Parameters:**
- `fullName` *(required)* - User's full name
- `email` *(required)* - User's email (must be unique)
- `role` *(required)* - Role: "admin" or "instructor"
- `phone` *(optional)* - Phone number

**Request:**
```bash
POST /api/users
Content-Type: application/json

{
  "fullName": "Jane Instructor",
  "email": "jane@taekwondo.com",
  "role": "instructor",
  "phone": "+977-1-9876543"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "User created successfully",
  "credentials": {
    "email": "jane@taekwondo.com",
    "tempPassword": "a1b2c3d4"
  },
  "user": {
    "_id": "64f5a1b2c3d4e5f6g7h8i9j0",
    "fullName": "Jane Instructor",
    "email": "jane@taekwondo.com",
    "role": "instructor",
    "status": "active",
    "phone": "+977-1-9876543",
    "createdAt": "2026-07-11T08:45:00Z"
  }
}
```

**Error Responses:**
- `400 Bad Request` - Missing required fields
- `400 Bad Request` - Email already exists
- `400 Bad Request` - Invalid role

---

### 5. Update User
**Endpoint:** `PUT /api/users/:id`  
**Authentication:** Required (Super Admin only)  
**Parameters:**
- `id` - User ID

**Body Parameters:**
- `fullName` *(optional)* - Updated full name
- `phone` *(optional)* - Updated phone number
- `photo` *(optional)* - Photo URL

**Request:**
```bash
PUT /api/users/64f5a1b2c3d4e5f6g7h8i9j0
Content-Type: application/json

{
  "fullName": "Jane Instructor Updated",
  "phone": "+977-1-5555555"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "User updated successfully",
  "user": {
    "_id": "64f5a1b2c3d4e5f6g7h8i9j0",
    "fullName": "Jane Instructor Updated",
    "email": "jane@taekwondo.com",
    "phone": "+977-1-5555555",
    "updatedAt": "2026-07-11T09:00:00Z"
  }
}
```

---

### 6. Change User Role
**Endpoint:** `PATCH /api/users/:id/role`  
**Authentication:** Required (Super Admin only)  
**Parameters:**
- `id` - User ID

**Body Parameters:**
- `role` *(required)* - New role: "admin", "instructor", or "student"

**Request:**
```bash
PATCH /api/users/64f5a1b2c3d4e5f6g7h8i9j0/role
Content-Type: application/json

{
  "role": "student"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "User role updated successfully",
  "user": {
    "_id": "64f5a1b2c3d4e5f6g7h8i9j0",
    "role": "student"
  }
}
```

**Error Responses:**
- `403 Forbidden` - Cannot change Super Admin role
- `400 Bad Request` - Invalid role

---

### 7. Toggle User Status
**Endpoint:** `PATCH /api/users/:id/status`  
**Authentication:** Required (Super Admin only)  
**Parameters:**
- `id` - User ID

**Body Parameters:**
- `status` *(required)* - New status: "active", "inactive", or "locked"

**Request:**
```bash
PATCH /api/users/64f5a1b2c3d4e5f6g7h8i9j0/status
Content-Type: application/json

{
  "status": "inactive"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "User status updated to inactive",
  "user": {
    "_id": "64f5a1b2c3d4e5f6g7h8i9j0",
    "status": "inactive"
  }
}
```

**Error Responses:**
- `403 Forbidden` - Cannot deactivate Super Admin
- `400 Bad Request` - Invalid status

---

### 8. Reset User Password
**Endpoint:** `POST /api/users/:id/reset-password`  
**Authentication:** Required (Super Admin only)  
**Parameters:**
- `id` - User ID

**Request:**
```bash
POST /api/users/64f5a1b2c3d4e5f6g7h8i9j0/reset-password
```

**Response (200):**
```json
{
  "success": true,
  "message": "Password reset successfully",
  "credentials": {
    "email": "jane@taekwondo.com",
    "tempPassword": "x9y8z7w6"
  }
}
```

---

### 9. Unlock User Account
**Endpoint:** `PATCH /api/users/:id/unlock`  
**Authentication:** Required (Super Admin only)  
**Parameters:**
- `id` - User ID

**Request:**
```bash
PATCH /api/users/64f5a1b2c3d4e5f6g7h8i9j0/unlock
```

**Response (200):**
```json
{
  "success": true,
  "message": "User account unlocked",
  "user": {
    "_id": "64f5a1b2c3d4e5f6g7h8i9j0",
    "status": "active",
    "accountLockedUntil": null,
    "failedLoginAttempts": 0
  }
}
```

---

### 10. Delete User
**Endpoint:** `DELETE /api/users/:id`  
**Authentication:** Required (Super Admin only)  
**Parameters:**
- `id` - User ID

**Request:**
```bash
DELETE /api/users/64f5a1b2c3d4e5f6g7h8i9j0
```

**Response (200):**
```json
{
  "success": true,
  "message": "User deleted successfully"
}
```

**Error Responses:**
- `403 Forbidden` - Cannot delete Super Admin
- `404 Not Found` - User doesn't exist

---

## Authentication Endpoints

### 1. Login
**Endpoint:** `POST /api/auth/login`  
**Authentication:** Not required

**Request:**
```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@taekwondo.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "64f5a1b2c3d4e5f6g7h8i9j0",
    "fullName": "John Admin",
    "email": "john@taekwondo.com",
    "role": "admin",
    "status": "active"
  }
}
```

**Error Responses:**
- `404 Not Found` - User not found
- `401 Unauthorized` - Invalid password
- `403 Forbidden` - Account locked/inactive

---

### 2. Get Current User
**Endpoint:** `GET /api/auth/me`  
**Authentication:** Required

**Request:**
```bash
GET /api/auth/me
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "user": {
    "_id": "64f5a1b2c3d4e5f6g7h8i9j0",
    "fullName": "John Admin",
    "email": "john@taekwondo.com",
    "role": "admin",
    "status": "active"
  }
}
```

---

### 3. Register Student
**Endpoint:** `POST /api/auth/register`  
**Authentication:** Not required (Public endpoint)

**Request:**
```bash
POST /api/auth/register
Content-Type: application/json

{
  "fullName": "New Student",
  "email": "student@example.com",
  "password": "password123"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Registration Successful",
  "user": {
    "_id": "64f5a1b2c3d4e5f6g7h8i9j0",
    "fullName": "New Student",
    "email": "student@example.com",
    "role": "student",
    "status": "active"
  }
}
```

**Error Responses:**
- `400 Bad Request` - Email already exists
- `403 Forbidden` - Cannot register as admin/instructor

---

## Error Responses

### Common Error Format:
```json
{
  "success": false,
  "message": "Error description here"
}
```

### Common HTTP Status Codes:
- `200 OK` - Request successful
- `201 Created` - Resource created successfully
- `400 Bad Request` - Invalid input or missing fields
- `401 Unauthorized` - Missing or invalid authentication token
- `403 Forbidden` - Authenticated but no permission
- `404 Not Found` - Resource not found
- `500 Internal Server Error` - Server error

---

## Rate Limiting

No rate limiting currently implemented. It's recommended to add for production.

---

## Pagination

Currently no pagination is implemented. For large datasets, consider adding:
- `limit` - Records per page (default: 20, max: 100)
- `skip` - Number of records to skip
- `page` - Page number (alternative to skip)

---

## Sorting

Currently no sorting is implemented. Response is sorted by creation date (newest first) for user listing.

---

## Field Reference

### User Object
```javascript
{
  _id: ObjectId,              // MongoDB ID
  fullName: String,           // User's full name
  email: String,              // User's email (unique)
  password: String,           // Hashed password (never returned)
  role: String,               // "super_admin", "admin", "instructor", "student"
  status: String,             // "active", "inactive", "locked"
  phone: String,              // Phone number
  photo: String,              // Photo URL
  linkedStudent: ObjectId,    // Reference to Student (for students/parents)
  lastLogin: Date,            // Last successful login
  failedLoginAttempts: Number, // Count of failed login attempts
  accountLockedUntil: Date,   // Account lock expiration time
  hashedBackupCodes: [String], // For future 2FA implementation
  createdAt: Date,            // Creation timestamp
  updatedAt: Date             // Last update timestamp
}
```

---

## JWT Token Structure

**Header:**
```json
{
  "alg": "HS256",
  "typ": "JWT"
}
```

**Payload:**
```json
{
  "id": "64f5a1b2c3d4e5f6g7h8i9j0",
  "role": "admin",
  "linkedStudent": null,
  "iat": 1683374400,
  "exp": 1683979200
}
```

**Expires In:** 7 days

---

## Examples

### Complete User Creation Workflow

```bash
# 1. Login as Super Admin
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "superadmin@taekwondo.com",
    "password": "SuperAdmin@123"
  }'

# Response contains JWT token

# 2. Create new admin user
curl -X POST http://localhost:5000/api/users \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Jane Admin",
    "email": "jane@taekwondo.com",
    "role": "admin",
    "phone": "+977-1-1234567"
  }'

# Response contains temporary password

# 3. New admin logs in with temporary password
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "jane@taekwondo.com",
    "password": "a1b2c3d4"
  }'

# Admin can now perform admin operations
```

---

**API Version:** 1.0.0  
**Last Updated:** 2026-07-11  
**Base URL:** http://localhost:5000/api
