const User = require("../models/user");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const AuditLog = require("../models/auditLog");

const BCRYPT_ROUNDS = 12;
const TEMP_PASSWORD_LENGTH = 16;

function generateTemporaryPassword() {
  const uppercase = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const lowercase = "abcdefghijkmnopqrstuvwxyz";
  const numbers = "23456789";
  const special = "!@#$%^&*_-+=";

  const getRandomCharacter = (characters) =>
    characters[crypto.randomInt(0, characters.length)];

  const requiredCharacters = [
    getRandomCharacter(uppercase),
    getRandomCharacter(lowercase),
    getRandomCharacter(numbers),
    getRandomCharacter(special),
  ];

  const allCharacters = uppercase + lowercase + numbers + special;

  while (requiredCharacters.length < TEMP_PASSWORD_LENGTH) {
    requiredCharacters.push(getRandomCharacter(allCharacters));
  }

  // Fisher-Yates shuffle using crypto-safe randomness.
  for (let i = requiredCharacters.length - 1; i > 0; i -= 1) {
    const j = crypto.randomInt(0, i + 1);

    [requiredCharacters[i], requiredCharacters[j]] = [
      requiredCharacters[j],
      requiredCharacters[i],
    ];
  }

  return requiredCharacters.join("");
}

function sanitizeUser(user) {
  if (!user) return null;

  const data = user.toObject ? user.toObject() : { ...user };

  delete data.password;
  delete data.hashedBackupCodes;

  return data;
}

function sendServerError(res, error) {
  console.error("User controller error:", error);

  return res.status(500).json({
    success: false,
    message: "Internal server error. Please try again later.",
  });
}

/*
|--------------------------------------------------------------------------
| Audit logging helper
|--------------------------------------------------------------------------
| Audit failures must never break the main user-management operation.
| Passwords and password hashes are never written to audit logs.
|--------------------------------------------------------------------------
*/

async function createAuditLog({
  user,
  action,
  entity = "User",
  entityId = null,
  changes = null,
  req,
}) {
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
    console.error("Audit log error:", auditError.message);
  }
}

// =========================
// Get all users (Super Admin only)
// =========================
exports.getAllUsers = async (req, res) => {
  try {
    const { search, role, status } = req.query;
    const filter = {};

    if (search) {
      filter.$or = [
        { fullName: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    if (role) {
      filter.role = role;
    }

    if (status) {
      filter.status = status;
    }

    const { page = 1, limit = 20 } = req.query;

    const pageNum = Math.max(Number(page) || 1, 1);
    const limitNum = Math.min(
      Math.max(Number(limit) || 20, 1),
      100
    );

    const skip = (pageNum - 1) * limitNum;

    const [users, total] = await Promise.all([
      User.find(filter)
        .select("-password -hashedBackupCodes")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),

      User.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      count: users.length,
      users,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum),
    });
  } catch (error) {
    return sendServerError(res, error);
  }
};

// =========================
// Get single user by ID (Super Admin only)
// =========================
exports.getUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select(
      "-password -hashedBackupCodes"
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    return sendServerError(res, error);
  }
};

// =========================
// Create new admin or instructor (Super Admin only)
// =========================
exports.createUser = async (req, res) => {
  try {
    const { fullName, email, role, phone } = req.body;

    if (!fullName || !email || !role) {
      return res.status(400).json({
        success: false,
        message: "fullName, email, and role are required",
      });
    }

    if (!["admin", "instructor"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Only 'admin' and 'instructor' roles can be created",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existing = await User.findOne({
      email: normalizedEmail,
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: "Email already exists",
      });
    }

    const tempPassword = generateTemporaryPassword();

    const hashedPassword = await bcrypt.hash(
      tempPassword,
      BCRYPT_ROUNDS
    );

    const user = await User.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role,
      phone: phone ? phone.trim() : "",
      status: "active",
      mustChangePassword: true,
    });

    await createAuditLog({
      user: req.user,
      action: "CREATE",
      entity: "User",
      entityId: user._id,
      changes: {
        role: user.role,
        email: user.email,
      },
      req,
    });

    return res.status(201).json({
      success: true,
      message: "User created successfully",
      credentials: {
        email: user.email,
        tempPassword,
      },
      user: sanitizeUser(user),
    });
  } catch (error) {
    return sendServerError(res, error);
  }
};

// =========================
// Update user (Super Admin only)
// =========================
exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { fullName, phone, photo } = req.body;

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Only the Super Admin itself may update its own account.
    if (
      user.role === "super_admin" &&
      user._id.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "Cannot modify another Super Admin account",
      });
    }

    const changes = {};

    if (fullName !== undefined) {
      const newFullName = String(fullName).trim();

      if (newFullName !== user.fullName) {
        changes.fullName = {
          from: user.fullName,
          to: newFullName,
        };
      }

      user.fullName = newFullName;
    }

    if (phone !== undefined) {
      const newPhone = String(phone).trim();

      if (newPhone !== user.phone) {
        changes.phone = {
          from: user.phone,
          to: newPhone,
        };
      }

      user.phone = newPhone;
    }

    if (photo !== undefined) {
      const newPhoto = String(photo).trim();

      if (newPhoto !== user.photo) {
        changes.photo = {
          from: user.photo,
          to: newPhoto,
        };
      }

      user.photo = newPhoto;
    }

    await user.save();

    await createAuditLog({
      user: req.user,
      action: "UPDATE",
      entity: "User",
      entityId: user._id,
      changes:
        Object.keys(changes).length > 0
          ? changes
          : { message: "No profile fields changed" },
      req,
    });

    return res.status(200).json({
      success: true,
      message: "User updated successfully",
      user: sanitizeUser(user),
    });
  } catch (error) {
    return sendServerError(res, error);
  }
};

