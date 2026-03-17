const AuditLog = require('../models/AuditLog');
const logger = require('../utils/logger');

const auditLog = (action, entity) => {
  return async (req, res, next) => {
    const originalSend = res.json.bind(res);

    res.json = function (body) {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        AuditLog.create({
          action,
          entity,
          entityId: body?.data?._id || body?.data?.id,
          performedBy: req.user?._id,
          performedByModel: req.userModel,
          details: {
            method: req.method,
            path: req.originalUrl,
            body: sanitizeBody(req.body),
          },
          ipAddress: req.ip,
          userAgent: req.get('user-agent'),
        }).catch((err) => {
          logger.error(`Audit log error: ${err.message}`);
        });
      }

      return originalSend(body);
    };

    next();
  };
};

const sanitizeBody = (body) => {
  const sanitized = { ...body };
  const sensitiveFields = ['password', 'token', 'secret', 'creditCard'];
  sensitiveFields.forEach((field) => {
    if (sanitized[field]) {
      sanitized[field] = '[REDACTED]';
    }
  });
  return sanitized;
};

module.exports = auditLog;
