const AuditLog = require("../models/auditLog");

const logAudit = ({
  action,
  entity,
  getEntityId = null,
  getChanges = null,
}) => {
  return async (req, res, next) => {
    try {
      const originalJson = res.json.bind(res);

      res.json = async (data) => {
        // Only record successful operations.
        if (res.statusCode >= 200 && res.statusCode < 300) {
          try {
            await AuditLog.create({
              user: req.user?._id || null,
              action,
              entity,
              entityId: getEntityId
                ? getEntityId(req, data)
                : null,
              changes: getChanges
                ? getChanges(req, data)
                : null,
              ipAddress:
                req.ip ||
                req.headers["x-forwarded-for"] ||
                req.socket.remoteAddress ||
                null,
              userAgent: req.get("user-agent") || null,
            });
          } catch (auditError) {
            // Audit failure must never break the actual ERP operation.
            console.error(
              "⚠️ Audit log creation failed:",
              auditError.message
            );
          }
        }

        return originalJson(data);
      };

      next();
    } catch (error) {
      next(error);
    }
  };
};

module.exports = {
  logAudit,
};