const jwt = require("jsonwebtoken");
const User = require("../models/user");

const requirePasswordChangeComplete = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: "Not authenticated",
    });
  }

  if (req.user.mustChangePassword === true) {
    return res.status(403).json({
      success: false,
      code: "PASSWORD_CHANGE_REQUIRED",
      message: "Please change your temporary password before continuing.",
    });
  }

  next();
};

const authenticate = async (req, res, next, allowPasswordChange = false) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Not authorized, no token",
      });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Not authorized, no token",
      });
    }

    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET is not configured");
      return res.status(500).json({
        success: false,
        message: "Server authentication configuration error",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET, {
      issuer: "taekwondo-erp",
      audience: "taekwondo-erp-client",
    });

    if (!decoded.id) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token",
      });
    }

    // Always get the current user from the database.
    // Do not trust role/status information from the JWT.
    const user = await User.findById(decoded.id)
      .select("-password -hashedBackupCodes")
      .lean();

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User account no longer exists",
      });
    }

    const passwordVersion = user.passwordChangedAt
      ? new Date(user.passwordChangedAt).getTime()
      : null;

    if (
      passwordVersion !== null &&
      decoded.passwordVersion !== passwordVersion
    ) {
      return res.status(401).json({
        success: false,
        message: "Authentication token is no longer valid",
      });
    }

    if (user.status !== "active") {
      return res.status(403).json({
        success: false,
        message: "User account is not active",
      });
    }

    // Make the current database user available to all protected routes.
    req.user = user;

    if (!allowPasswordChange) {
      return requirePasswordChangeComplete(req, res, next);
    }

    next();
  } catch (error) {
    console.error("Authentication error:", error.message);

    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Authentication token has expired",
      });
    }

    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({
        success: false,
        message: "Not authorized, token invalid",
      });
    }

    return res.status(401).json({
      success: false,
      message: "Authentication failed",
    });
  }
};

const protect = (req, res, next) => authenticate(req, res, next);
const protectForPasswordChange = (req, res, next) =>
  authenticate(req, res, next, true);


const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Not authenticated",
      });
    }

    const userRole = req.user.role;

    // Super admin has access to all authorized areas.
    if (userRole === "super_admin") {
      return next();
    }

    const hasPermission = allowedRoles.some(
      (role) =>
        role === userRole ||
        role.replace(/_/g, "") === userRole.replace(/_/g, "")
    );

    if (!hasPermission) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required roles: ${allowedRoles.join(
          ", "
        )}. Your role: ${userRole}`,
      });
    }

    next();
  };
};

const requireSuperAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: "Not authenticated",
    });
  }

  if (req.user.role !== "super_admin") {
    return res.status(403).json({
      success: false,
      message: "Super admin access required",
    });
  }

  next();
};

const requireAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: "Not authenticated",
    });
  }

  const allowed = ["super_admin", "admin"];

  if (!allowed.includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: "Admin access required",
    });
  }

  next();
};

module.exports = {
  protect,
  protectForPasswordChange,
  authorize,
  requireSuperAdmin,
  requireAdmin,
  requirePasswordChangeComplete,
};
