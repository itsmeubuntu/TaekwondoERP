const express = require("express");

const router = express.Router();

const controller = require("../controllers/beltExam.controller");

const { protect } = require("../middleware/auth.middleware");

const { param } = require("express-validator");
const { validate } = require("../middleware/validate");

router.use(protect);

// Validate MongoDB Student ID
const validStudentId = [
  param("studentId")
    .isMongoId()
    .withMessage("Invalid student ID"),
  validate,
];

// Validate MongoDB Belt Exam ID
const validExamId = [
  param("id")
    .isMongoId()
    .withMessage("Invalid belt exam ID"),
  validate,
];

router.post("/", controller.createExam);

router.get("/", controller.getExams);

router.get(
  "/next-belt/:studentId",
  validStudentId,
  controller.getNextEligibleBelt
);

router.put(
  "/:id/result",
  validExamId,
  controller.updateResult
);

router.delete(
  "/:id",
  validExamId,
  controller.deleteExam
);

module.exports = router;