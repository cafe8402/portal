import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth } from '../middleware/requireAuth.js';

export const noticesRouter = Router();
noticesRouter.use(requireAuth);

function toNotice(row) {
  return {
    id: row.id,
    title: row.title,
    summary: row.summary,
    fullContent: row.full_content ?? undefined,
    severityTag: row.severity_tag,
    timeAgo: row.time_ago,
    date: row.date,
    source: row.source,
    cveRef: row.cve_ref ?? undefined
  };
}

noticesRouter.get('/', (_req, res) => {
  const rows = db.prepare('SELECT * FROM notices ORDER BY date DESC').all();
  res.json(rows.map(toNotice));
});
