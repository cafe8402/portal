import { Router } from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { db } from '../db.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { upload, uploadsDir } from '../uploadMiddleware.js';
import { logAudit } from '../audit.js';

export const secReviewsRouter = Router();
secReviewsRouter.use(requireAuth);

const REVIEW_CATEGORIES = ['일반', '개인정보', '대외'];
const CLOUD_TYPES = ['Cloud', 'On-Premise', 'Hybrid'];
const FINAL_RESULTS = ['APPROVED', 'CONDITIONAL', 'REJECTED'];
const FINAL_RESULT_LABEL = { APPROVED: '승인', CONDITIONAL: '조건부 승인', REJECTED: '반려' };

function toReview(row) {
  return {
    id: row.id,
    projectName: row.project_name,
    reviewType: row.review_type,
    requester: row.requester,
    date: row.date,
    status: row.status,
    decision: row.decision,
    ipAddress: row.ip_address ?? undefined,
    cloudType: row.cloud_type ?? undefined,
    diagram: row.diagram_file_path
      ? { name: row.diagram_original_name, downloadable: true }
      : undefined,
    checklist: JSON.parse(row.checklist || '[]'),
    reviewComment: row.review_comment ?? undefined,
    reviewedBy: row.reviewed_by ?? undefined,
    reviewedAt: row.reviewed_at ?? undefined,
    followupNote: row.followup_note ?? undefined,
    followupFile: row.followup_file_path
      ? { name: row.followup_original_name, downloadable: true }
      : undefined,
    followupBy: row.followup_by ?? undefined,
    followupAt: row.followup_at ?? undefined,
    finalResult: row.final_result ?? undefined,
    completedBy: row.completed_by ?? undefined,
    completedAt: row.completed_at ?? undefined
  };
}

function toTemplateItem(row) {
  return { id: row.id, category: row.category, item: row.item, sortOrder: row.sort_order };
}

// Checklist template CRUD — must stay registered before GET/DELETE '/:id' below,
// otherwise Express would match "checklist-template" itself as an :id param.
secReviewsRouter.get('/checklist-template', (_req, res) => {
  const rows = db.prepare('SELECT * FROM sec_review_checklist_template ORDER BY sort_order ASC, created_at ASC').all();
  res.json(rows.map(toTemplateItem));
});

secReviewsRouter.post('/checklist-template', (req, res) => {
  const { category, item } = req.body || {};
  if (!category || !item) return res.status(400).json({ error: 'category and item are required' });

  const maxOrder = db.prepare('SELECT MAX(sort_order) AS m FROM sec_review_checklist_template').get().m ?? -1;
  const id = `SRCT-${Date.now()}`;
  const now = new Date().toISOString();
  db.prepare('INSERT INTO sec_review_checklist_template (id, category, item, sort_order, created_at) VALUES (?, ?, ?, ?, ?)').run(
    id, category, item, maxOrder + 1, now
  );
  logAudit(req, 'CREATE_SEC_REVIEW_CHECKLIST_ITEM', 'sec_review_checklist_template', id, `체크리스트 항목 추가 (${category}): ${item}`);
  res.status(201).json(toTemplateItem(db.prepare('SELECT * FROM sec_review_checklist_template WHERE id = ?').get(id)));
});

secReviewsRouter.patch('/checklist-template/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM sec_review_checklist_template WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });

  const b = req.body || {};
  const next = { category: b.category ?? row.category, item: b.item ?? row.item };
  db.prepare('UPDATE sec_review_checklist_template SET category = ?, item = ? WHERE id = ?').run(next.category, next.item, row.id);
  logAudit(req, 'UPDATE_SEC_REVIEW_CHECKLIST_ITEM', 'sec_review_checklist_template', row.id, `체크리스트 항목 수정: ${next.item}`);
  res.json(toTemplateItem(db.prepare('SELECT * FROM sec_review_checklist_template WHERE id = ?').get(row.id)));
});

