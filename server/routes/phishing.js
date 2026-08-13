import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { logAudit } from '../audit.js';

export const phishingRouter = Router();
phishingRouter.use(requireAuth);

function toCampaign(row) {
  return {
    id: row.id,
    title: row.title,
    sentDate: row.sent_date,
    targetCount: row.target_count,
    openedCount: row.opened_count,
    clickedCount: row.clicked_count,
    reportedCount: row.reported_count,
    status: row.status
  };
}

phishingRouter.get('/', (_req, res) => {
  const rows = db.prepare('SELECT * FROM phishing_campaigns ORDER BY created_at DESC').all();
  res.json(rows.map(toCampaign));
});

phishingRouter.post('/', (req, res) => {
  const b = req.body || {};
  const required = ['title', 'sentDate', 'targetCount'];
  for (const f of required) {
    if (b[f] === undefined || b[f] === null || b[f] === '') return res.status(400).json({ error: `${f} is required` });
  }

  const id = `PHISH-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`;
  db.prepare(`
    INSERT INTO phishing_campaigns (id, title, sent_date, target_count, opened_count, clicked_count, reported_count, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, b.title, b.sentDate, Number(b.targetCount), 0, 0, 0, '예정', new Date().toISOString());

  logAudit(req, 'CREATE_PHISHING_CAMPAIGN', 'phishing_campaign', id, `모의훈련 캠페인 등록: ${b.title}`);
  res.status(201).json(toCampaign(db.prepare('SELECT * FROM phishing_campaigns WHERE id = ?').get(id)));
});

phishingRouter.patch('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM phishing_campaigns WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });

  const b = req.body || {};
  const next = {
    title: b.title ?? row.title,
    sent_date: b.sentDate ?? row.sent_date,
    target_count: b.targetCount !== undefined ? Number(b.targetCount) : row.target_count
  };
  db.prepare('UPDATE phishing_campaigns SET title = ?, sent_date = ?, target_count = ? WHERE id = ?').run(
    next.title, next.sent_date, next.target_count, row.id
  );
  logAudit(req, 'UPDATE_PHISHING_CAMPAIGN', 'phishing_campaign', row.id, `캠페인 정보 수정: ${next.title}`);

  res.json(toCampaign(db.prepare('SELECT * FROM phishing_campaigns WHERE id = ?').get(row.id)));
});

phishingRouter.patch('/:id/results', (req, res) => {
  const row = db.prepare('SELECT * FROM phishing_campaigns WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });

  const b = req.body || {};
  const next = {
    opened: b.openedCount !== undefined ? Number(b.openedCount) : row.opened_count,
    clicked: b.clickedCount !== undefined ? Number(b.clickedCount) : row.clicked_count,
    reported: b.reportedCount !== undefined ? Number(b.reportedCount) : row.reported_count,
    status: b.status || '완료'
  };
  db.prepare('UPDATE phishing_campaigns SET opened_count = ?, clicked_count = ?, reported_count = ?, status = ? WHERE id = ?').run(
    next.opened, next.clicked, next.reported, next.status, row.id
  );

  logAudit(req, 'UPDATE_PHISHING_RESULTS', 'phishing_campaign', row.id, `결과 입력: 열람 ${next.opened} / 클릭 ${next.clicked} / 신고 ${next.reported}`);
  res.json(toCampaign(db.prepare('SELECT * FROM phishing_campaigns WHERE id = ?').get(row.id)));
});

phishingRouter.delete('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM phishing_campaigns WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });

  db.prepare('DELETE FROM phishing_campaigns WHERE id = ?').run(row.id);
  logAudit(req, 'DELETE_PHISHING_CAMPAIGN', 'phishing_campaign', row.id, `캠페인 삭제: ${row.title}`);
  res.status(204).send();
});
