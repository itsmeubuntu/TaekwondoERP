const express = require("express");

const router = express.Router();

const controller = require("../controllers/notification.controller");

const { protect, authorize } = require("../middleware/auth.middleware");

const { param } = require("express-validator");
const { validate } = require("../middleware/validate");

router.use(protect);

// Validate MongoDB Notification ID
const validNotificationId = [
  param("id")
    .isMongoId()
    .withMessage("Invalid notification ID"),
  validate,
];

// Any logged-in user

router.get(
  "/me",
  controller.getMyNotifications
);

router.put(
  "/:id/read",
  validNotificationId,
  controller.markAsRead
);

router.put(
  "/read-all",
  controller.markAllAsRead
);

// For all
router.post(
  "/",
  controller.createNotification
);

router.get(
  "/sent",
  authorize("admin", "instructor"),
  controller.getSentNotifications
);

router.get(
  "/student-accounts",
  authorize("admin", "instructor"),
  controller.getStudentAccounts
);

router.delete(
  "/:id",
  authorize("admin", "instructor"),
  validNotificationId,
  controller.deleteNotification
);

module.exports = router;