secReviewsRouter.delete('/checklist-template/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM sec_review_checklist_template WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });

  db.prepare('DELETE FROM sec_review_checklist_template WHERE id = ?').run(row.id);
  logAudit(req, 'DELETE_SEC_REVIEW_CHECKLIST_ITEM', 'sec_review_checklist_template', row.id, `체크리스트 항목 삭제: ${row.item}`);
  res.status(204).send();
});

secReviewsRouter.get('/:id/diagram/download', (req, res) => {
  const row = db.prepare('SELECT * FROM sec_reviews WHERE id = ?').get(req.params.id);
  if (!row || !row.diagram_file_path) return res.status(404).json({ error: 'File not found' });
  res.download(path.join(uploadsDir, row.diagram_file_path), row.diagram_original_name);
});

secReviewsRouter.get('/:id/followup/download', (req, res) => {
  const row = db.prepare('SELECT * FROM sec_reviews WHERE id = ?').get(req.params.id);
  if (!row || !row.followup_file_path) return res.status(404).json({ error: 'File not found' });
  res.download(path.join(uploadsDir, row.followup_file_path), row.followup_original_name);
});

secReviewsRouter.get('/', (_req, res) => {
  const rows = db.prepare('SELECT * FROM sec_reviews ORDER BY created_at DESC').all();
  res.json(rows.map(toReview));
});

secReviewsRouter.get('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM sec_reviews WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });
  res.json(toReview(row));
});

// Stage 1: 사용자 신청 — system info + optional diagram file + checklist selections.
secReviewsRouter.post('/', upload.single('diagram'), (req, res) => {
  const b = req.body || {};
  const required = ['systemType', 'systemName', 'requester'];
  for (const f of required) {
    if (!b[f]) return res.status(400).json({ error: `${f} is required` });
  }
  if (!REVIEW_CATEGORIES.includes(b.systemType)) {
    return res.status(400).json({ error: `systemType must be one of ${REVIEW_CATEGORIES.join(', ')}` });
  }
  if (b.cloudType && !CLOUD_TYPES.includes(b.cloudType)) {
    return res.status(400).json({ error: `cloudType must be one of ${CLOUD_TYPES.join(', ')}` });
  }

  let checklist = [];
  try {
    checklist = b.checklist ? JSON.parse(b.checklist) : [];
  } catch {
    return res.status(400).json({ error: 'checklist must be valid JSON' });
  }
  if (!Array.isArray(checklist) || checklist.length === 0) {
    return res.status(400).json({ error: 'checklist must be a non-empty array' });
  }

  const id = `SR-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`;
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO sec_reviews (
      id, project_name, review_type, requester, date, status, decision, ip_address, cloud_type,
      diagram_file_path, diagram_original_name, diagram_mime_type, diagram_size, checklist, created_at
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id, b.systemName, b.systemType, b.requester, now.slice(0, 10), 'REQUESTED', '접수 완료 (검토 대기중)',
    b.ip || null, b.cloudType || null,
    req.file ? req.file.filename : null, req.file ? req.file.originalname : null,
    req.file ? req.file.mimetype : null, req.file ? req.file.size : null,
    JSON.stringify(checklist), now
  );

  logAudit(req, 'CREATE_SEC_REVIEW', 'sec_review', id, `보안성 심의 신청 (${b.systemType}): ${b.systemName}`);
  res.status(201).json(toReview(db.prepare('SELECT * FROM sec_reviews WHERE id = ?').get(id)));
});

