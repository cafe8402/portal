import { Router } from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { db } from '../db.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { upload, uploadsDir, memoryUpload } from '../uploadMiddleware.js';
import { parseXlsxToObjects, buildXlsxTemplate } from '../excel.js';
import { logAudit } from '../audit.js';

export const complianceRouter = Router();
complianceRouter.use(requireAuth);

function toControl(row, evidenceRows) {
  return {
    id: row.id,
    domainId: row.domain_id,
    domainName: row.domain_name,
    subCategory: row.sub_category,
    requirement: row.requirement,
    description: row.description,
    status: row.status,
    note: row.note ?? undefined,
    lastUpdated: row.last_updated,
    evidenceFiles: evidenceRows.map((e) => ({
      id: e.id,
      name: e.name,
      type: e.type,
      url: e.url ?? undefined,
      downloadable: !!e.file_path
    }))
  };
}

function loadAll() {
  const controls = db.prepare('SELECT * FROM compliance_controls ORDER BY id ASC').all();
  const evidenceStmt = db.prepare('SELECT * FROM compliance_evidence WHERE control_id = ?');
  return controls.map((c) => toControl(c, evidenceStmt.all(c.id)));
}

const DOMAIN_NAMES = { 1: '관리체계', 2: '보호대책', 3: '개인정보' };

complianceRouter.get('/controls', (_req, res) => {
  res.json(loadAll());
});

complianceRouter.get('/summary', (_req, res) => {
  const all = loadAll();
  const byStatus = { 준수: 0, 미준수: 0, 해당없음: 0 };
  for (const c of all) byStatus[c.status] = (byStatus[c.status] || 0) + 1;
  const applicable = all.filter((c) => c.status !== '해당없음').length;
  const compliant = all.filter((c) => c.status === '준수').length;
  const score = applicable === 0 ? 100 : Math.round((compliant / applicable) * 100);
  res.json({ total: all.length, byStatus, score });
});

complianceRouter.post('/controls', (req, res) => {
  const b = req.body || {};
  const required = ['domainId', 'subCategory', 'requirement', 'description'];
  for (const f of required) {
    if (!b[f]) return res.status(400).json({ error: `${f} is required` });
  }
  if (!['1', '2', '3'].includes(String(b.domainId))) {
    return res.status(400).json({ error: 'domainId must be 1, 2, or 3' });
  }

  const domainId = String(b.domainId);
  const count = db.prepare('SELECT COUNT(*) AS n FROM compliance_controls WHERE domain_id = ?').get(domainId).n;
  const id = `${domainId}.${Math.floor(count / 10) + 1}.${(count % 10) + 1}`;
  const now = new Date().toISOString().slice(0, 10);

  db.prepare(`
    INSERT INTO compliance_controls (id, domain_id, domain_name, sub_category, requirement, description, status, note, last_updated)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, domainId, DOMAIN_NAMES[domainId], b.subCategory, b.requirement, b.description, '미준수', b.note ?? null, now);

  logAudit(req, 'CREATE_COMPLIANCE_CONTROL', 'compliance_control', id, `신규 평가 항목 등록: ${b.requirement}`);

  const created = db.prepare('SELECT * FROM compliance_controls WHERE id = ?').get(id);
  res.status(201).json(toControl(created, []));
});

const BULK_COLUMNS = ['domainId', 'subCategory', 'requirement', 'description', 'note'];
const DOMAIN_IDS = ['1', '2', '3'];

complianceRouter.get('/controls/bulk/template', async (_req, res) => {
  const buffer = await buildXlsxTemplate(BULK_COLUMNS, [
    { domainId: '1', subCategory: '접근 통제', requirement: '사용자 계정 관리', description: '시스템 접근 권한은 최소한으로 부여해야 한다.', note: '' }
  ]);
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename="compliance_bulk_template.xlsx"');
  res.send(Buffer.from(buffer));
});

complianceRouter.post('/controls/bulk', memoryUpload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'file is required' });

  const rows = await parseXlsxToObjects(req.file.buffer);
  const now = new Date().toISOString().slice(0, 10);
  const insert = db.prepare(`
    INSERT INTO compliance_controls (id, domain_id, domain_name, sub_category, requirement, description, status, note, last_updated)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  let created = 0;
  const failed = [];
  rows.forEach(({ rowNumber, data }, idx) => {
    const domainId = String(data.domainId ?? '').trim();
    const subCategory = String(data.subCategory ?? '').trim();
    const requirement = String(data.requirement ?? '').trim();
    const description = String(data.description ?? '').trim();

    if (!DOMAIN_IDS.includes(domainId)) {
      failed.push({ row: rowNumber, reason: 'domainId는 1, 2, 3 중 하나여야 합니다.' });
      return;
    }
    if (!subCategory || !requirement || !description) {
      failed.push({ row: rowNumber, reason: '필수 항목 누락 (subCategory, requirement, description)' });
      return;
    }

    const count = db.prepare('SELECT COUNT(*) AS n FROM compliance_controls WHERE domain_id = ?').get(domainId).n + idx;
    const id = `${domainId}.${Math.floor(count / 10) + 1}.${(count % 10) + 1}`;
    insert.run(id, domainId, DOMAIN_NAMES[domainId], subCategory, requirement, description, '미준수', data.note ? String(data.note) : null, now);
    created += 1;
  });

  logAudit(req, 'BULK_IMPORT_COMPLIANCE', 'compliance_control', null, `엑셀 일괄 등록: 성공 ${created}건 / 실패 ${failed.length}건`);
  res.json({ created, failed });
});

complianceRouter.patch('/controls/:id/status', (req, res) => {
  const row = db.prepare('SELECT * FROM compliance_controls WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });

  const { status } = req.body || {};
  if (!status) return res.status(400).json({ error: 'status is required' });

  db.prepare('UPDATE compliance_controls SET status = ?, last_updated = ? WHERE id = ?').run(
    status, new Date().toISOString().slice(0, 10), row.id
  );
  logAudit(req, 'UPDATE_COMPLIANCE_STATUS', 'compliance_control', row.id, `상태 변경: ${status}`);

  const updated = db.prepare('SELECT * FROM compliance_controls WHERE id = ?').get(row.id);
  const evidence = db.prepare('SELECT * FROM compliance_evidence WHERE control_id = ?').all(row.id);
  res.json(toControl(updated, evidence));
});

complianceRouter.patch('/controls/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM compliance_controls WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });

  const b = req.body || {};
  const next = {
    sub_category: b.subCategory ?? row.sub_category,
    requirement: b.requirement ?? row.requirement,
    description: b.description ?? row.description,
    note: b.note !== undefined ? b.note : row.note
  };
  db.prepare('UPDATE compliance_controls SET sub_category = ?, requirement = ?, description = ?, note = ?, last_updated = ? WHERE id = ?').run(
    next.sub_category, next.requirement, next.description, next.note, new Date().toISOString().slice(0, 10), row.id
  );
  logAudit(req, 'UPDATE_COMPLIANCE_CONTROL', 'compliance_control', row.id, `평가 항목 수정: ${next.requirement}`);

  const updated = db.prepare('SELECT * FROM compliance_controls WHERE id = ?').get(row.id);
  const evidence = db.prepare('SELECT * FROM compliance_evidence WHERE control_id = ?').all(row.id);
  res.json(toControl(updated, evidence));
});

complianceRouter.delete('/controls/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM compliance_controls WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });

  db.prepare('DELETE FROM compliance_controls WHERE id = ?').run(row.id);
  logAudit(req, 'DELETE_COMPLIANCE_CONTROL', 'compliance_control', row.id, `평가 항목 삭제: ${row.requirement}`);
  res.status(204).send();
});

