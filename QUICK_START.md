# 🚀 Enterprise RBAC System - Quick Start Guide

## ⚡ 5-Minute Setup

### Step 1: Initialize Super Admin (Required)

Set `MONGO_URI`, `SUPER_ADMIN_EMAIL`, and a strong `SUPER_ADMIN_PASSWORD` in
`server/.env` first. The seed script does not use a default admin password.

```bash
cd server
npm run seed:superadmin
```

Keep the admin password private. New accounts and reset accounts must change
their temporary password before accessing protected features.

### Step 2: Start Your Application
```bash
# Terminal 1 - Start Backend
cd server
npm run dev

# Terminal 2 - Start Frontend
cd client
npm run dev
```

### Step 3: Login as Super Admin
1. Navigate to http://localhost:5173
2. Click "Login"
3. Enter the `SUPER_ADMIN_EMAIL` and `SUPER_ADMIN_PASSWORD` configured above.
4. Click "Login"

### Step 4: Access User Management
1. Click "Settings" in the sidebar
2. Click "User Management"
3. Now you can:
   - View all users
   - Create new Admin/Instructor accounts
   - Edit user information
   - Manage user roles and status
   - Reset passwords

---

## 📊 Role Hierarchy

```
┌─────────────────────────────────────────┐
│         Super Admin (Highest)           │
│  • Manage all users                     │
│  • Assign roles                         │
│  • System administration                │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│         Admin                           │
│  • Manage students                      │
│  • Process fees                         │
│  • Approve registrations                │
│  • Manage notices                       │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│         Instructor                      │
│  • View students (read-only)            │
│  • Mark attendance                      │
│  • View reports                         │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│         Student (Lowest)                │
│  • View own profile                     │
│  • View own attendance                  │
│  • Access student portal                │
└─────────────────────────────────────────┘
```

---

## 🔐 Creating Your First Admin User

### Via Web Interface (Easiest)
1. Login as Super Admin
2. Go to Settings → User Management
3. Click "Add User"
4. Fill in:
   - **Full Name:** John Admin
   - **Email:** john@taekwondo.com
   - **Phone:** +977-1-1234567 (optional)
   - **Role:** Admin
5. Click "Create User"
6. Copy the temporary password shown
7. Share email and password with user

### User's First Login
1. Go to login page
2. Enter email and temporary password
3. Log in successfully
4. Change password (recommended)

---

## 🔒 Security Features

### Automatic Account Lockout
- After **5 failed login attempts**, account locks for **30 minutes**
- Super Admin can unlock immediately if needed

### Password Management
- All new accounts get **temporary passwords**
- Users should change password on first login
- Super Admin can **reset passwords** anytime

### Status Management
- **Active:** User can login
- **Inactive:** User cannot login (soft delete)
- **Locked:** Account locked due to security (needs unlock)

---

## ✅ Existing Features - Still Working!

All these features continue to work **exactly as before:**

- ✅ Dashboard
- ✅ Student Management
- ✅ Student Self Registration (/apply)
- ✅ Registration Approval
- ✅ Attendance System
- ✅ Monthly Attendance Reports
- ✅ Fee Collection
- ✅ Fee Structure Settings
- ✅ Monthly Fee Reports
- ✅ Belt Examination System
- ✅ Notice Board
- ✅ Push Notifications
- ✅ Student Portal
- ✅ Reports

---

## 🛠️ Common Tasks

### Reset a User's Password
1. Go to Settings → User Management
2. Find the user in the list
3. Click "Reset" button
4. Copy the new temporary password
5. Share with user

### Change a User's Role
1. Go to Settings → User Management
2. Find the user in the list
3. Click on the role badge (it's clickable)
4. Role changes automatically to next in cycle: Admin → Instructor → Student → Admin

### Deactivate a User
1. Go to Settings → User Management
2. Find the user in the list
3. Click on their status badge
4. Change from "active" to "inactive"
5. User cannot login anymore

### Unlock a Locked Account
1. Go to Settings → User Management
2. Find the locked user (status: "locked")
3. Click "Unlock" button
4. Account is immediately unlocked

### Delete a User
1. Go to Settings → User Management
2. Find the user
3. Click "Delete" button
4. Confirm deletion
5. User account is permanently removed

---

## 🧪 Testing Different Roles

### Create Test Users
1. Create an **Admin** account
2. Create an **Instructor** account
3. Create a **Student** account (or use self-registration)

### Test Admin Access
- Login as Admin
- Should see all management modules
- Can access: Students, Attendance, Fees, Registrations, etc.
- Cannot see: Settings → User Management

### Test Instructor Access
- Login as Instructor
- Can view (read-only): Students, Attendance
- Can mark attendance
- Cannot: manage fees, registrations, or create users

### Test Student Access
- Login as Student
- Can see: own Portal, attendance, fees
- Cannot see: Admin modules
- Cannot modify any data

---

## 📱 Frontend Changes

### New Page
- **Settings → User Management** (Super Admin only)

### Updated Components
- **ProtectedRoute** now checks roles
- **Settings Page** shows role-based information
- **Layout/Sidebar** may show different menu items based on role

---

## 🔧 Environment Variables (Optional)

Create `.env` in server folder to customize Super Admin:

```env
# Super Admin Configuration
SUPER_ADMIN_EMAIL=admin@yourdomain.com
SUPER_ADMIN_PASSWORD=YourPassword123!
SUPER_ADMIN_NAME=Your Admin Name
SUPER_ADMIN_PHONE=+977-1-1234567
```

Then run:
```bash
npm run seed:superadmin
```

---

## 🐛 Troubleshooting

### "Super Admin already exists"
- Super Admin has already been created
- Use their credentials to login
- To create a new one, delete the existing one from database first

### "User Management not visible"
- Only Super Admin can see it
- Check that you're logged in as Super Admin
- Refresh the page (Ctrl+Shift+R)

### "User account locked"
- Login failed 5 times
- Wait 30 minutes, or
- Have Super Admin unlock the account

### "Authorization error on API"
- Your role may not have permission
- Check the API endpoint requirements
- Super Admin can access all endpoints

---

## 📈 Next Steps

After setup, you might want to:

1. **Change Super Admin password**
   - Login as Super Admin
   - Change password in profile settings (coming soon)

2. **Create Admin accounts**
   - Use User Management interface
   - Train admins on system

3. **Create Instructor accounts**
   - Add instructors who'll mark attendance
   - Train on their role

4. **Import existing users**
   - If migrating from old system
   - Use bulk import (contact developer)

---

## 📞 Support

For issues or questions:
1. Check the RBAC_IMPLEMENTATION.md file for detailed docs
2. Verify all steps in this guide completed
3. Check server console for error messages
4. Check browser console (F12) for frontend errors

---

## ✨ Key Features Recap

| Feature | Status |
|---------|--------|
| Role-Based Access Control | ✅ Implemented |
| User Management Interface | ✅ Implemented |
| Super Admin System | ✅ Implemented |
| Account Lockout | ✅ Implemented |
| Password Reset | ✅ Implemented |
| Role Hierarchy | ✅ Implemented |
| Protected Routes | ✅ Implemented |
| 2FA (for future) | 🚧 Infrastructure Ready |

---

**Version:** 1.0.0  
**Last Updated:** 2026-07-11  
**Status:** Production Ready ✅
