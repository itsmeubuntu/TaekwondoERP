const express = require("express");

const router = express.Router();

const controller = require("../controllers/certificate.controller");

const { protect } = require("../middleware/auth.middleware");

const { param } = require("express-validator");

const { validate } = require("../middleware/validate");

router.use(protect);

// Validate MongoDB Exam ID
const validExamId = [
  param("examId")
    .isMongoId()
    .withMessage("Invalid exam ID"),
  validate,
];

router.get(
  "/generate/:examId",
  validExamId,
  controller.generateCertificate
);

router.get(
  "/",
  controller.getCertificates
);

module.exports = router;