secReviewsRouter.patch('/:id/checklist', (req, res) => {
  const row = db.prepare('SELECT * FROM sec_reviews WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });

  const { checklist } = req.body || {};
  if (!Array.isArray(checklist)) return res.status(400).json({ error: 'checklist must be an array' });

  db.prepare('UPDATE sec_reviews SET checklist = ? WHERE id = ?').run(JSON.stringify(checklist), row.id);
  res.json(toReview(db.prepare('SELECT * FROM sec_reviews WHERE id = ?').get(row.id)));
});

// Stage 2: 담당자 검토 후 검토 의견 도출.
secReviewsRouter.patch('/:id/review', (req, res) => {
  const row = db.prepare('SELECT * FROM sec_reviews WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });

  const { reviewComment } = req.body || {};
  if (!reviewComment || !reviewComment.trim()) return res.status(400).json({ error: 'reviewComment is required' });

  const now = new Date().toISOString();
  db.prepare(`
    UPDATE sec_reviews SET status = 'REVIEWING', decision = '검토 의견 작성 완료', review_comment = ?, reviewed_by = ?, reviewed_at = ?
    WHERE id = ?
  `).run(reviewComment.trim(), req.user.name, now, row.id);

  logAudit(req, 'REVIEW_SEC_REVIEW', 'sec_review', row.id, `검토 의견 등록: ${row.project_name}`);
  res.json(toReview(db.prepare('SELECT * FROM sec_reviews WHERE id = ?').get(row.id)));
});

// Stage 3 (optional): 후속조치 업로드.
secReviewsRouter.patch('/:id/followup', upload.single('file'), (req, res) => {
  const row = db.prepare('SELECT * FROM sec_reviews WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });

  const { followupNote } = req.body || {};
  if (!followupNote || !followupNote.trim()) return res.status(400).json({ error: 'followupNote is required' });

  const now = new Date().toISOString();
  db.prepare(`
    UPDATE sec_reviews SET status = 'FOLLOWUP', decision = '후속조치 진행중', followup_note = ?,
      followup_file_path = ?, followup_original_name = ?, followup_mime_type = ?, followup_size = ?,
      followup_by = ?, followup_at = ?
    WHERE id = ?
  `).run(
    followupNote.trim(),
    req.file ? req.file.filename : row.followup_file_path,
    req.file ? req.file.originalname : row.followup_original_name,
    req.file ? req.file.mimetype : row.followup_mime_type,
    req.file ? req.file.size : row.followup_size,
    req.user.name, now, row.id
  );

  logAudit(req, 'FOLLOWUP_SEC_REVIEW', 'sec_review', row.id, `후속조치 등록: ${row.project_name}`);
  res.json(toReview(db.prepare('SELECT * FROM sec_reviews WHERE id = ?').get(row.id)));
});

// Stage 4: 결과 입력.
secReviewsRouter.patch('/:id/result', (req, res) => {
  const row = db.prepare('SELECT * FROM sec_reviews WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });

  const { finalResult, note } = req.body || {};
  if (!FINAL_RESULTS.includes(finalResult)) {
    return res.status(400).json({ error: `finalResult must be one of ${FINAL_RESULTS.join(', ')}` });
  }

  const now = new Date().toISOString();
  const decision = note && note.trim() ? `${FINAL_RESULT_LABEL[finalResult]} - ${note.trim()}` : FINAL_RESULT_LABEL[finalResult];
  db.prepare(`
    UPDATE sec_reviews SET status = 'COMPLETED', decision = ?, final_result = ?, completed_by = ?, completed_at = ?
    WHERE id = ?
  `).run(decision, finalResult, req.user.name, now, row.id);

  logAudit(req, 'COMPLETE_SEC_REVIEW', 'sec_review', row.id, `최종 결과 입력 (${FINAL_RESULT_LABEL[finalResult]}): ${row.project_name}`);
  res.json(toReview(db.prepare('SELECT * FROM sec_reviews WHERE id = ?').get(row.id)));
});

secReviewsRouter.delete('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM sec_reviews WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });

  if (row.diagram_file_path) fs.rm(path.join(uploadsDir, row.diagram_file_path), { force: true }, () => {});
  if (row.followup_file_path) fs.rm(path.join(uploadsDir, row.followup_file_path), { force: true }, () => {});
  db.prepare('DELETE FROM sec_reviews WHERE id = ?').run(row.id);
  logAudit(req, 'DELETE_SEC_REVIEW', 'sec_review', row.id, `보안성 심의 삭제: ${row.project_name}`);
  res.status(204).send();
});
