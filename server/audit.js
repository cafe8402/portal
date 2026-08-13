import { db } from './db.js';

const insertLog = db.prepare(`
  INSERT INTO audit_logs (id, user_id, user_name, action, entity_type, entity_id, detail, created_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`);

export function logAudit(req, action, entityType, entityId, detail) {
  const userId = req.user?.sub ?? null;
  const userName = req.user?.name ?? 'System';
  insertLog.run(
    `log-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    userId,
    userName,
    action,
    entityType,
    entityId ? String(entityId) : null,
    detail ?? null,
    new Date().toISOString()
  );
}
