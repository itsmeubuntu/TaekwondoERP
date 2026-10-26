const express = require("express");

const router = express.Router();

const controller = require("../controllers/registration.controller");

const { protect, authorize } = require("../middleware/auth.middleware");

const upload = require("../middleware/upload.middleware");

const { authLimiter } = require("../middleware/rateLimiter");

const { body, param } = require("express-validator");

const { validate } = require("../middleware/validate");

// =========================
// PUBLIC — no auth required.
// Anyone can submit an application.
// =========================

router.post(
  "/",

  authLimiter,

  upload.single("photo"),

  body("firstName")
    .trim()
    .notEmpty()
    .withMessage("First name is required"),

  body("lastName")
    .trim()
    .notEmpty()
    .withMessage("Last name is required"),

  body("gender")
    .notEmpty()
    .withMessage("Gender is required"),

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
  validate,

  controller.submitRegistration
);

// =========================
// ADMIN/INSTRUCTOR ONLY
// Everything below requires login.
// =========================

router.get(
  "/",
  protect,
  authorize("admin", "instructor"),
  controller.getRegistrations
);

// Validate registration MongoDB ID
const validRegistrationId = [
  param("id")
    .isMongoId()
    .withMessage("Invalid registration ID"),
  validate,
];

router.get(
  "/:id",
  protect,
  authorize("admin", "instructor"),
  validRegistrationId,
  controller.getRegistration
);

router.put(
  "/:id/approve",
  protect,
  authorize("admin"),
  validRegistrationId,
  controller.approveRegistration
);

router.put(
  "/:id/reject",
  protect,
  authorize("admin"),
  validRegistrationId,
  controller.rejectRegistration
);

router.delete(
  "/:id",
  protect,
  authorize("admin"),
  validRegistrationId,
  controller.deleteRegistration
);

module.exports = router;