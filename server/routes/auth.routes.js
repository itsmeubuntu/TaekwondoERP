const express = require("express");

const router = express.Router();

const authController = require("../controllers/auth.controller");
const {
  protect,
  protectForPasswordChange,
  authorize,
} = require("../middleware/auth.middleware");
const { body } = require("express-validator");
const { validate } = require("../middleware/validate");
const { authLimiter } = require("../middleware/rateLimiter");

// ====================
// Public registration
// ====================
router.post(
  "/register",
  authLimiter,

  body("firstName")
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage("First name must be 50 characters or fewer"),

  body("middleName")
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage("Middle name must be 50 characters or fewer"),

  body("lastName")
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage("Last name must be 50 characters or fewer"),

  body("email")
    .trim()
    .isEmail()
    .withMessage("A valid email is required")
    .normalizeEmail(),

  body("password")
    .isString()
    .withMessage("Password must be a string")
    .isLength({ min: 12, max: 128 })
    .withMessage("Password must be between 12 and 128 characters"),

  body("phone")
    .optional()
    .trim()
    .isLength({ max: 30 })
    .withMessage("Phone number is too long"),

  body("role")
    .optional()
    .equals("student")
    .withMessage("Public registration is only available for students"),

  validate,
  authController.register
);

// ====================
// Login
// ====================
router.post(
  "/login",
  authLimiter,

  body("email")
    .trim()
    .isEmail()
    .withMessage("A valid email is required")
    .normalizeEmail(),

  body("password")
    .notEmpty()
    .withMessage("Password is required"),

  validate,
  authController.login
);

// ====================
// Current user
// ====================
router.get(
  "/me",
  protectForPasswordChange,
  authController.me
);

// ====================
// Create student portal login
// ====================
router.post(
  "/create-portal-login",
  protect,
  authorize("admin", "instructor"),
  authController.createPortalLogin
);
// ====================
// Change password
// ====================
router.post(
  "/change-password",
  authLimiter,
  protectForPasswordChange,
  body("currentPassword")
    .isString()
    .notEmpty()
    .withMessage("Current password is required"),
  body("newPassword")
    .isString()
    .isLength({ min: 12, max: 128 })
    .withMessage("New password must be between 12 and 128 characters"),
  validate,
  authController.changePassword
);
module.exports = router;