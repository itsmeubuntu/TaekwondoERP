const express = require("express");

const router = express.Router();

const controller = require("../controllers/attendance.controller");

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

router.post("/", controller.markAttendance);

router.get("/", controller.getAttendanceByDate);

router.get("/monthly-report", controller.getMonthlyReport);

router.get(
  "/student/:studentId",
  validStudentId,
  controller.getStudentAttendance
);

router.get(
  "/student/:studentId/summary",
  validStudentId,
  controller.getStudentSummary
);

module.exports = router;