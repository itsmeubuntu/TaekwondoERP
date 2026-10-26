const express = require("express");

const router = express.Router();

const controller = require("../controllers/feeStructure.controller");

const { protect, authorize } = require("../middleware/auth.middleware");

const { param, body } = require("express-validator");

const { validate } = require("../middleware/validate");

const { BELT_ORDER } = require("../controllers/feeStructure.controller");

router.use(protect);

router.get(
  "/",
  authorize("admin", "instructor"),
  controller.getFeeStructures
);

router.put(
  "/:belt",
  authorize("admin"),

  param("belt")
    .isIn(BELT_ORDER)
    .withMessage("Invalid belt"),

  body("admissionFee")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Admission fee must be a non-negative number"),

  body("monthlyFee")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Monthly fee must be a non-negative number"),

  body("examFee")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Exam fee must be a non-negative number"),

  validate,

  controller.upsertFeeStructure
);

module.exports = router;