// =========================
// Change user role (Super Admin only)
// =========================
exports.changeRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!role) {
      return res.status(400).json({
        success: false,
        message: "role is required",
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.role === "super_admin") {
      return res.status(403).json({
        success: false,
        message: "Cannot change Super Admin role",
      });
    }

    if (!["admin", "instructor", "student"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role. Allowed: admin, instructor, student",
      });
    }

    const previousRole = user.role;

    user.role = role;

    await user.save();

    await createAuditLog({
      user: req.user,
      action: "UPDATE",
      entity: "User",
      entityId: user._id,
      changes: {
        field: "role",
        from: previousRole,
        to: role,
      },
      req,
    });

    return res.status(200).json({
      success: true,
      message: "User role updated successfully",
      user: sanitizeUser(user),
    });
  } catch (error) {
    return sendServerError(res, error);
  }
};

// =========================
// Activate/Deactivate user (Super Admin only)
// =========================
exports.toggleUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!["active", "inactive", "locked"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status. Allowed: active, inactive, locked",
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.role === "super_admin" && status !== "active") {
      return res.status(403).json({
        success: false,
        message: "Cannot deactivate Super Admin accounts",
      });
    }

    const previousStatus = user.status;

    user.status = status;

    if (status !== "locked") {
      user.accountLockedUntil = null;
    }

    await user.save();

    await createAuditLog({
      user: req.user,
      action: "UPDATE",
      entity: "User",
      entityId: user._id,
      changes: {
        field: "status",
        from: previousStatus,
        to: status,
      },
      req,
    });

    return res.status(200).json({
      success: true,
      message: `User status updated to ${status}`,
      user: sanitizeUser(user),
    });
  } catch (error) {
    return sendServerError(res, error);
  }
};

// =========================
// Reset user password (Super Admin only)
// =========================
exports.resetPassword = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const tempPassword = generateTemporaryPassword();

    const hashedPassword = await bcrypt.hash(
      tempPassword,
      BCRYPT_ROUNDS
    );

    user.password = hashedPassword;
    user.passwordChangedAt = new Date();
    user.failedLoginAttempts = 0;
    user.accountLockedUntil = null;
    user.mustChangePassword = true;

    await user.save();

    await createAuditLog({
      user: req.user,
      action: "UPDATE",
      entity: "User",
      entityId: user._id,
      changes: {
        field: "password",
        action: "reset",
      },
      req,
    });

    return res.status(200).json({
      success: true,
      message: "Password reset successfully",
      credentials: {
        email: user.email,
        tempPassword,
      },
    });
  } catch (error) {
    return sendServerError(res, error);
  }
};

// =========================
// Delete user (Super Admin only)
// =========================
exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.role === "super_admin") {
      return res.status(403).json({
        success: false,
        message: "Cannot delete Super Admin accounts",
      });
    }

    const deletedUser = {
      id: user._id,
      email: user.email,
      role: user.role,
      fullName: user.fullName,
    };

    await User.findByIdAndDelete(id);

    await createAuditLog({
      user: req.user,
      action: "DELETE",
      entity: "User",
      entityId: deletedUser.id,
      changes: {
        deletedUser,
      },
      req,
    });

    return res.status(200).json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (error) {
    return sendServerError(res, error);
  }
};

// =========================
// Unlock user account (Super Admin only)
// =========================
exports.unlockAccount = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    user.accountLockedUntil = null;
    user.failedLoginAttempts = 0;
    user.status = "active";

    await user.save();

    await createAuditLog({
      user: req.user,
      action: "UPDATE",
      entity: "User",
      entityId: user._id,
      changes: {
        account: "unlocked",
        status: "active",
        failedLoginAttempts: 0,
      },
      req,
    });

    return res.status(200).json({
      success: true,
      message: "User account unlocked",
      user: sanitizeUser(user),
    });
  } catch (error) {
    return sendServerError(res, error);
  }
};

// =========================
// Get user statistics (Super Admin only)
// =========================
exports.getUserStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();

    const superAdmins = await User.countDocuments({
      role: "super_admin",
    });

    const admins = await User.countDocuments({
      role: "admin",
    });

    const instructors = await User.countDocuments({
      role: "instructor",
    });

    const students = await User.countDocuments({
      role: "student",
    });

    const activeUsers = await User.countDocuments({
      status: "active",
    });

    const inactiveUsers = await User.countDocuments({
      status: "inactive",
    });

    const lockedUsers = await User.countDocuments({
      status: "locked",
    });

    return res.status(200).json({
      success: true,
      stats: {
        totalUsers,

        byRole: {
          superAdmins,
          admins,
          instructors,
          students,
        },

        byStatus: {
          active: activeUsers,
          inactive: inactiveUsers,
          locked: lockedUsers,
        },
      },
    });
  } catch (error) {
    return sendServerError(res, error);
  }
};