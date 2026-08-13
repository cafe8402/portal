import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { logAudit } from '../audit.js';

export const dpiaRouter = Router();
dpiaRouter.use(requireAuth);

function toProject(row) {
  return {
    id: row.id,
    title: row.title,
    targetCount: row.target_count,
    dataItems: row.data_items,
    status: row.status,
    progress: row.progress,
    note: row.note ?? undefined,
    date: row.date ?? undefined
  };
}

dpiaRouter.get('/', (_req, res) => {
  const rows = db.prepare('SELECT * FROM dpia_projects ORDER BY created_at DESC').all();
  res.json(rows.map(toProject));
});

dpiaRouter.post('/', (req, res) => {
  const b = req.body || {};
  const required = ['title', 'targetCount', 'dataItems'];
  for (const f of required) {
    if (b[f] === undefined || b[f] === null || b[f] === '') return res.status(400).json({ error: `${f} is required` });
  }

  const id = `DPIA-${new Date().getFullYear()}-${String(Date.now()).slice(-3)}`;
  db.prepare(`
    INSERT INTO dpia_projects (id, title, target_count, data_items, status, progress, note, date, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, b.title, Number(b.targetCount), b.dataItems, '평가 진행 중', 0, b.note ?? null, null, new Date().toISOString());

  logAudit(req, 'CREATE_DPIA_PROJECT', 'dpia_project', id, `DPIA 프로젝트 생성: ${b.title}`);
  res.status(201).json(toProject(db.prepare('SELECT * FROM dpia_projects WHERE id = ?').get(id)));
});

dpiaRouter.patch('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM dpia_projects WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });

  const b = req.body || {};
  const next = {
    title: b.title ?? row.title,
    target_count: b.targetCount !== undefined ? Number(b.targetCount) : row.target_count,
    data_items: b.dataItems ?? row.data_items,
    status: b.status ?? row.status,
    progress: b.progress !== undefined ? Number(b.progress) : row.progress,
    note: b.note !== undefined ? b.note : row.note,
    date: b.progress === 100 ? new Date().toISOString().slice(0, 10) : (b.date !== undefined ? b.date : row.date)
  };
  db.prepare('UPDATE dpia_projects SET title = ?, target_count = ?, data_items = ?, status = ?, progress = ?, note = ?, date = ? WHERE id = ?').run(
    next.title, next.target_count, next.data_items, next.status, next.progress, next.note, next.date, row.id
  );
  logAudit(req, 'UPDATE_DPIA_PROJECT', 'dpia_project', row.id, `DPIA 프로젝트 수정: ${next.title}`);

  res.json(toProject(db.prepare('SELECT * FROM dpia_projects WHERE id = ?').get(row.id)));
});

dpiaRouter.delete('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM dpia_projects WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });

  db.prepare('DELETE FROM dpia_projects WHERE id = ?').run(row.id);
  logAudit(req, 'DELETE_DPIA_PROJECT', 'dpia_project', row.id, `DPIA 프로젝트 삭제: ${row.title}`);
  res.status(204).send();
});
