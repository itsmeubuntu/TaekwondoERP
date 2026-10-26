# Enterprise-Level RBAC System Implementation

## Overview
This document outlines the new Role-Based Access Control (RBAC) system implemented in the Taekwondo ERP application.

## Roles & Permissions

### 1. Super Admin (`super_admin`)
**Permissions:**
- Create, edit, and delete Admin and Instructor accounts
- Manage all users in the system
- Reset user passwords
- Lock/unlock user accounts
- Change user roles
- View system statistics
- Access all modules without restrictions
- Cannot be modified by other Super Admins

**Access to:** User Management Dashboard, All Features

### 2. Admin (`admin`)
**Permissions:**
- Create student accounts (through approval workflow)
- Manage students
- Record and manage attendance
- Process fee payments
- Create and manage fee structures
- Approve student registrations
- Manage notices and announcements
- Generate reports
- Create instructor accounts (via Super Admin)

**Access to:** Dashboard, Students, Attendance, Fees, Belt Exams, Notices, Reports, Registration Approvals

### 3. Instructor (`instructor`)
**Permissions:**
- View student information (read-only)
- Mark attendance
- View attendance reports
- Manage notices
- Cannot modify student information
- Cannot modify fees or payments

**Access to:** Dashboard, Students (view), Attendance (mark), Reports, Notices

### 4. Student (`student`)
**Permissions:**
- View own profile
- View own attendance
- View own fee records and payment history
- Access student portal
- Cannot view other students' information
- Cannot modify any system data

**Access to:** Dashboard, Student Portal, Attendance (own), Fees (own), Notices

## User Management

### Creating Users

#### Option 1: Super Admin User Management Interface
1. Navigate to Settings → User Management (only visible to Super Admin)
2. Click "Add User"
3. Fill in required fields:
   - Full Name
   - Email
   - Phone (optional)
   - Role (Admin or Instructor)
4. System generates temporary password
5. Share credentials with user

#### Option 2: Command Line Seed Script
```bash
node scripts/seed-superadmin.js
```

Environment variables:
- `SUPER_ADMIN_EMAIL` - Default: superadmin@taekwondo.com
- `SUPER_ADMIN_PASSWORD` - Default: SuperAdmin@123
- `SUPER_ADMIN_NAME` - Default: Super Administrator
- `SUPER_ADMIN_PHONE` - Default: +977-1-1234567

### User Status

Users can have the following statuses:
- **active** - User can login
- **inactive** - User cannot login
- **locked** - Account locked due to failed login attempts

### Account Lockout Policy
- After 5 failed login attempts, account is locked for 30 minutes
- Super Admin can manually unlock accounts immediately

### Password Management
- Temporary passwords are generated when users are created
- Passwords must be changed on first login
- Super Admin can reset passwords anytime

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user info
- `POST /api/auth/register` - Student self-registration (public)

### User Management (Super Admin Only)
- `GET /api/users` - List all users with filters
- `GET /api/users/stats` - Get user statistics
- `GET /api/users/:id` - Get user details
- `POST /api/users` - Create new user
- `PUT /api/users/:id` - Update user info
- `DELETE /api/users/:id` - Delete user
- `PATCH /api/users/:id/role` - Change user role
- `PATCH /api/users/:id/status` - Change user status
- `POST /api/users/:id/reset-password` - Reset password
- `PATCH /api/users/:id/unlock` - Unlock account

### Role-Based Route Protection
All other routes are protected by the `authorize` middleware which checks user roles:
```javascript
router.get(
  "/some-endpoint",
  protect,                    // Authentication check
  authorize("admin", "super_admin"),  // Authorization check
  controller.someAction
);
```

## Frontend Changes

### Protected Routes
All routes are now wrapped with `ProtectedRoute` component which:
1. Checks if user is authenticated
2. Redirects to login if not authenticated
3. Optionally checks for required role

Example:
```jsx
<Route
  path="/settings/users"
  element={
    <ProtectedRoute requiredRole="super_admin">
      <UserManagement />
    </ProtectedRoute>
  }
/>
```

### User Management Interface
- **Location:** Settings → User Management
- **Visibility:** Super Admin only
- **Features:**
  - View all users with search and filters
  - Create new Admin/Instructor accounts
  - Edit user information
  - Change user roles
  - Toggle user status (active/inactive/locked)
  - Reset user passwords
  - Unlock locked accounts
  - Delete users
  - View user statistics

