const express = require("express");

const router = express.Router();

const controller = require("../controllers/staffRegistration.controller");

const { protect, authorize } = require("../middleware/auth.middleware");

const { authLimiter } = require("../middleware/rateLimiter");

const { body, param } = require("express-validator");

const { validate } = require("../middleware/validate");

// =========================
// PUBLIC STAFF REGISTRATION
// =========================

router.post(
  "/",

  authLimiter,

  body("firstName")
    .trim()
    .notEmpty()
    .withMessage("First name is required"),

  body("lastName")
    .trim()
    .notEmpty()
    .withMessage("Last name is required"),

  body("phone")
    .trim()
    .notEmpty()
    .withMessage("Phone is required"),

  body("email")
    .isEmail()
    .withMessage("A valid email is required"),

    body("password")
  .isLength({ min: 12 })
  .withMessage("Password must be at least 12 characters")
  .matches(/[A-Z]/)
  .withMessage("Password must contain at least one uppercase letter")
  .matches(/[a-z]/)
  .withMessage("Password must contain at least one lowercase letter")
  .matches(/[0-9]/)
  .withMessage("Password must contain at least one number")
  .matches(/[^A-Za-z0-9]/)
  .withMessage("Password must contain at least one special character"),
  
  body("requestedRole")
    .isIn(["admin", "instructor"])
    .withMessage("requestedRole must be 'admin' or 'instructor'"),

  validate,

  controller.submitStaffRegistration
);

// =========================
// PROTECTED ADMIN AREA
// =========================

router.use(protect);

router.get(
  "/",
  authorize("super_admin"),
  controller.getStaffRegistrations
);

// Validate Staff Registration MongoDB ID
const validStaffRegistrationId = [
  param("id")
    .isMongoId()
    .withMessage("Invalid staff registration ID"),
  validate,
];

router.put(
  "/:id/approve",
  authorize("super_admin"),
  validStaffRegistrationId,
  controller.approveStaffRegistration
);

router.put(
  "/:id/reject",
  authorize("super_admin"),
  validStaffRegistrationId,
  controller.rejectStaffRegistration
);

module.exports = router;