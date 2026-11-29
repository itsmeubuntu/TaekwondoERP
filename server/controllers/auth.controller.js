const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const User = require("../models/user");
const Student = require("../models/student");
const AuditLog = require("../models/auditLog");

/*
|--------------------------------------------------------------------------
| Password validation
|--------------------------------------------------------------------------
*/

// Minimum length for the change-password form (change this number to adjust).
const MIN_NEW_PASSWORD_LENGTH = 8;

const validatePassword = (password) => {
  const errors = [];

  if (typeof password !== "string" || password.length < 12) {
    errors.push("Password must be at least 12 characters long");
  }

  if (!/[A-Z]/.test(password)) {
    errors.push("Password must contain at least one uppercase letter");
  }

  if (!/[a-z]/.test(password)) {
    errors.push("Password must contain at least one lowercase letter");
  }

  if (!/[0-9]/.test(password)) {
    errors.push("Password must contain at least one number");
  }

  if (!/[!@#$%^&*(),.?":{}|<>_\-+=/\\[\];'`~]/.test(password)) {
    errors.push("Password must contain at least one special character");
  }

  return {
    valid: errors.length === 0,
    errors,
  };
};

/*
|--------------------------------------------------------------------------
| Safe user object
|--------------------------------------------------------------------------
| Never send password or backup-code information to the frontend.
|--------------------------------------------------------------------------
*/

const sanitizeUser = (user) => {
  if (!user) return null;

  const userObject =
    typeof user.toObject === "function" ? user.toObject() : { ...user };

  delete userObject.password;
  delete userObject.hashedBackupCodes;

  return userObject;
};

/*
|--------------------------------------------------------------------------
| Audit logging helper
|--------------------------------------------------------------------------
| Audit logging must never break authentication if logging itself fails.
| Never store passwords or password hashes in audit logs.
|--------------------------------------------------------------------------
*/

const createAuditLog = async ({
  user = null,
  action,
  entity,
  entityId = null,
  changes = null,
  req,
}) => {
  try {
    await AuditLog.create({
      user: user?._id || user?.id || null,
      action,
      entity,
      entityId,
      changes,
      ipAddress:
        req?.headers?.["x-forwarded-for"]?.split(",")[0]?.trim() ||
        req?.socket?.remoteAddress ||
        req?.ip ||
        null,
      userAgent: req?.headers?.["user-agent"] || null,
    });
  } catch (auditError) {
    // Audit logging failure must not expose internal details
    // or prevent the main authentication operation.
    console.error("Audit log error:", auditError.message);
  }
};

/*
|--------------------------------------------------------------------------
| Generate JWT
|--------------------------------------------------------------------------
*/

const generateToken = (user) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured");
  }

  return jwt.sign(
    {
      id: user._id.toString(),
      passwordVersion: user.passwordChangedAt
        ? new Date(user.passwordChangedAt).getTime()
        : null,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "2h",
      issuer: "taekwondo-erp",
      audience: "taekwondo-erp-client",
    }
  );
};

/*
|--------------------------------------------------------------------------
| REGISTER
|--------------------------------------------------------------------------
*/

