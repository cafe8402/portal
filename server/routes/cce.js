import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { logAudit } from '../audit.js';
import { memoryUpload } from '../uploadMiddleware.js';
import { parseXlsxToObjects, buildXlsxTemplate } from '../excel.js';

export const cceRouter = Router();
cceRouter.use(requireAuth);

const BULK_COLUMNS = ['category', 'title', 'description', 'severity', 'asset', 'assignee'];
const VALID_SEVERITIES = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'];

cceRouter.get('/bulk/template', async (_req, res) => {
  const buffer = await buildXlsxTemplate(BULK_COLUMNS, [
    { category: 'Server', title: '불필요한 서비스 비활성화', description: '텔넷/FTP 등 평문 인증 서비스가 비활성화되어야 한다.', severity: 'HIGH', asset: 'prod-db-cluster-01', assignee: '홍길동' }
  ]);
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename="cce_bulk_template.xlsx"');
  res.send(Buffer.from(buffer));
});

cceRouter.post('/bulk', memoryUpload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'file is required' });

  const rows = await parseXlsxToObjects(req.file.buffer);
  const now = new Date().toISOString();
  const insertItem = db.prepare(`
    INSERT INTO cce_items (id, category, title, description, status, severity, asset, assignee, checked_date, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertTimeline = db.prepare(`
    INSERT INTO cce_timeline (id, item_id, type, author, text, timestamp, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  let created = 0;
  const failed = [];
  rows.forEach(({ rowNumber, data }, idx) => {
    const category = String(data.category ?? '').trim();
    const title = String(data.title ?? '').trim();
    const description = String(data.description ?? '').trim();
    const severity = String(data.severity ?? '').trim().toUpperCase();
    const asset = String(data.asset ?? '').trim();
    const assignee = String(data.assignee ?? '').trim();

    if (!category || !title || !description || !asset || !assignee) {
      failed.push({ row: rowNumber, reason: '필수 항목 누락 (category, title, description, asset, assignee)' });
      return;
    }
    if (!VALID_SEVERITIES.includes(severity)) {
      failed.push({ row: rowNumber, reason: `severity는 ${VALID_SEVERITIES.join('/')} 중 하나여야 합니다.` });
      return;
    }

    const id = `CCE-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}${idx}`;
    insertItem.run(id, category, title, description, '미점검', severity, asset, assignee, null, now);
    insertTimeline.run(`cce-tl-${Date.now()}${idx}`, id, 'system', req.user.name, '엑셀 일괄 등록으로 생성되었습니다.', '방금 전', now);
    created += 1;
  });

  logAudit(req, 'BULK_IMPORT_CCE', 'cce_item', null, `엑셀 일괄 등록: 성공 ${created}건 / 실패 ${failed.length}건`);
  res.json({ created, failed });
});

function toItem(row, timelineRows) {
  return {
    id: row.id,
    category: row.category,
    title: row.title,
    description: row.description,
    status: row.status,
    severity: row.severity,
    asset: row.asset,
    assignee: row.assignee,
    checkedDate: row.checked_date ?? undefined,
    timeline: (timelineRows ?? []).map((t) => ({
      id: t.id,
      type: t.type,
      author: t.author,
      text: t.text,
      timestamp: t.timestamp
    }))
  };
}

function loadAll() {
  const items = db.prepare('SELECT * FROM cce_items ORDER BY created_at DESC').all();
  const timelineStmt = db.prepare('SELECT * FROM cce_timeline WHERE item_id = ? ORDER BY created_at ASC');
  return items.map((i) => toItem(i, timelineStmt.all(i.id)));
}

cceRouter.get('/', (_req, res) => {
  res.json(loadAll());
});

cceRouter.get('/stats', (_req, res) => {
  const all = loadAll();
  const byStatus = { 양호: 0, 취약: 0, 미점검: 0 };
  const byCategory = {};
  for (const i of all) {
    byStatus[i.status] = (byStatus[i.status] || 0) + 1;
    byCategory[i.category] = (byCategory[i.category] || 0) + 1;
  }
  res.json({ total: all.length, byStatus, byCategory });
});

