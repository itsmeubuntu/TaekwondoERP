# How to Change Super Admin Account & Password

## ✅ YES - Super Admin credentials CAN be changed!

There are **3 ways** to change Super Admin account/password:

---

## Method 1: Change via Web Interface (Easiest)

### Step 1: Login as Super Admin
1. Go to http://localhost:5173/login
2. Enter: `superadmin@taekwondo.com` / `SuperAdmin@123`
3. Click Login

### Step 2: Go to Account Settings
1. Click on **Settings** menu
2. Look for **Account Settings** or **Profile** (usually top right)
3. Click to access your account

### Step 3: Change Email (if needed)
1. Find "Email" field
2. Enter new email
3. Click Save

### Step 4: Change Password
1. Find "Change Password" section
2. Enter current password: `SuperAdmin@123`
3. Enter new password
4. Confirm new password
5. Click Save

**✅ Done!** Use new credentials for next login.

---

## Method 2: Reset via User Management (Advanced)

### If you forgot Super Admin password:
1. Create another Super Admin using seed script with different credentials
2. Login with the new account
3. Go to Settings → User Management
4. Find the old Super Admin account
5. Click "Reset Password"
6. Get temporary password
7. Delete old account (optional)

---

## Method 3: Direct Database Update (Expert Only)

### ⚠️ WARNING: Use only if web interface not working!

```bash
# 1. Open MongoDB
mongosh

# 2. Connect to database
use taekwondo

# 3. Find Super Admin user
db.users.findOne({ role: "super_admin" })

# 4. Change email and password (bcrypt hashed)
# You need to hash the password first!
# Use online bcrypt tool or Node.js:

node
> const bcrypt = require('bcrypt');
> const hash = await bcrypt.hash('NewPassword123', 10);
> hash
# Copy the hashed password

# 5. Update in database
db.users.updateOne(
  { role: "super_admin" },
  { 
    $set: { 
      email: "newemail@example.com",
      password: "PASTE_HASHED_PASSWORD_HERE"
    }
  }
)

# 6. Exit
exit
```

---

## Method 4: Re-run Seed Script (Fresh Start)

### To create a NEW Super Admin with different credentials:

```bash
cd server

# Set environment variables
export SUPER_ADMIN_EMAIL=newadmin@taekwondo.com
export SUPER_ADMIN_PASSWORD=NewPassword123
export SUPER_ADMIN_NAME=New Admin Name
export SUPER_ADMIN_PHONE=+977-1-9876543

# Run seed script
npm run seed:superadmin
```

**Note:** This will show existing Super Admin, not create duplicate.

### On Windows (PowerShell):
```powershell
cd server

# Set environment variables
$env:SUPER_ADMIN_EMAIL = "newadmin@taekwondo.com"
$env:SUPER_ADMIN_PASSWORD = "NewPassword123"
$env:SUPER_ADMIN_NAME = "New Admin Name"
$env:SUPER_ADMIN_PHONE = "+977-1-9876543"

# Run seed script
npm run seed:superadmin
```

---

## Recommended Approach: Step-by-Step Guide

### Change Super Admin Credentials (Recommended Method 1)

**Time Required:** 5 minutes

### Step 1: Login to System
```
URL: http://localhost:5173/login
Email: superadmin@taekwondo.com
Password: SuperAdmin@123
Click: Login
```

### Step 2: Access Settings
```
Click: Settings (top menu)
Select: Account Settings or Profile
```

### Step 3: Change Email
```
1. Find Email field
2. Clear current email
3. Enter new email: newadmin@taekwondo.com
4. Click: Update/Save
```

### Step 4: Change Password
```
1. Find "Change Password" button
2. Enter Current Password: SuperAdmin@123
3. Enter New Password: YourNewPassword123
4. Confirm Password: YourNewPassword123
5. Click: Change/Update
```

### Step 5: Verify
```
Logout
Login with new credentials
Verify access works
```

**✅ Super Admin credentials updated!**

---

## Using Environment Variables (Recommended for Production)

### When to use:
- First time setup in production
- Setting up on new server
- Automated deployments
- Security best practices

### How to setup:

**Step 1: Create .env file in server directory**
```env
# server/.env

# Super Admin Initialization
SUPER_ADMIN_EMAIL=superadmin@production.com
SUPER_ADMIN_PASSWORD=StrongPassword123!@#
SUPER_ADMIN_NAME=Production Admin
SUPER_ADMIN_PHONE=+977-1-1234567

# Other config
JWT_SECRET=your-secret-key
MONGODB_URI=mongodb://localhost:27017/taekwondo
PORT=5000
```

**Step 2: Run seed script**
```bash
cd server
npm run seed:superadmin
```

**Step 3: Seed script reads from .env**
```
✅ Super Admin created with email from SUPER_ADMIN_EMAIL
✅ Password set to SUPER_ADMIN_PASSWORD
```

**Step 4: Login with new credentials**
```
Email: superadmin@production.com
Password: StrongPassword123!@#
```

---

## Password Change Scenarios

### Scenario 1: Regular Password Change
**Who:** Any logged-in Super Admin  
**How:** Settings → Account Settings → Change Password  
**Time:** 2 minutes  
**Difficulty:** Easy ✅

### Scenario 2: Forgot Super Admin Password
**Who:** Someone with database access OR another Super Admin  
**How:** Method 2 (Reset via User Management) or Method 3 (Direct DB)  
**Time:** 5-10 minutes  
**Difficulty:** Medium 🟡