exports.register = async (req, res) => {
  try {
    const {
      firstName = "",
      middleName = "",
      lastName = "",
      email,
      password,
      phone = "",
      role,
    } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    /*
    |--------------------------------------------------------------------------
    | Public registration is only for students
    |--------------------------------------------------------------------------
    */

    if (role && role !== "student") {
      return res.status(403).json({
        success: false,
        message: "Public registration is only available for students",
      });
    }

    /*
    |--------------------------------------------------------------------------
    | Password strength
    |--------------------------------------------------------------------------
    */

    const passwordValidation = validatePassword(password);

    if (!passwordValidation.valid) {
      return res.status(400).json({
        success: false,
        message: "Password does not meet security requirements",
        errors: passwordValidation.errors,
      });
    }

    /*
    |--------------------------------------------------------------------------
    | Check existing email
    |--------------------------------------------------------------------------
    */

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
    }

    /*
    |--------------------------------------------------------------------------
    | Build full name
    |--------------------------------------------------------------------------
    */

    const fullName = [firstName, middleName, lastName]
      .map((name) => String(name || "").trim())
      .filter(Boolean)
      .join(" ");

    if (!fullName) {
      return res.status(400).json({
        success: false,
        message: "Name is required",
      });
    }

    /*
    |--------------------------------------------------------------------------
    | Hash password
    |--------------------------------------------------------------------------
    */

    const hashedPassword = await bcrypt.hash(password, 12);

    /*
    |--------------------------------------------------------------------------
    | Create user
    |--------------------------------------------------------------------------
    */

    const user = await User.create({
      fullName,
      firstName: String(firstName || "").trim(),
      middleName: String(middleName || "").trim(),
      lastName: String(lastName || "").trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: "student",
      phone: String(phone || "").trim(),
      status: "active",
    });

    /*
    |--------------------------------------------------------------------------
    | Audit registration
    |--------------------------------------------------------------------------
    */

    await createAuditLog({
      user,
      action: "CREATE",
      entity: "User",
      entityId: user._id,
      changes: {
        role: user.role,
        email: user.email,
      },
      req,
    });

    /*
    |--------------------------------------------------------------------------
    | Never return password/hash
    |--------------------------------------------------------------------------
    */

    return res.status(201).json({
      success: true,
      message: "Registration Successful",
      user: sanitizeUser(user),
    });
  } catch (error) {
    console.error("Registration error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Registration failed",
    });
  }
};

/*
|--------------------------------------------------------------------------
| LOGIN
|--------------------------------------------------------------------------
*/

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    /*
    |--------------------------------------------------------------------------
    | IMPORTANT:
    | password is select:false in User model.
    | Therefore we explicitly request it here.
    |--------------------------------------------------------------------------
    */

    const user = await User.findOne({
      email: normalizedEmail,
    }).select("+password");

    /*
    |--------------------------------------------------------------------------
    | Do not reveal whether email exists
    |--------------------------------------------------------------------------
    */

    if (!user) {
      await createAuditLog({
        action: "LOGIN_FAILED",
        entity: "User",
        changes: {
          reason: "invalid_credentials",
          email: normalizedEmail,
        },
        req,
      });

      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    /*
    |--------------------------------------------------------------------------
    | Account status
    |--------------------------------------------------------------------------
    */

    if (user.status === "inactive") {
      await createAuditLog({
        user,
        action: "LOGIN_FAILED",
        entity: "User",
        entityId: user._id,
        changes: {
          reason: "inactive_account",
        },
        req,
      });

      return res.status(403).json({
        success: false,
        message:
          "Your account is inactive. Please contact the administrator.",
      });
    }

    /*
    |--------------------------------------------------------------------------
    | Temporary account lock
    |--------------------------------------------------------------------------
    */

    if (
      user.accountLockedUntil &&
      user.accountLockedUntil.getTime() > Date.now()
    ) {
      const remainingMinutes = Math.ceil(
        (user.accountLockedUntil.getTime() - Date.now()) / 60000
      );

      await createAuditLog({
        user,
        action: "LOGIN_FAILED",
        entity: "User",
        entityId: user._id,
        changes: {
          reason: "account_locked",
        },
        req,
      });

      return res.status(423).json({
        success: false,
        message: `Account temporarily locked. Try again in approximately ${remainingMinutes} minute(s).`,
      });
    }

    /*
    |--------------------------------------------------------------------------
    | Clear expired lock
    |--------------------------------------------------------------------------
    */

    if (
      user.accountLockedUntil &&
      user.accountLockedUntil.getTime() <= Date.now()
    ) {
      user.accountLockedUntil = null;
      user.failedLoginAttempts = 0;
      await user.save();
    }

    /*
    |--------------------------------------------------------------------------
    | Verify password
    |--------------------------------------------------------------------------
    */

    const passwordMatches = await bcrypt.compare(password, user.password);

    if (!passwordMatches) {
      user.failedLoginAttempts = (user.failedLoginAttempts || 0) + 1;

      /*
      |--------------------------------------------------------------------------
      | Lock account after repeated failures
      |--------------------------------------------------------------------------
      */

      const MAX_FAILED_ATTEMPTS = 5;
      const LOCK_TIME_MS = 15 * 60 * 1000;

      if (user.failedLoginAttempts >= MAX_FAILED_ATTEMPTS) {
        user.accountLockedUntil = new Date(Date.now() + LOCK_TIME_MS);
        user.failedLoginAttempts = 0;

        await user.save();

        await createAuditLog({
          user,
          action: "LOGIN_FAILED",
          entity: "User",
          entityId: user._id,
          changes: {
            reason: "too_many_failed_attempts",
            lockedForMinutes: 15,
          },
          req,
        });

        return res.status(423).json({
          success: false,
          message:
            "Too many failed login attempts. Your account is temporarily locked for 15 minutes.",
        });
      }

      await user.save();

      await createAuditLog({
        user,
        action: "LOGIN_FAILED",
        entity: "User",
        entityId: user._id,
        changes: {
          reason: "invalid_password",
        },
        req,
      });

      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    /*
    |--------------------------------------------------------------------------
    | Successful login
    |--------------------------------------------------------------------------
    */

    user.failedLoginAttempts = 0;
    user.accountLockedUntil = null;
    user.lastLogin = new Date();

    await user.save();

    /*
    |--------------------------------------------------------------------------
    | Audit successful login
    |--------------------------------------------------------------------------
    */

    await createAuditLog({
      user,
      action: "LOGIN",
      entity: "User",
      entityId: user._id,
      changes: {
        method: "password",
      },
      req,
    });

    /*
    |--------------------------------------------------------------------------
    | Generate token
    |--------------------------------------------------------------------------
    */

    const token = generateToken(user);

    /*
    |--------------------------------------------------------------------------
    | Safe response
    |--------------------------------------------------------------------------
    */

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Login failed",
    });
  }
};

