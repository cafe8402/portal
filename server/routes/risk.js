import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { logAudit } from '../audit.js';

export const riskRouter = Router();
riskRouter.use(requireAuth);

function toRisk(row) {
  return {
    id: row.id,
    title: row.title,
    likelihood: row.likelihood,
    impact: row.impact,
    riskScore: row.risk_score,
    level: row.level,
    asset: row.asset,
    mitigationPlan: row.mitigation_plan,
    status: row.status,
    owner: row.owner
  };
}

function levelFor(score) {
  if (score >= 20) return 'CRITICAL';
  if (score >= 12) return 'HIGH';
  if (score >= 6) return 'MEDIUM';
  return 'LOW';
}

riskRouter.get('/', (_req, res) => {
  const rows = db.prepare('SELECT * FROM risk_register ORDER BY risk_score DESC').all();
  res.json(rows.map(toRisk));
});

riskRouter.post('/', (req, res) => {
  const b = req.body || {};
  const required = ['title', 'likelihood', 'impact', 'asset', 'mitigationPlan', 'owner'];
  for (const f of required) {
    if (b[f] === undefined || b[f] === null || b[f] === '') return res.status(400).json({ error: `${f} is required` });
  }

  const likelihood = Number(b.likelihood);
  const impact = Number(b.impact);
  const riskScore = likelihood * impact;
  const level = levelFor(riskScore);
  const id = `RISK-${String(Date.now()).slice(-5)}`;

  db.prepare(`
    INSERT INTO risk_register (id, title, likelihood, impact, risk_score, level, asset, mitigation_plan, status, owner, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, b.title, likelihood, impact, riskScore, level, b.asset, b.mitigationPlan, 'In Progress', b.owner, new Date().toISOString());

  logAudit(req, 'CREATE_RISK_ITEM', 'risk_item', id, `위험 식별 등록: ${b.title}`);
  res.status(201).json(toRisk(db.prepare('SELECT * FROM risk_register WHERE id = ?').get(id)));
});

riskRouter.patch('/:id/status', (req, res) => {
  const row = db.prepare('SELECT * FROM risk_register WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });

  const { status } = req.body || {};
  if (!status) return res.status(400).json({ error: 'status is required' });

  db.prepare('UPDATE risk_register SET status = ? WHERE id = ?').run(status, row.id);
  logAudit(req, 'UPDATE_RISK_STATUS', 'risk_item', row.id, `상태 변경: ${status}`);
  res.json(toRisk(db.prepare('SELECT * FROM risk_register WHERE id = ?').get(row.id)));
});

riskRouter.patch('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM risk_register WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });

  const b = req.body || {};
  const likelihood = b.likelihood !== undefined ? Number(b.likelihood) : row.likelihood;
  const impact = b.impact !== undefined ? Number(b.impact) : row.impact;
  const riskScore = likelihood * impact;
  const level = levelFor(riskScore);
  const next = {
    title: b.title ?? row.title,
    asset: b.asset ?? row.asset,
    mitigation_plan: b.mitigationPlan ?? row.mitigation_plan,
    owner: b.owner ?? row.owner
  };
  db.prepare(`
    UPDATE risk_register SET title = ?, likelihood = ?, impact = ?, risk_score = ?, level = ?, asset = ?, mitigation_plan = ?, owner = ?
    WHERE id = ?
  `).run(next.title, likelihood, impact, riskScore, level, next.asset, next.mitigation_plan, next.owner, row.id);
  logAudit(req, 'UPDATE_RISK_ITEM', 'risk_item', row.id, `위험 항목 수정: ${next.title}`);

  res.json(toRisk(db.prepare('SELECT * FROM risk_register WHERE id = ?').get(row.id)));
});

riskRouter.delete('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM risk_register WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });

  db.prepare('DELETE FROM risk_register WHERE id = ?').run(row.id);
  logAudit(req, 'DELETE_RISK_ITEM', 'risk_item', row.id, `위험 항목 삭제: ${row.title}`);
  res.status(204).send();
});
