const express = require("express");
const router = express.Router();

const auditLogController = require("../controllers/auditLog.controller");
const {
  protect,
  requireSuperAdmin,
} = require("../middleware/auth.middleware");

const { param } = require("express-validator");
const { validate } = require("../middleware/validate");

// ========================================
// All Audit Log Routes
// Super Admin Only
// ========================================
router.use(protect);
router.use(requireSuperAdmin);

// ========================================
// Validate Audit Log ID
// ========================================
const validAuditLogId = [
  param("id").isMongoId().withMessage("Invalid audit log ID"),
  validate,
];

// ========================================
// Routes
// ========================================

// Get paginated audit logs
// Supports filters:
// ?page=1
// ?limit=25
// ?action=LOGIN
// ?entity=User
// ?userId=...
// ?from=YYYY-MM-DD
// ?to=YYYY-MM-DD
router.get("/", auditLogController.getAuditLogs);

// Get audit statistics
router.get("/stats", auditLogController.getAuditStats);

// Get a single audit log
router.get(
  "/:id",
  validAuditLogId,
  auditLogController.getAuditLog
);

module.exports = router;