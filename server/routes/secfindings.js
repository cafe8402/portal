import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { logAudit } from '../audit.js';

export const secFindingsRouter = Router();
secFindingsRouter.use(requireAuth);

function toFinding(row) {
  return {
    id: row.id,
    auditType: row.audit_type,
    domain: row.domain,
    title: row.title,
    risk: row.risk,
    assignee: row.assignee,
    dueDate: row.due_date,
    status: row.status
  };
}

secFindingsRouter.get('/', (_req, res) => {
  const rows = db.prepare('SELECT * FROM sec_findings ORDER BY created_at DESC').all();
  res.json(rows.map(toFinding));
});

secFindingsRouter.post('/', (req, res) => {
  const b = req.body || {};
  const required = ['auditType', 'domain', 'title', 'risk', 'assignee', 'dueDate'];
  for (const f of required) {
    if (!b[f]) return res.status(400).json({ error: `${f} is required` });
  }

  const id = `FIND-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`;
  db.prepare(`
    INSERT INTO sec_findings (id, audit_type, domain, title, risk, assignee, due_date, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, b.auditType, b.domain, b.title, b.risk, b.assignee, b.dueDate, 'IN_PROGRESS', new Date().toISOString());

  logAudit(req, 'CREATE_SEC_FINDING', 'sec_finding', id, `결함사항 등록: ${b.title}`);
  res.status(201).json(toFinding(db.prepare('SELECT * FROM sec_findings WHERE id = ?').get(id)));
});

secFindingsRouter.patch('/:id/status', (req, res) => {
  const row = db.prepare('SELECT * FROM sec_findings WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });

  const { status } = req.body || {};
  if (!status) return res.status(400).json({ error: 'status is required' });

  db.prepare('UPDATE sec_findings SET status = ? WHERE id = ?').run(status, row.id);
  logAudit(req, 'UPDATE_SEC_FINDING_STATUS', 'sec_finding', row.id, `상태 변경: ${status}`);
  res.json(toFinding(db.prepare('SELECT * FROM sec_findings WHERE id = ?').get(row.id)));
});

secFindingsRouter.patch('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM sec_findings WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });

  const b = req.body || {};
  const next = {
    audit_type: b.auditType ?? row.audit_type,
    domain: b.domain ?? row.domain,
    title: b.title ?? row.title,
    risk: b.risk ?? row.risk,
    assignee: b.assignee ?? row.assignee,
    due_date: b.dueDate ?? row.due_date
  };
  db.prepare('UPDATE sec_findings SET audit_type = ?, domain = ?, title = ?, risk = ?, assignee = ?, due_date = ? WHERE id = ?').run(
    next.audit_type, next.domain, next.title, next.risk, next.assignee, next.due_date, row.id
  );
  logAudit(req, 'UPDATE_SEC_FINDING', 'sec_finding', row.id, `결함사항 수정: ${next.title}`);

  res.json(toFinding(db.prepare('SELECT * FROM sec_findings WHERE id = ?').get(row.id)));
});

secFindingsRouter.delete('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM sec_findings WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });

  db.prepare('DELETE FROM sec_findings WHERE id = ?').run(row.id);
  logAudit(req, 'DELETE_SEC_FINDING', 'sec_finding', row.id, `결함사항 삭제: ${row.title}`);
  res.status(204).send();
});
