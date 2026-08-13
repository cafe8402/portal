import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { logAudit } from '../audit.js';

export const opStatusRouter = Router();
opStatusRouter.use(requireAuth);

function toItem(row) {
  return {
    id: row.id,
    year: row.year,
    type: row.type,
    title: row.title,
    targetMonth: row.target_month,
    months: JSON.parse(row.months)
  };
}

opStatusRouter.get('/', (req, res) => {
  const { year = '2026', type = 'ISMS' } = req.query;
  const rows = db.prepare('SELECT * FROM op_status_items WHERE year = ? AND type = ? ORDER BY created_at ASC').all(year, type);
  res.json(rows.map(toItem));
});

opStatusRouter.post('/', (req, res) => {
  const b = req.body || {};
  if (!b.title || !b.targetMonth) return res.status(400).json({ error: 'title, targetMonth are required' });

  const year = b.year || '2026';
  const type = b.type || 'ISMS';
  const id = `OPS-${year}-${Date.now()}`;
  const months = Array.isArray(b.months) && b.months.length === 12 ? b.months : Array(12).fill(false);

  db.prepare(`
    INSERT INTO op_status_items (id, year, type, title, target_month, months, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(id, year, type, b.title, b.targetMonth, JSON.stringify(months), new Date().toISOString());

  logAudit(req, 'CREATE_OP_STATUS_ITEM', 'op_status_item', id, `운영 점검 항목 등록: ${b.title}`);
  res.status(201).json(toItem(db.prepare('SELECT * FROM op_status_items WHERE id = ?').get(id)));
});

opStatusRouter.patch('/:id/month', (req, res) => {
  const row = db.prepare('SELECT * FROM op_status_items WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });

  const { monthIndex } = req.body || {};
  if (typeof monthIndex !== 'number' || monthIndex < 0 || monthIndex > 11) {
    return res.status(400).json({ error: 'monthIndex must be 0-11' });
  }

  const months = JSON.parse(row.months);
  months[monthIndex] = !months[monthIndex];
  db.prepare('UPDATE op_status_items SET months = ? WHERE id = ?').run(JSON.stringify(months), row.id);

  res.json(toItem(db.prepare('SELECT * FROM op_status_items WHERE id = ?').get(row.id)));
});

opStatusRouter.patch('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM op_status_items WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });

  const b = req.body || {};
  const next = {
    title: b.title ?? row.title,
    target_month: b.targetMonth ?? row.target_month
  };
  db.prepare('UPDATE op_status_items SET title = ?, target_month = ? WHERE id = ?').run(next.title, next.target_month, row.id);
  logAudit(req, 'UPDATE_OP_STATUS_ITEM', 'op_status_item', row.id, `운영 점검 항목 수정: ${next.title}`);

  res.json(toItem(db.prepare('SELECT * FROM op_status_items WHERE id = ?').get(row.id)));
});

opStatusRouter.delete('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM op_status_items WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });

  db.prepare('DELETE FROM op_status_items WHERE id = ?').run(row.id);
  logAudit(req, 'DELETE_OP_STATUS_ITEM', 'op_status_item', row.id, `운영 점검 항목 삭제: ${row.title}`);
  res.status(204).send();
});