## Database Schema Changes

### User Model Updates
```javascript
{
  fullName: String,
  email: String (unique),
  password: String (hashed),
  role: Enum["super_admin", "admin", "instructor", "student"],
  status: Enum["active", "inactive", "locked"],
  phone: String,
  photo: String,
  linkedStudent: ObjectId (ref: Student),
  lastLogin: Date,
  failedLoginAttempts: Number,
  accountLockedUntil: Date,
  hashedBackupCodes: [String],
  createdAt: Date,
  updatedAt: Date
}
```

## Removed Features

### Parent Role
The "parent" role has been removed. Parent access to student information can be implemented in future versions using the `linkedStudent` field.

### Modifications
- Role enum no longer includes "parent"
- `createPortalLogin` endpoint no longer accepts "parent" role
- Only "student" accounts can be created for portal access

## Security Features

### Authentication
- JWT tokens with 7-day expiration
- Token includes user role for client-side checks
- Bearer token format: `Authorization: Bearer <token>`

### Account Security
- Password hashing with bcrypt (salt rounds: 10)
- Failed login attempt tracking
- Automatic account lockout after 5 failed attempts
- Manual unlock capability for Super Admin
- Last login timestamp tracking

### Authorization
- Role-based middleware on all protected routes
- Hierarchical role checking (Super Admin > Admin > Instructor > Student)
- Protection of critical operations (e.g., only Super Admin can manage users)

## Migration Guide

### For Existing Systems
1. Run the migration to add new user fields
2. Create Super Admin account:
   ```bash
   npm run seed:superadmin
   ```
3. Existing admin/instructor accounts remain unchanged
4. All parent role accounts should be handled manually or converted to students

### Breaking Changes
- ⚠️ Parent role is no longer supported
- ⚠️ User status changed from Boolean to String enum
- ⚠️ Authorization middleware now returns more detailed error messages

## Testing the System

### 1. Create Super Admin
```bash
cd server
npm run seed:superadmin
# Default credentials:
# Email: superadmin@taekwondo.com
# Password: SuperAdmin@123
```

### 2. Login as Super Admin
- Navigate to /login
- Enter Super Admin credentials
- Should see "User Management" link in Settings

### 3. Create Admin User
- Go to Settings → User Management
- Click "Add User"
- Fill in admin details
- Copy temporary password
- Create new admin account

### 4. Test Role-Based Access
- Try accessing /settings/users with different roles
- Only Super Admin should have access
- Other roles should see "Access Denied"

### 5. Test Account Lockout
- Try logging in with wrong password 5 times
- Account should be locked for 30 minutes
- Super Admin can unlock immediately

## Environment Variables

```env
# JWT Configuration
JWT_SECRET=your_secret_key_here

# Super Admin Seed
SUPER_ADMIN_EMAIL=superadmin@taekwondo.com
SUPER_ADMIN_PASSWORD=SuperAdmin@123
SUPER_ADMIN_NAME=Super Administrator
SUPER_ADMIN_PHONE=+977-1-1234567

# Database
MONGO_URI=mongodb://...
```

## Future Enhancements

1. **Two-Factor Authentication (2FA)**
   - Infrastructure ready (hashedBackupCodes field)
   - Can be implemented in future versions

2. **Role-Specific Dashboards**
   - Customize dashboard based on user role
   - Show relevant widgets and actions

3. **Audit Logging**
   - Track all user actions
   - Generate audit reports

4. **Fine-Grained Permissions**
   - Define permissions at module level
   - Assign permissions to roles instead of fixed roles

5. **Temporary Access**
   - Grant temporary access to specific features
   - Auto-revoke after expiration

## Support & Troubleshooting

### Super Admin Not Created
```bash
# Ensure environment variables are set
# Or use defaults by running:
npm run seed:superadmin
```

### Cannot Access User Management
- Verify you're logged in as Super Admin
- Check JWT token in browser local storage
- Clear cache and refresh

### User Locked Out
- Use Super Admin interface to unlock
- Or use API endpoint: PATCH /api/users/:id/unlock

### Forgot Super Admin Password
- Create a new Super Admin using seed script
- Remove old Super Admin manually from database if needed

---

**Last Updated:** 2026-07-11  
**Version:** 1.0.0  
**Status:** Production Ready