/*
|--------------------------------------------------------------------------
| CURRENT USER
|--------------------------------------------------------------------------
*/

exports.me = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select(
      "-password -hashedBackupCodes"
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.status !== "active") {
      return res.status(403).json({
        success: false,
        message: "Account is not active",
      });
    }

    return res.status(200).json({
      success: true,
      user: sanitizeUser(user),
    });
  } catch (error) {
    console.error("Get current user error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve user information",
    });
  }
};

/*
|--------------------------------------------------------------------------
| CREATE PORTAL LOGIN
|--------------------------------------------------------------------------
| Used by admin/instructor to create a student portal account.
|--------------------------------------------------------------------------
*/

exports.createPortalLogin = async (req, res) => {
  try {
    const { studentId } = req.body;

    if (!studentId) {
      return res.status(400).json({
        success: false,
        message: "Student ID is required",
      });
    }

    const student = await Student.findById(studentId);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    /*
    |--------------------------------------------------------------------------
    | Determine student email
    |--------------------------------------------------------------------------
    */

    const studentEmail =
      student.email ||
      student.parentEmail ||
      student.contactEmail ||
      "";

    if (!studentEmail) {
      return res.status(400).json({
        success: false,
        message: "Student does not have an email address",
      });
    }

    const normalizedEmail = String(studentEmail).trim().toLowerCase();

    /*
    |--------------------------------------------------------------------------
    | Check whether account already exists
    |--------------------------------------------------------------------------
    */

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "A portal account already exists for this email",
      });
    }

    /*
    |--------------------------------------------------------------------------
    | Generate secure temporary password
    |--------------------------------------------------------------------------
    */

    const temporaryPassword = crypto
      .randomBytes(12)
      .toString("base64")
      .replace(/[^A-Za-z0-9]/g, "")
      .slice(0, 16);

    /*
    |--------------------------------------------------------------------------
    | Hash temporary password
    |--------------------------------------------------------------------------
    */

    const hashedPassword = await bcrypt.hash(temporaryPassword, 12);

    /*
    |--------------------------------------------------------------------------
    | Student name compatibility
    |--------------------------------------------------------------------------
    */

    const firstName = String(student.firstName || "").trim();
    const middleName = String(student.middleName || "").trim();
    const lastName = String(student.lastName || "").trim();

    const studentName =
      [firstName, middleName, lastName].filter(Boolean).join(" ") ||
      student.name ||
      student.fullName ||
      "Student";

    /*
    |--------------------------------------------------------------------------
    | Create portal user
    |--------------------------------------------------------------------------
    */

    const user = await User.create({
  fullName: studentName,
  firstName,
  middleName,
  lastName,
  email: normalizedEmail,
  password: hashedPassword,
  role: "student",
  phone: String(student.phone || "").trim(),
  linkedStudent: student._id,
  mustChangePassword: true,
  status: "active",
});
    

    /*
    |--------------------------------------------------------------------------
    | Audit portal account creation
    |--------------------------------------------------------------------------
    */

    await createAuditLog({
      user: req.user,
      action: "CREATE",
      entity: "User",
      entityId: user._id,
      changes: {
        role: user.role,
        linkedStudent: student._id,
        email: normalizedEmail,
        accountType: "student_portal",
      },
      req,
    });

    /*
    |--------------------------------------------------------------------------
    | Return temporary password ONLY at creation time.
    | Never store or return the hash.
    |--------------------------------------------------------------------------
    */

    return res.status(201).json({
      success: true,
      message: "Student portal login created successfully",
      user: sanitizeUser(user),
      email: normalizedEmail,
      temporaryPassword,
    });
  } catch (error) {
    console.error("Create portal login error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A portal account with this email already exists",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create portal login",
    });
  }
};
/*
|--------------------------------------------------------------------------
| CHANGE PASSWORD
|--------------------------------------------------------------------------
| Allows a logged-in user to change their password.
|--------------------------------------------------------------------------
*/
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Current and new passwords are required",
      });
    }

    if (
      typeof newPassword !== "string" ||
      newPassword.length < MIN_NEW_PASSWORD_LENGTH
    ) {
      return res.status(400).json({
        success: false,
        message: `New password must be at least ${MIN_NEW_PASSWORD_LENGTH} characters long`,
      });
    }

    const user = await User.findById(req.user.id).select("+password");

    if (!user || user.status !== "active") {
      return res.status(403).json({
        success: false,
        message: "User not found or account is inactive",
      });
    }

    const passwordMatches = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!passwordMatches) {
      await createAuditLog({
        user,
        action: "LOGIN_FAILED",
        entity: "User",
        entityId: user._id,
        changes: { reason: "invalid_current_password" },
        req,
      });

      return res.status(401).json({
        success: false,
        message: "Current password is incorrect",
      });
    }

    const samePassword = await bcrypt.compare(newPassword, user.password);

    if (samePassword) {
      return res.status(400).json({
        success: false,
        message: "New password must be different from the current password",
      });
    }

    user.password = await bcrypt.hash(newPassword, 12);
    user.passwordChangedAt = new Date();
    user.mustChangePassword = false;
    user.failedLoginAttempts = 0;
    user.accountLockedUntil = null;

    await user.save();

    await createAuditLog({
      user,
      action: "UPDATE",
      entity: "User",
      entityId: user._id,
      changes: { passwordChanged: true },
      req,
    });

    return res.status(200).json({
      success: true,
      message: "Password changed successfully",
    });
  } catch (error) {
    console.error("Change password error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to change password",
    });
  }
};