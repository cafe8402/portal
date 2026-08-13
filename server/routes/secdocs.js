import { Router } from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { db } from '../db.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { upload, uploadsDir } from '../uploadMiddleware.js';
import { logAudit } from '../audit.js';

export const secDocsRouter = Router();
secDocsRouter.use(requireAuth);

function toDoc(row) {
  return {
    id: row.id,
    category: row.category,
    name: row.name,
    version: row.version,
    updated: row.updated,
    author: row.author,
    downloadable: !!row.file_path
  };
}

secDocsRouter.get('/', (_req, res) => {
  const rows = db.prepare('SELECT * FROM sec_docs ORDER BY created_at DESC').all();
  res.json(rows.map(toDoc));
});

secDocsRouter.post('/', upload.single('file'), (req, res) => {
  const b = req.body || {};
  const required = ['category', 'name', 'version'];
  for (const f of required) {
    if (!b[f]) return res.status(400).json({ error: `${f} is required` });
  }

  const id = `DOC-${String(Date.now()).slice(-6)}`;
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO sec_docs (id, category, name, version, updated, author, file_path, original_name, mime_type, size, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id, b.category, b.name, b.version, now.slice(0, 10), req.user.name,
    req.file?.filename ?? null, req.file?.originalname ?? null, req.file?.mimetype ?? null, req.file?.size ?? null, now
  );
  logAudit(req, 'CREATE_SEC_DOC', 'sec_doc', id, `보안 문서 등록: ${b.name}`);

  res.status(201).json(toDoc(db.prepare('SELECT * FROM sec_docs WHERE id = ?').get(id)));
});

secDocsRouter.patch('/:id', upload.single('file'), (req, res) => {
  const row = db.prepare('SELECT * FROM sec_docs WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });

  const b = req.body || {};
  const next = {
    category: b.category ?? row.category,
    name: b.name ?? row.name,
    version: b.version ?? row.version,
    file_path: row.file_path,
    original_name: row.original_name,
    mime_type: row.mime_type,
    size: row.size
  };

  if (req.file) {
    if (row.file_path) {
      const oldPath = path.join(uploadsDir, row.file_path);
      fs.rm(oldPath, { force: true }, () => {});
    }
    next.file_path = req.file.filename;
    next.original_name = req.file.originalname;
    next.mime_type = req.file.mimetype;
    next.size = req.file.size;
  }

  db.prepare(`
    UPDATE sec_docs SET category = ?, name = ?, version = ?, updated = ?, file_path = ?, original_name = ?, mime_type = ?, size = ?
    WHERE id = ?
  `).run(next.category, next.name, next.version, new Date().toISOString().slice(0, 10), next.file_path, next.original_name, next.mime_type, next.size, row.id);

  logAudit(req, 'UPDATE_SEC_DOC', 'sec_doc', row.id, `보안 문서 수정: ${next.name}`);
  res.json(toDoc(db.prepare('SELECT * FROM sec_docs WHERE id = ?').get(row.id)));
});

secDocsRouter.delete('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM sec_docs WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });

  if (row.file_path) {
    fs.rm(path.join(uploadsDir, row.file_path), { force: true }, () => {});
  }
  db.prepare('DELETE FROM sec_docs WHERE id = ?').run(row.id);
  logAudit(req, 'DELETE_SEC_DOC', 'sec_doc', row.id, `보안 문서 삭제: ${row.name}`);
  res.status(204).send();
});

secDocsRouter.get('/:id/download', (req, res) => {
  const row = db.prepare('SELECT * FROM sec_docs WHERE id = ?').get(req.params.id);
  if (!row || !row.file_path) return res.status(404).json({ error: 'File not found' });

  res.download(path.join(uploadsDir, row.file_path), row.original_name);
});
