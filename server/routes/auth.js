import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { db } from '../db.js';
import { hashPassword, verifyPassword } from '../auth-utils.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { logAudit } from '../audit.js';

export const authRouter = Router();

function toPublicUser(row) {
  return { id: row.id, email: row.email, name: row.name, role: row.role, status: row.status };
}

function signToken(row) {
  return jwt.sign({ sub: row.id, email: row.email, name: row.name, role: row.role }, process.env.JWT_SECRET, {
    expiresIn: '12h'
  });
}

authRouter.post('/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'email and password are required' });

  const row = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!row || !verifyPassword(password, row.password_hash)) {
    return res.status(401).json({ error: '이메일 또는 비밀번호가 올바르지 않습니다.' });
  }

  if (row.status === 'pending') {
    return res.status(403).json({ error: '관리자 승인 대기 중입니다. 승인 후 로그인할 수 있습니다.' });
  }
  if (row.status === 'rejected') {
    return res.status(403).json({ error: '가입 신청이 거절되었습니다. 관리자에게 문의해주세요.' });
  }

  res.json({ token: signToken(row), user: toPublicUser(row) });
});

authRouter.post('/register', (req, res) => {
  const { email, password, name } = req.body || {};
  if (!email || !password || !name) {
    return res.status(400).json({ error: 'email, password, name are required' });
  }
  if (password.length < 8) {
    return res.status(400).json({ error: '비밀번호는 8자 이상이어야 합니다.' });
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) return res.status(409).json({ error: '이미 등록된 이메일입니다.' });

  const id = `user-${Date.now()}`;
  db.prepare('INSERT INTO users (id, email, password_hash, name, role, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)').run(
    id, email, hashPassword(password), name, 'member', 'pending', new Date().toISOString()
  );
  logAudit({ user: { sub: id, name } }, 'REGISTER', 'user', id, `신규 가입 신청: ${email}`);

  res.status(201).json({ message: '회원가입 신청이 완료되었습니다. 관리자 승인 후 로그인할 수 있습니다.' });
});

authRouter.get('/me', requireAuth, (req, res) => {
  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.sub);
  if (!row) return res.status(404).json({ error: 'User not found' });
  res.json(toPublicUser(row));
});

const GENERIC_FORGOT_MESSAGE = '요청이 접수되었습니다. 이메일이 등록되어 있다면 관리자 승인 후 임시 비밀번호가 발급됩니다.';

authRouter.post('/forgot-password', (req, res) => {
  const { email } = req.body || {};
  if (!email) return res.status(400).json({ error: 'email is required' });

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (user) {
    const existingPending = db.prepare(
      "SELECT id FROM password_reset_requests WHERE user_id = ? AND status = 'pending'"
    ).get(user.id);
    if (!existingPending) {
      db.prepare(`
        INSERT INTO password_reset_requests (id, user_id, email, status, created_at)
        VALUES (?, ?, ?, 'pending', ?)
      `).run(`prr-${Date.now()}`, user.id, email, new Date().toISOString());
    }
  }

  res.json({ message: GENERIC_FORGOT_MESSAGE });
});

authRouter.patch('/me/password', requireAuth, (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: 'currentPassword, newPassword are required' });
  }
  if (newPassword.length < 8) {
    return res.status(400).json({ error: '새 비밀번호는 8자 이상이어야 합니다.' });
  }

  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.sub);
  if (!row || !verifyPassword(currentPassword, row.password_hash)) {
    return res.status(401).json({ error: '현재 비밀번호가 올바르지 않습니다.' });
  }

  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hashPassword(newPassword), row.id);
  logAudit(req, 'CHANGE_PASSWORD', 'user', row.id, '본인 비밀번호 변경');
  res.json({ message: '비밀번호가 변경되었습니다.' });
});
