const express = require("express");
const router = express.Router();

const userController = require("../controllers/user.controller");
const { protect, requireSuperAdmin } = require("../middleware/auth.middleware");

const {
  param,
  body,
} = require("express-validator");

const { validate } = require("../middleware/validate");

// All routes require authentication and Super Admin role
router.use(protect);
router.use(requireSuperAdmin);

// Reusable MongoDB User ID validation
const validUserId = [
  param("id")
    .isMongoId()
    .withMessage("Invalid user ID"),
  validate,
];

// Validate user creation
const validateCreateUser = [
  body("fullName")
    .trim()
    .notEmpty()
    .withMessage("Full name is required")
    .isLength({ max: 120 })
    .withMessage("Full name must not exceed 120 characters"),

  body("email")
    .trim()
    .isEmail()
    .withMessage("Enter a valid email address")
    .normalizeEmail(),

  body("role")
    .optional()
    .isIn(["admin", "instructor", "student", "parent"])
    .withMessage("Invalid user role"),

  body("phone")
    .optional()
    .isString()
    .trim()
    .isLength({ max: 30 })
    .withMessage("Phone number is too long"),

  validate,
];

// Validate user updates
const validateUpdateUser = [
  body("fullName")
    .optional()
    .isString()
    .trim()
    .notEmpty()
    .withMessage("Full name cannot be empty")
    .isLength({ max: 120 })
    .withMessage("Full name must not exceed 120 characters"),

  body("phone")
    .optional()
    .isString()
    .trim()
    .isLength({ max: 30 })
    .withMessage("Phone number is too long"),

  body("photo")
    .optional()
    .isString()
    .trim()
    .isLength({ max: 500 })
    .withMessage("Photo value is too long"),

  validate,
];

// Validate role changes
const validateRole = [
  body("role")
    .isIn(["super_admin", "admin", "instructor", "student", "parent"])
    .withMessage("Invalid user role"),

  validate,
];

// Validate status changes
const validateStatus = [
  body("status")
    .optional()
    .isIn(["active", "inactive", "locked"])
    .withMessage("Invalid account status"),

  validate,
];

// User management routes
router.get("/", userController.getAllUsers);
router.get("/stats", userController.getUserStats);
router.get("/:id", validUserId, userController.getUser);

router.post(
  "/",
  validateCreateUser,
  userController.createUser
);

router.put(
  "/:id",
  validUserId,
  validateUpdateUser,
  userController.updateUser
);

router.delete(
  "/:id",
  validUserId,
  userController.deleteUser
);

// Role and status management
router.patch(
  "/:id/role",
  validUserId,
  validateRole,
  userController.changeRole
);

router.patch(
  "/:id/status",
  validUserId,
  validateStatus,
  userController.toggleUserStatus
);

router.patch(
  "/:id/unlock",
  validUserId,
  userController.unlockAccount
);

// Password management
router.post(
  "/:id/reset-password",
  validUserId,
  userController.resetPassword
);

module.exports = router;