import AuditLog from '../models/AuditLog.js';

export const logAudit = async ({ actor, action, entityType = 'System', entityId = '', details = '' }) => {
  try {
    await AuditLog.create({
      actorId: actor?._id || null,
      actorName: actor?.name || 'System',
      actorRole: actor?.role || 'system',
      action,
      entityType,
      entityId: String(entityId || ''),
      details,
    });
  } catch {
    // Non-blocking audit logging
  }
};
