const express = require("express");
const router = express.Router();

const controller = require("../controllers/student.controller");

const { protect, authorize } = require("../middleware/auth.middleware");

const upload = require("../middleware/upload.middleware");

const { param } = require("express-validator");
const { validate } = require("../middleware/validate");

router.use(protect);

// Validate MongoDB ObjectId
const validStudentId = [
  param("id")
    .isMongoId()
    .withMessage("Invalid student ID"),
  validate,
];

// Everyone logged in can view
router.get("/", controller.getStudents);

router.get(
  "/:id",
  validStudentId,
  controller.getStudent
);

// Only admin and instructor can modify
router.post(
  "/",
  authorize("admin", "instructor"),
  upload.single("photo"),
  controller.createStudent
);

router.put(
  "/:id",
  authorize("admin", "instructor"),
  validStudentId,
  upload.single("photo"),
  controller.updateStudent
);

router.delete(
  "/:id",
  authorize("admin", "instructor"),
  validStudentId,
  controller.deleteStudent
);

module.exports = router;