### Scenario 3: Change Email Address
**Who:** Logged-in Super Admin  
**How:** Settings → Account Settings → Change Email  
**Time:** 2 minutes  
**Difficulty:** Easy ✅

### Scenario 4: First-Time Setup with Custom Credentials
**Who:** System administrator  
**How:** Method 4 (Environment variables + seed script)  
**Time:** 3 minutes  
**Difficulty:** Easy ✅

---

## Security Best Practices

### ✅ DO:
- ✅ Change default password IMMEDIATELY after first login
- ✅ Use strong passwords (12+ characters, mix case, numbers, symbols)
- ✅ Store credentials securely (password manager)
- ✅ Use environment variables for production
- ✅ Change password every 90 days
- ✅ Use different email than default
- ✅ Enable backup credentials

### ❌ DON'T:
- ❌ Share Super Admin credentials
- ❌ Use weak passwords (avoid: 123456, admin, taekwondo)
- ❌ Store credentials in code
- ❌ Leave default credentials in production
- ❌ Use same password for multiple services
- ❌ Share password in messages/email
- ❌ Use simple words or patterns

---

## Examples of Strong Passwords

```
❌ WEAK (Avoid these):
- admin123
- SuperAdmin@123 (too common)
- taekwondo
- 12345678
- password

✅ STRONG (Use these):
- Tr0p1cal$un$3t#2024
- M00nlight*Bridge&Path!
- Quantum*Leap#Force$9
- Phoenix!Rising@Dawn2024
- Thunder%Storm&Peak#Climb
```

**Format:** 12+ characters, uppercase, lowercase, numbers, special characters

---

## Common Issues & Solutions

### Issue 1: Can't find Account Settings
**Solution:**
1. Make sure you're logged in as Super Admin
2. Look for Settings menu (usually gear icon)
3. Look for Profile, Account, or My Account
4. If not found, check browser console for errors

### Issue 2: Password change not working
**Solution:**
1. Verify current password is correct
2. Ensure new passwords match
3. Check password meets requirements (if any)
4. Try logout/login again
5. Check server logs for errors

### Issue 3: Forgot Super Admin password
**Solution:**
1. Check if you have other Super Admin accounts
2. Use User Management to reset password
3. Or use seed script to view/recreate Super Admin
4. Or direct database update (expert only)

### Issue 4: Can't access web interface
**Solution:**
1. Verify backend is running (http://localhost:5000)
2. Verify frontend is running (http://localhost:5173)
3. Try Method 3 or 4 for database-level changes
4. Check error logs for issues

---

## Step-by-Step for Each Method

### Method 1: Web Interface (EASIEST)
```
1. Login at http://localhost:5173/login
2. Go to Settings
3. Find Account Settings
4. Change email/password
5. Save
6. Logout and verify with new credentials
```

### Method 2: User Management
```
1. Login as Super Admin
2. Go to Settings → User Management
3. Find old Super Admin account
4. Click "Reset Password"
5. Get temporary password
6. Logout
7. Login with temp password
8. Change to permanent password
```

### Method 3: Direct Database
```
1. Open MongoDB shell
2. Connect to database
3. Hash new password with bcrypt
4. Update user record
5. Test new credentials
```

### Method 4: Seed Script
```
1. Set environment variables
2. Run: npm run seed:superadmin
3. Verify output shows Super Admin
4. Test login with new credentials
```

---

## Verification Checklist

After changing Super Admin credentials:

- [ ] New email/password combination works
- [ ] Can access dashboard after login
- [ ] Can access Settings
- [ ] Can access User Management
- [ ] All existing features work
- [ ] No console errors
- [ ] Old credentials no longer work
- [ ] Account status shows "active"

---

## Production Recommendations

### For New Production Deployment:

1. **Don't use default credentials**
   ```bash
   export SUPER_ADMIN_EMAIL=prod-admin@company.com
   export SUPER_ADMIN_PASSWORD=YourStrongPassword!
   npm run seed:superadmin
   ```

2. **Secure the credentials**
   - Store in secure vault
   - Use environment variables
   - Document access process

3. **Create backup Super Admin**
   - Login as first Super Admin
   - Go to User Management
   - Create second Super Admin
   - Store backup credentials securely

4. **Test thoroughly**
   - Login with both Super Admin accounts
   - Verify all features work
   - Check error logs

---

## Quick Reference

| Action | Method | Time | Difficulty |
|--------|--------|------|-----------|
| Change password | Web UI | 2 min | Easy ✅ |
| Change email | Web UI | 2 min | Easy ✅ |
| Reset password (forgot) | User Mgmt | 5 min | Medium 🟡 |
| Create new Super Admin | Seed script | 3 min | Easy ✅ |
| Update database directly | Direct DB | 10 min | Hard 🔴 |

---

## Summary

### ✅ YES, You CAN Change Super Admin:

1. **Email:** ✅ Yes (via Web UI)
2. **Password:** ✅ Yes (via Web UI)
3. **Name:** ✅ Yes (via Web UI / User Management)
4. **Phone:** ✅ Yes (via Web UI / User Management)
5. **Status:** ✅ Yes (via User Management)

### Best Practice:
**Method 1 (Web UI)** is easiest. Login and use Settings to change credentials.

### For Production:
Use **Method 4 (Environment Variables)** on first setup to avoid default credentials.

---

**Need help?** Check your Settings → Account Settings menu in the application!
