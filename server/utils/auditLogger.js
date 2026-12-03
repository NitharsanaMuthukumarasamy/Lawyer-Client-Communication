const AuditLog = require('../models/AuditLog');

const logAudit = async ({ performedBy, action, targetType, targetId, details, req }) => {
  try {
    const ipAddress = req
      ? req.headers['x-forwarded-for'] || req.socket.remoteAddress || ''
      : '';

    await AuditLog.create({
      performedBy: performedBy || (req && req.user ? req.user._id : null),
      action,
      targetType,
      targetId: String(targetId),
      details: details || {},
      ipAddress: String(ipAddress),
    });
  } catch (err) {
    console.error('Audit Log Error:', err.message);
  }
};

module.exports = logAudit;
