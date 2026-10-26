const express = require("express");

const router = express.Router();

const controller = require("../controllers/fee.controller");

const { protect } = require("../middleware/auth.middleware");

const { param } = require("express-validator");
const { validate } = require("../middleware/validate");

router.use(protect);

// Validate MongoDB ObjectIds
const validStudentId = [
  param("studentId")
    .isMongoId()
    .withMessage("Invalid student ID"),
  validate,
];

const validFeeId = [
  param("id")
    .isMongoId()
    .withMessage("Invalid fee ID"),
  validate,
];

router.post("/", controller.createFee);

router.get("/summary", controller.getSummary);

router.get("/monthly-report", controller.getMonthlyReport);

router.get("/monthly-report/csv", controller.downloadMonthlyReportCsv);

router.get("/monthly-report/pdf", controller.downloadMonthlyReportPdf);

router.get("/suggested-amount", controller.getSuggestedAmount);

router.get("/", controller.getFees);

router.get(
  "/student/:studentId",
  validStudentId,
  controller.getStudentFees
);

router.get(
  "/balance/:studentId",
  validStudentId,
  controller.getStudentBalance
);

router.get(
  "/:id/receipt-pdf",
  validFeeId,
  controller.downloadReceiptPdf
);

module.exports = router;