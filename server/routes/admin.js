import { Router } from 'express';
import { db, MASTER_ADMIN_EMAIL } from '../db.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { requireAdmin } from '../middleware/requireAdmin.js';
import { hashPassword } from '../auth-utils.js';
import { logAudit } from '../audit.js';

export const adminRouter = Router();
adminRouter.use(requireAuth, requireAdmin);

function toUser(row) {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    status: row.status,
    createdAt: row.created_at
  };
}

function toResetRequest(row) {
  return {
    id: row.id,
    userId: row.user_id,
    userName: row.user_name,
    email: row.email,
    status: row.status,
    createdAt: row.created_at,
    resolvedAt: row.resolved_at ?? undefined
  };
}

adminRouter.get('/users', (_req, res) => {
  const rows = db.prepare('SELECT * FROM users ORDER BY created_at DESC').all();
  res.json(rows.map(toUser));
});

adminRouter.post('/users', (req, res) => {
  const b = req.body || {};
  if (!b.email || !b.password || !b.name) {
    return res.status(400).json({ error: 'email, password, name are required' });
  }
  if (b.password.length < 8) {
    return res.status(400).json({ error: '비밀번호는 8자 이상이어야 합니다.' });
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(b.email);
  if (existing) return res.status(409).json({ error: '이미 등록된 이메일입니다.' });

  const id = `user-${Date.now()}`;
  db.prepare('INSERT INTO users (id, email, password_hash, name, role, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)').run(
    id, b.email, hashPassword(b.password), b.name, 'member', 'approved', new Date().toISOString()
  );
  logAudit(req, 'CREATE_USER', 'user', id, `관리자가 계정 생성: ${b.email}`);

  res.status(201).json(toUser(db.prepare('SELECT * FROM users WHERE id = ?').get(id)));
});

adminRouter.patch('/users/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });

  const b = req.body || {};
  const next = {
    name: b.name ?? row.name,
    email: b.email ?? row.email,
    role: b.role ?? row.role,
    status: b.status ?? row.status
  };

  if (row.email === MASTER_ADMIN_EMAIL && (next.email !== row.email || next.role !== 'admin' || next.status !== 'approved')) {
    return res.status(400).json({ error: '마스터 관리자 계정 정보는 변경할 수 없습니다.' });
  }
  if (next.email !== row.email) {
    const existing = db.prepare('SELECT id FROM users WHERE email = ? AND id != ?').get(next.email, row.id);
    if (existing) return res.status(409).json({ error: '이미 등록된 이메일입니다.' });
  }
  if (!['admin', 'member'].includes(next.role)) {
    return res.status(400).json({ error: 'role must be admin or member' });
  }
  if (!['pending', 'approved', 'rejected'].includes(next.status)) {
    return res.status(400).json({ error: 'status must be pending, approved, or rejected' });
  }

  db.prepare('UPDATE users SET name = ?, email = ?, role = ?, status = ? WHERE id = ?').run(
    next.name, next.email, next.role, next.status, row.id
  );
  logAudit(req, 'UPDATE_USER', 'user', row.id, `사용자 정보 수정: ${next.email}`);
  res.json(toUser(db.prepare('SELECT * FROM users WHERE id = ?').get(row.id)));
});

adminRouter.delete('/users/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });

  if (row.email === MASTER_ADMIN_EMAIL) {
    return res.status(400).json({ error: '마스터 관리자 계정은 삭제할 수 없습니다.' });
  }
  if (row.id === req.user.sub) {
    return res.status(400).json({ error: '현재 로그인한 계정은 삭제할 수 없습니다.' });
  }

  db.prepare('DELETE FROM users WHERE id = ?').run(row.id);
  logAudit(req, 'DELETE_USER', 'user', row.id, `사용자 삭제: ${row.email}`);
  res.status(204).send();
});

adminRouter.post('/users/:id/approve', (req, res) => {
  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });

  db.prepare("UPDATE users SET status = 'approved' WHERE id = ?").run(row.id);
  logAudit(req, 'APPROVE_USER', 'user', row.id, `가입 승인: ${row.email}`);
  res.json(toUser(db.prepare('SELECT * FROM users WHERE id = ?').get(row.id)));
});

adminRouter.post('/users/:id/reject', (req, res) => {
  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });
  if (row.role === 'admin') return res.status(400).json({ error: '관리자 계정은 거절할 수 없습니다.' });

  db.prepare("UPDATE users SET status = 'rejected' WHERE id = ?").run(row.id);
  logAudit(req, 'REJECT_USER', 'user', row.id, `가입 거절: ${row.email}`);
  res.json(toUser(db.prepare('SELECT * FROM users WHERE id = ?').get(row.id)));
});

adminRouter.post('/users/:id/reset-password', (req, res) => {
  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });

  const { newPassword } = req.body || {};
  if (!newPassword || newPassword.length < 8) {
    return res.status(400).json({ error: '새 비밀번호는 8자 이상이어야 합니다.' });
  }

  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hashPassword(newPassword), row.id);
  logAudit(req, 'RESET_PASSWORD', 'user', row.id, `관리자가 ${row.email} 비밀번호를 재설정함`);

  res.json({ user: toUser(db.prepare('SELECT * FROM users WHERE id = ?').get(row.id)) });
});

adminRouter.get('/password-resets', (_req, res) => {
  const rows = db.prepare(`
    SELECT pr.*, u.name AS user_name
    FROM password_reset_requests pr
    JOIN users u ON u.id = pr.user_id
    ORDER BY pr.created_at DESC
  `).all();
  res.json(rows.map(toResetRequest));
});

adminRouter.post('/password-resets/:id/resolve', (req, res) => {
  const row = db.prepare('SELECT * FROM password_reset_requests WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });
  if (row.status !== 'pending') return res.status(400).json({ error: '이미 처리된 요청입니다.' });

  const { newPassword } = req.body || {};
  if (!newPassword || newPassword.length < 8) {
    return res.status(400).json({ error: '새 비밀번호는 8자 이상이어야 합니다.' });
  }

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(row.user_id);
  if (!user) return res.status(404).json({ error: 'User not found' });

  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hashPassword(newPassword), user.id);
  db.prepare("UPDATE password_reset_requests SET status = 'resolved', resolved_at = ? WHERE id = ?").run(
    new Date().toISOString(), row.id
  );
  logAudit(req, 'RESOLVE_PASSWORD_RESET', 'user', user.id, `비밀번호 재설정 요청 처리: ${user.email}`);

  res.json({ user: toUser(user) });
});

adminRouter.get('/audit-logs', (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 200, 500);
  const rows = db.prepare('SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT ?').all(limit);
  res.json(rows.map((r) => ({
    id: r.id,
    userId: r.user_id ?? undefined,
    userName: r.user_name,
    action: r.action,
    entityType: r.entity_type,
    entityId: r.entity_id ?? undefined,
    detail: r.detail ?? undefined,
    createdAt: r.created_at
  })));
});