cceRouter.get('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM cce_items WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });
  const timeline = db.prepare('SELECT * FROM cce_timeline WHERE item_id = ? ORDER BY created_at ASC').all(row.id);
  res.json(toItem(row, timeline));
});

cceRouter.post('/', (req, res) => {
  const b = req.body || {};
  const required = ['category', 'title', 'description', 'severity', 'asset', 'assignee'];
  for (const f of required) {
    if (!b[f]) return res.status(400).json({ error: `${f} is required` });
  }

  const id = `CCE-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`;
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO cce_items (id, category, title, description, status, severity, asset, assignee, checked_date, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, b.category, b.title, b.description, '미점검', b.severity, b.asset, b.assignee, null, now);

  db.prepare(`
    INSERT INTO cce_timeline (id, item_id, type, author, text, timestamp, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(`cce-tl-${Date.now()}`, id, 'system', req.user.name, `신규 점검 항목 (${b.category})이 등록되었습니다.`, '방금 전', now);

  logAudit(req, 'CREATE_CCE_ITEM', 'cce_item', id, `점검 항목 등록: ${b.title}`);

  const row = db.prepare('SELECT * FROM cce_items WHERE id = ?').get(id);
  const timeline = db.prepare('SELECT * FROM cce_timeline WHERE item_id = ? ORDER BY created_at ASC').all(id);
  res.status(201).json(toItem(row, timeline));
});

cceRouter.patch('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM cce_items WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });

  const b = req.body || {};
  const next = {
    category: b.category ?? row.category,
    title: b.title ?? row.title,
    description: b.description ?? row.description,
    severity: b.severity ?? row.severity,
    asset: b.asset ?? row.asset,
    status: b.status ?? row.status,
    assignee: b.assignee ?? row.assignee,
    checked_date: b.status ? new Date().toISOString().slice(0, 10) : row.checked_date
  };
  db.prepare(`
    UPDATE cce_items SET category = ?, title = ?, description = ?, severity = ?, asset = ?, status = ?, assignee = ?, checked_date = ?
    WHERE id = ?
  `).run(
    next.category, next.title, next.description, next.severity, next.asset, next.status, next.assignee, next.checked_date, row.id
  );
  if (!b.status) {
    logAudit(req, 'UPDATE_CCE_ITEM', 'cce_item', row.id, `점검 항목 수정: ${next.title}`);
  }

  if (b.status && b.status !== row.status) {
    db.prepare(`
      INSERT INTO cce_timeline (id, item_id, type, author, text, timestamp, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(`cce-tl-${Date.now()}`, row.id, 'status_change', req.user.name, `상태가 '${b.status}'(으)로 변경되었습니다.`, '방금 전', new Date().toISOString());
    logAudit(req, 'UPDATE_CCE_STATUS', 'cce_item', row.id, `상태 변경: ${b.status}`);
  }

  const updated = db.prepare('SELECT * FROM cce_items WHERE id = ?').get(row.id);
  const timeline = db.prepare('SELECT * FROM cce_timeline WHERE item_id = ? ORDER BY created_at ASC').all(row.id);
  res.json(toItem(updated, timeline));
});

cceRouter.delete('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM cce_items WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });

  db.prepare('DELETE FROM cce_items WHERE id = ?').run(row.id);
  logAudit(req, 'DELETE_CCE_ITEM', 'cce_item', row.id, `점검 항목 삭제: ${row.title}`);
  res.status(204).send();
});

cceRouter.post('/:id/comments', (req, res) => {
  const row = db.prepare('SELECT * FROM cce_items WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });

  const { text } = req.body || {};
  if (!text) return res.status(400).json({ error: 'text is required' });

  db.prepare(`
    INSERT INTO cce_timeline (id, item_id, type, author, text, timestamp, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(`cce-tl-${Date.now()}`, row.id, 'comment', req.user.name, text, '방금 전', new Date().toISOString());

  const timeline = db.prepare('SELECT * FROM cce_timeline WHERE item_id = ? ORDER BY created_at ASC').all(row.id);
  res.status(201).json(toItem(row, timeline));
});
