import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { logAudit } from '../audit.js';

export const committeeRouter = Router();
committeeRouter.use(requireAuth);

function toAgenda(row) {
  return {
    id: row.id,
    year: row.year,
    title: row.title,
    category: row.category,
    presenter: row.presenter,
    result: row.result,
    status: row.status
  };
}

committeeRouter.get('/', (req, res) => {
  const year = req.query.year;
  const rows = year
    ? db.prepare('SELECT * FROM committee_agendas WHERE year = ? ORDER BY id ASC').all(year)
    : db.prepare('SELECT * FROM committee_agendas ORDER BY id ASC').all();
  res.json(rows.map(toAgenda));
});

committeeRouter.post('/', (req, res) => {
  const b = req.body || {};
  if (!b.title || !b.category) return res.status(400).json({ error: 'title, category are required' });

  const year = b.year || String(new Date().getFullYear());
  const count = db.prepare('SELECT COUNT(*) AS n FROM committee_agendas WHERE year = ?').get(year).n;
  const id = `AGD-${year}-${String(count + 1).padStart(2, '0')}`;

  db.prepare(`
    INSERT INTO committee_agendas (id, year, title, category, presenter, result, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, year, b.title, b.category, b.presenter || '보안담당자', '원안가결', '의결완료', new Date().toISOString());

  logAudit(req, 'CREATE_COMMITTEE_AGENDA', 'committee_agenda', id, `안건 등록: ${b.title}`);
  res.status(201).json(toAgenda(db.prepare('SELECT * FROM committee_agendas WHERE id = ?').get(id)));
});

committeeRouter.patch('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM committee_agendas WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });

  const b = req.body || {};
  const next = {
    title: b.title ?? row.title,
    category: b.category ?? row.category,
    presenter: b.presenter ?? row.presenter,
    result: b.result ?? row.result,
    status: b.status ?? row.status
  };
  db.prepare('UPDATE committee_agendas SET title = ?, category = ?, presenter = ?, result = ?, status = ? WHERE id = ?').run(
    next.title, next.category, next.presenter, next.result, next.status, row.id
  );
  logAudit(req, 'UPDATE_COMMITTEE_AGENDA', 'committee_agenda', row.id, `안건 수정: ${next.title}`);

  res.json(toAgenda(db.prepare('SELECT * FROM committee_agendas WHERE id = ?').get(row.id)));
});

committeeRouter.delete('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM committee_agendas WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });

  db.prepare('DELETE FROM committee_agendas WHERE id = ?').run(row.id);
  logAudit(req, 'DELETE_COMMITTEE_AGENDA', 'committee_agenda', row.id, `안건 삭제: ${row.title}`);
  res.status(204).send();
});
