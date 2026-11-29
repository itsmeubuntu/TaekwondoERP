const jwt = require("jsonwebtoken");
const User = require("../models/user");

const fail = (res, code, message, extra = {}) =>
  res.status(code).json({ success: false, ...extra, message });

const requirePasswordChangeComplete = (req, res, next) => {
  if (!req.user) return fail(res, 401, "Not authenticated");

  if (req.user.mustChangePassword === true) {
    return fail(
      res,
      403,
      "Please change your temporary password before continuing.",
      { code: "PASSWORD_CHANGE_REQUIRED" }
    );
  }

  next();
};

const authenticate = async (req, res, next, allowPasswordChange = false) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith("Bearer ") && authHeader.split(" ")[1];

    if (!token) return fail(res, 401, "Not authorized, no token");

    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET is not configured");
      return fail(res, 500, "Server authentication configuration error");
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET, {
      issuer: "taekwondo-erp",
      audience: "taekwondo-erp-client",
    });

    if (!decoded.id) return fail(res, 401, "Invalid authentication token");

    // Always read the current user from the database; never trust JWT role/status.
    const user = await User.findById(decoded.id)
      .select("-password -hashedBackupCodes")
      .lean();

    if (!user) return fail(res, 401, "User account no longer exists");

    const passwordVersion = user.passwordChangedAt
      ? new Date(user.passwordChangedAt).getTime()
      : null;

    if (passwordVersion !== null && decoded.passwordVersion !== passwordVersion) {
      return fail(res, 401, "Authentication token is no longer valid");
    }

    if (user.status !== "active") {
      return fail(res, 403, "User account is not active");
    }

    // lean() objects have no `id`, so add it (controllers use req.user.id).
    req.user = { ...user, id: String(user._id) };

    if (!allowPasswordChange) return requirePasswordChangeComplete(req, res, next);
    next();
  } catch (error) {
    console.error("Authentication error:", error.message);

    if (error.name === "TokenExpiredError") {
      return fail(res, 401, "Authentication token has expired");
    }
    if (error.name === "JsonWebTokenError") {
      return fail(res, 401, "Not authorized, token invalid");
    }
    return fail(res, 401, "Authentication failed");
  }
};

const protect = (req, res, next) => authenticate(req, res, next);
const protectForPasswordChange = (req, res, next) =>
  authenticate(req, res, next, true);

const normalize = (role) => role.replace(/_/g, "");

const authorize = (...allowedRoles) => (req, res, next) => {
  if (!req.user) return fail(res, 401, "Not authenticated");

  const userRole = req.user.role;

  // Super admin has access to all authorized areas.
  if (userRole === "super_admin") return next();

  const allowed = allowedRoles.some(
    (role) => role === userRole || normalize(role) === normalize(userRole)
  );

  if (!allowed) {
    return fail(
      res,
      403,
      `Access denied. Required roles: ${allowedRoles.join(", ")}. Your role: ${userRole}`
    );
  }

  next();
};

const requireRole = (roles, message) => (req, res, next) => {
  if (!req.user) return fail(res, 401, "Not authenticated");
  if (!roles.includes(req.user.role)) return fail(res, 403, message);
  next();
};

const requireSuperAdmin = requireRole(["super_admin"], "Super admin access required");
const requireAdmin = requireRole(["super_admin", "admin"], "Admin access required");

module.exports = {
  protect,
  protectForPasswordChange,
  authorize,
  requireSuperAdmin,
  requireAdmin,
  requirePasswordChangeComplete,
};