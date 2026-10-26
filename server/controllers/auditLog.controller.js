const AuditLog = require("../models/auditLog");

// ========================================
// Helper: Safe Pagination
// ========================================
function getPagination(query) {
  const page = Math.max(Number.parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(
    Math.max(Number.parseInt(query.limit, 10) || 25, 1),
    100
  );

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
}

// ========================================
// Helper: Escape Regex
// Prevents regex injection / ReDoS
// ========================================
function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// ========================================
// Get Audit Logs
// Super Admin Only
// ========================================
const getAuditLogs = async (req, res) => {
  try {
    const { page, limit, skip } = getPagination(req.query);

    const filter = {};

    // Filter by action
    if (req.query.action) {
      const allowedActions = [
        "CREATE",
        "UPDATE",
        "DELETE",
        "LOGIN",
        "LOGIN_FAILED",
        "APPROVE",
        "REJECT",
      ];

      if (!allowedActions.includes(req.query.action)) {
        return res.status(400).json({
          success: false,
          message: "Invalid audit action",
        });
      }

      filter.action = req.query.action;
    }

    // Filter by entity
    if (req.query.entity) {
      const entity = String(req.query.entity).trim();

      if (entity.length > 100) {
        return res.status(400).json({
          success: false,
          message: "Entity filter is too long",
        });
      }

      filter.entity = {
        $regex: escapeRegex(entity),
        $options: "i",
      };
    }

    // Filter by user
    if (req.query.userId) {
      const mongoose = require("mongoose");

      if (!mongoose.Types.ObjectId.isValid(req.query.userId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid user ID",
        });
      }

      filter.user = req.query.userId;
    }

    // Optional date filters
    if (req.query.from || req.query.to) {
      filter.createdAt = {};

      if (req.query.from) {
        const fromDate = new Date(req.query.from);

        if (Number.isNaN(fromDate.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid from date",
          });
        }

        filter.createdAt.$gte = fromDate;
      }

      if (req.query.to) {
        const toDate = new Date(req.query.to);

        if (Number.isNaN(toDate.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid to date",
          });
        }

        // Include the complete "to" date when only YYYY-MM-DD is supplied.
        if (/^\d{4}-\d{2}-\d{2}$/.test(String(req.query.to))) {
          toDate.setHours(23, 59, 59, 999);
        }

        filter.createdAt.$lte = toDate;
      }

      if (Object.keys(filter.createdAt).length === 0) {
        delete filter.createdAt;
      }
    }

    const [logs, total] = await Promise.all([
      AuditLog.find(filter)
        .populate("user", "fullName email role")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      AuditLog.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(total / limit);

    return res.status(200).json({
      success: true,
      data: logs,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    });
  } catch (error) {
    console.error("Get Audit Logs Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve audit logs",
    });
  }
};

// ========================================
// Get Single Audit Log
// Super Admin Only
// ========================================
const getAuditLog = async (req, res) => {
  try {
    const { id } = req.params;

    const mongoose = require("mongoose");

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid audit log ID",
      });
    }

    const log = await AuditLog.findById(id)
      .populate("user", "fullName email role")
      .lean();

    if (!log) {
      return res.status(404).json({
        success: false,
        message: "Audit log not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: log,
    });
  } catch (error) {
    console.error("Get Audit Log Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve audit log",
    });
  }
};

// ========================================
// Get Audit Statistics
// Super Admin Only
// ========================================
const getAuditStats = async (req, res) => {
  try {
    const [actionStats, entityStats, totalLogs] = await Promise.all([
      AuditLog.aggregate([
        {
          $group: {
            _id: "$action",
            count: { $sum: 1 },
          },
        },
        {
          $sort: {
            count: -1,
          },
        },
      ]),

      AuditLog.aggregate([
        {
          $group: {
            _id: "$entity",
            count: { $sum: 1 },
          },
        },
        {
          $sort: {
            count: -1,
          },
        },
        {
          $limit: 20,
        },
      ]),

      AuditLog.countDocuments(),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        totalLogs,
        byAction: actionStats,
        byEntity: entityStats,
      },
    });
  } catch (error) {
    console.error("Get Audit Stats Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve audit statistics",
    });
  }
};

module.exports = {
  getAuditLogs,
  getAuditLog,
  getAuditStats,
};