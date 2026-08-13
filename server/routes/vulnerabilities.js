import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { logAudit } from '../audit.js';

export const vulnerabilitiesRouter = Router();
vulnerabilitiesRouter.use(requireAuth);

function toVulnerability(row, timelineRows) {
  return {
    id: row.id,
    cveId: row.cve_id,
    cvssScore: row.cvss_score,
    severity: row.severity,
    asset: row.asset,
    assetId: row.asset_id ?? undefined,
    status: row.status,
    assignee: row.assignee,
    dueDate: row.due_date,
    isOverdue: !!row.is_overdue,
    nvdSynced: !!row.nvd_synced,
    description: row.description,
    timeline: timelineRows.map((t) => ({
      id: t.id,
      type: t.type,
      author: t.author,
      text: t.text,
      timestamp: t.timestamp
    }))
  };
}

function loadAll() {
  const vulns = db.prepare('SELECT * FROM vulnerabilities ORDER BY created_at DESC').all();
  const timelineStmt = db.prepare('SELECT * FROM vulnerability_timeline WHERE vuln_id = ? ORDER BY created_at ASC');
  return vulns.map((v) => toVulnerability(v, timelineStmt.all(v.id)));
}

vulnerabilitiesRouter.get('/', (_req, res) => {
  res.json(loadAll());
});

vulnerabilitiesRouter.get('/stats', (_req, res) => {
  const all = loadAll();
  const bySeverity = { CRITICAL: 0, HIGH: 0, MEDIUM: 0, LOW: 0 };
  const byStatus = { Open: 0, 'In-Progress': 0, Resolved: 0, Closed: 0 };
  let overdue = 0;
  for (const v of all) {
    bySeverity[v.severity] = (bySeverity[v.severity] || 0) + 1;
    byStatus[v.status] = (byStatus[v.status] || 0) + 1;
    if (v.isOverdue) overdue += 1;
  }
  res.json({ total: all.length, bySeverity, byStatus, overdue });
});

vulnerabilitiesRouter.get('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM vulnerabilities WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });
  const timeline = db.prepare('SELECT * FROM vulnerability_timeline WHERE vuln_id = ? ORDER BY created_at ASC').all(row.id);
  res.json(toVulnerability(row, timeline));
});

vulnerabilitiesRouter.post('/', (req, res) => {
  const b = req.body || {};
  const required = ['cveId', 'cvssScore', 'severity', 'asset', 'status', 'assignee', 'dueDate', 'description'];
  for (const field of required) {
    if (b[field] === undefined || b[field] === null || b[field] === '') {
      return res.status(400).json({ error: `${field} is required` });
    }
  }

  const id = `vuln-${Date.now()}`;
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO vulnerabilities (id, cve_id, cvss_score, severity, asset, asset_id, status, assignee, due_date, is_overdue, nvd_synced, description, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id, b.cveId, b.cvssScore, b.severity, b.asset, b.assetId ?? null, b.status, b.assignee, b.dueDate,
    b.isOverdue ? 1 : 0, b.nvdSynced ? 1 : 0, b.description, now
  );

  db.prepare(`
    INSERT INTO vulnerability_timeline (id, vuln_id, type, author, text, timestamp, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(`tl-${Date.now()}`, id, 'system', req.user.name, `신규 취약점 (${b.cveId})이 포털에 등록되었습니다.`, '방금 전', now);

  logAudit(req, 'CREATE_VULNERABILITY', 'vulnerability', id, `신규 취약점 등록: ${b.cveId}`);

  const row = db.prepare('SELECT * FROM vulnerabilities WHERE id = ?').get(id);
  const timeline = db.prepare('SELECT * FROM vulnerability_timeline WHERE vuln_id = ? ORDER BY created_at ASC').all(id);
  res.status(201).json(toVulnerability(row, timeline));
});

vulnerabilitiesRouter.patch('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM vulnerabilities WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });

  const b = req.body || {};
  const next = {
    cve_id: b.cveId ?? row.cve_id,
    cvss_score: b.cvssScore !== undefined ? Number(b.cvssScore) : row.cvss_score,
    severity: b.severity ?? row.severity,
    asset: b.asset ?? row.asset,
    description: b.description ?? row.description,
    status: b.status ?? row.status,
    assignee: b.assignee ?? row.assignee,
    due_date: b.dueDate ?? row.due_date,
    is_overdue: b.isOverdue !== undefined ? (b.isOverdue ? 1 : 0) : row.is_overdue
  };
  db.prepare(`
    UPDATE vulnerabilities SET cve_id = ?, cvss_score = ?, severity = ?, asset = ?, description = ?, status = ?, assignee = ?, due_date = ?, is_overdue = ?
    WHERE id = ?
  `).run(
    next.cve_id, next.cvss_score, next.severity, next.asset, next.description, next.status, next.assignee, next.due_date, next.is_overdue, row.id
  );

  if (b.status && b.status !== row.status) {
    db.prepare(`
      INSERT INTO vulnerability_timeline (id, vuln_id, type, author, text, timestamp, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(`tl-${Date.now()}`, row.id, 'status_change', req.user.name, `상태가 '${b.status}'(으)로 변경되었습니다.`, '방금 전', new Date().toISOString());
    logAudit(req, 'UPDATE_VULNERABILITY_STATUS', 'vulnerability', row.id, `상태 변경: ${b.status}`);
  } else {
    logAudit(req, 'UPDATE_VULNERABILITY', 'vulnerability', row.id, `취약점 정보 수정: ${next.cve_id}`);
  }

  const updated = db.prepare('SELECT * FROM vulnerabilities WHERE id = ?').get(row.id);
  const timeline = db.prepare('SELECT * FROM vulnerability_timeline WHERE vuln_id = ? ORDER BY created_at ASC').all(row.id);
  res.json(toVulnerability(updated, timeline));
});

vulnerabilitiesRouter.delete('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM vulnerabilities WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });

  db.prepare('DELETE FROM vulnerabilities WHERE id = ?').run(row.id);
  logAudit(req, 'DELETE_VULNERABILITY', 'vulnerability', row.id, `취약점 삭제: ${row.cve_id}`);
  res.status(204).send();
});

vulnerabilitiesRouter.post('/:id/comments', (req, res) => {
  const row = db.prepare('SELECT * FROM vulnerabilities WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });

  const { text } = req.body || {};
  if (!text) return res.status(400).json({ error: 'text is required' });

  db.prepare(`
    INSERT INTO vulnerability_timeline (id, vuln_id, type, author, text, timestamp, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(`tl-${Date.now()}`, row.id, 'comment', req.user.name, text, '방금 전', new Date().toISOString());

  const timeline = db.prepare('SELECT * FROM vulnerability_timeline WHERE vuln_id = ? ORDER BY created_at ASC').all(row.id);
  res.status(201).json(toVulnerability(row, timeline));
});
