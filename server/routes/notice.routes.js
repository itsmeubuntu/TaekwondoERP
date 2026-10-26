const express = require("express");

const router = express.Router();

const controller = require("../controllers/notice.controller");

const { protect, authorize } = require("../middleware/auth.middleware");

const { param } = require("express-validator");
const { validate } = require("../middleware/validate");

const validNoticeId = [
  param("id")
    .isMongoId()
    .withMessage("Invalid notice ID"),
  validate,
];

router.get(
  "/",
  protect,
  controller.getNotices
);

router.post(
  "/",
  protect,
  authorize("admin", "instructor"),
  controller.createNotice
);

router.delete(
  "/:id",
  protect,
  authorize("admin", "instructor"),
  validNoticeId,
  controller.deleteNotice
);

module.exports = router;