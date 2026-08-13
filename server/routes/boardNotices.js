import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { logAudit } from '../audit.js';

export const boardNoticesRouter = Router();
boardNoticesRouter.use(requireAuth);

function toNotice(row) {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    author: row.author,
    date: row.date,
    views: row.views,
    isImportant: !!row.is_important,
    content: row.content
  };
}

boardNoticesRouter.get('/', (_req, res) => {
  const rows = db.prepare('SELECT * FROM board_notices ORDER BY date DESC, created_at DESC').all();
  res.json(rows.map(toNotice));
});

boardNoticesRouter.post('/', (req, res) => {
  const b = req.body || {};
  if (!b.title || !b.category || !b.content) {
    return res.status(400).json({ error: 'title, category, content are required' });
  }

  const id = `bn-${Date.now()}`;
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO board_notices (id, title, category, author, date, views, is_important, content, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, b.title, b.category, req.user.name, now.slice(0, 10), 1, b.isImportant ? 1 : 0, b.content, now);

  logAudit(req, 'CREATE_BOARD_NOTICE', 'board_notice', id, `공지사항 등록: ${b.title}`);
  res.status(201).json(toNotice(db.prepare('SELECT * FROM board_notices WHERE id = ?').get(id)));
});

boardNoticesRouter.patch('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM board_notices WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });

  const b = req.body || {};
  const next = {
    title: b.title ?? row.title,
    category: b.category ?? row.category,
    content: b.content ?? row.content,
    is_important: b.isImportant !== undefined ? (b.isImportant ? 1 : 0) : row.is_important
  };
  db.prepare('UPDATE board_notices SET title = ?, category = ?, content = ?, is_important = ? WHERE id = ?').run(
    next.title, next.category, next.content, next.is_important, row.id
  );
  logAudit(req, 'UPDATE_BOARD_NOTICE', 'board_notice', row.id, `공지사항 수정: ${next.title}`);

  res.json(toNotice(db.prepare('SELECT * FROM board_notices WHERE id = ?').get(row.id)));
});

boardNoticesRouter.delete('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM board_notices WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });

  db.prepare('DELETE FROM board_notices WHERE id = ?').run(row.id);
  logAudit(req, 'DELETE_BOARD_NOTICE', 'board_notice', row.id, `공지사항 삭제: ${row.title}`);
  res.status(204).send();
});