complianceRouter.delete('/evidence/:evidenceId', (req, res) => {
  const row = db.prepare('SELECT * FROM compliance_evidence WHERE id = ?').get(req.params.evidenceId);
  if (!row) return res.status(404).json({ error: 'Not found' });

  if (row.file_path) {
    fs.rm(path.join(uploadsDir, row.file_path), { force: true }, () => {});
  }
  db.prepare('DELETE FROM compliance_evidence WHERE id = ?').run(row.id);
  logAudit(req, 'DELETE_COMPLIANCE_EVIDENCE', 'compliance_control', row.control_id, `증적 삭제: ${row.name}`);
  res.status(204).send();
});

complianceRouter.post('/controls/:id/evidence', (req, res) => {
  const row = db.prepare('SELECT * FROM compliance_controls WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });

  const { name, type, url } = req.body || {};
  if (!name) return res.status(400).json({ error: 'name is required' });

  db.prepare('INSERT INTO compliance_evidence (control_id, name, type, url) VALUES (?, ?, ?, ?)').run(
    row.id, name, type || 'link', url ?? null
  );
  db.prepare('UPDATE compliance_controls SET last_updated = ? WHERE id = ?').run(
    new Date().toISOString().slice(0, 10), row.id
  );
  logAudit(req, 'ADD_COMPLIANCE_EVIDENCE', 'compliance_control', row.id, `증적 링크 추가: ${name}`);

  const updated = db.prepare('SELECT * FROM compliance_controls WHERE id = ?').get(row.id);
  const evidence = db.prepare('SELECT * FROM compliance_evidence WHERE control_id = ?').all(row.id);
  res.status(201).json(toControl(updated, evidence));
});

complianceRouter.post('/controls/:id/evidence/upload', upload.single('file'), (req, res) => {
  const row = db.prepare('SELECT * FROM compliance_controls WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });
  if (!req.file) return res.status(400).json({ error: 'file is required' });

  const ext = path.extname(req.file.originalname).toLowerCase().replace('.', '');
  const evidenceType = ['pdf'].includes(ext) ? 'pdf' : ['png', 'jpg', 'jpeg', 'gif'].includes(ext) ? 'image' : 'doc';

  db.prepare(`
    INSERT INTO compliance_evidence (control_id, name, type, file_path, original_name, mime_type, size)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(row.id, req.file.originalname, evidenceType, req.file.filename, req.file.originalname, req.file.mimetype, req.file.size);
  db.prepare('UPDATE compliance_controls SET last_updated = ? WHERE id = ?').run(
    new Date().toISOString().slice(0, 10), row.id
  );
  logAudit(req, 'UPLOAD_COMPLIANCE_EVIDENCE', 'compliance_control', row.id, `증적 파일 업로드: ${req.file.originalname}`);

  const updated = db.prepare('SELECT * FROM compliance_controls WHERE id = ?').get(row.id);
  const evidence = db.prepare('SELECT * FROM compliance_evidence WHERE control_id = ?').all(row.id);
  res.status(201).json(toControl(updated, evidence));
});

complianceRouter.get('/evidence/:evidenceId/download', (req, res) => {
  const row = db.prepare('SELECT * FROM compliance_evidence WHERE id = ?').get(req.params.evidenceId);
  if (!row || !row.file_path) return res.status(404).json({ error: 'File not found' });

  res.download(path.join(uploadsDir, row.file_path), row.original_name);
});
