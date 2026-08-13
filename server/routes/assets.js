import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { logAudit } from '../audit.js';
import { memoryUpload } from '../uploadMiddleware.js';
import { parseXlsxToObjects, buildXlsxTemplate } from '../excel.js';

export const assetsRouter = Router();
assetsRouter.use(requireAuth);

const BULK_COLUMNS = ['name', 'ipOrDetail', 'type', 'criticality', 'manager', 'status', 'environment', 'version', 'vendor'];
const VALID_TYPES = ['Server', 'Cloud', 'Software', 'Database'];
const VALID_CRITICALITY = ['High', 'Medium', 'Low'];
const VALID_STATUS = ['Active', 'Inactive', 'Maintenance'];
const VALID_ENV = ['Production', 'Staging', 'Development'];

function toAsset(row) {
  return {
    id: row.id,
    name: row.name,
    ipOrDetail: row.ip_or_detail,
    type: row.type,
    criticality: row.criticality,
    manager: row.manager,
    status: row.status,
    lastCheck: row.last_check,
    environment: row.environment,
    version: row.version ?? undefined,
    vendor: row.vendor ?? undefined
  };
}

assetsRouter.get('/', (_req, res) => {
  const rows = db.prepare('SELECT * FROM assets ORDER BY created_at DESC').all();
  res.json(rows.map(toAsset));
});

assetsRouter.get('/types/stats', (_req, res) => {
  const rows = db.prepare('SELECT type, COUNT(*) AS count FROM assets GROUP BY type').all();
  res.json(rows.reduce((acc, r) => ({ ...acc, [r.type]: r.count }), {}));
});

assetsRouter.get('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM assets WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });
  res.json(toAsset(row));
});

assetsRouter.post('/', (req, res) => {
  const b = req.body || {};
  const required = ['name', 'ipOrDetail', 'type', 'criticality', 'manager', 'status', 'environment'];
  for (const field of required) {
    if (!b[field]) return res.status(400).json({ error: `${field} is required` });
  }

  const id = `asset-${Date.now()}`;
  db.prepare(`
    INSERT INTO assets (id, name, ip_or_detail, type, criticality, manager, status, last_check, environment, version, vendor, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id, b.name, b.ipOrDetail, b.type, b.criticality, b.manager, b.status,
    b.lastCheck || '방금 전', b.environment, b.version ?? null, b.vendor ?? null, new Date().toISOString()
  );

  logAudit(req, 'CREATE_ASSET', 'asset', id, `자산 등록: ${b.name}`);
  res.status(201).json(toAsset(db.prepare('SELECT * FROM assets WHERE id = ?').get(id)));
});

assetsRouter.patch('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM assets WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });

  const b = req.body || {};
  const next = {
    name: b.name ?? row.name,
    ip_or_detail: b.ipOrDetail ?? row.ip_or_detail,
    type: b.type ?? row.type,
    criticality: b.criticality ?? row.criticality,
    manager: b.manager ?? row.manager,
    status: b.status ?? row.status,
    last_check: b.lastCheck ?? row.last_check,
    environment: b.environment ?? row.environment,
    version: b.version ?? row.version,
    vendor: b.vendor ?? row.vendor
  };
  db.prepare(`
    UPDATE assets SET name=?, ip_or_detail=?, type=?, criticality=?, manager=?, status=?, last_check=?, environment=?, version=?, vendor=?
    WHERE id=?
  `).run(next.name, next.ip_or_detail, next.type, next.criticality, next.manager, next.status, next.last_check, next.environment, next.version, next.vendor, row.id);

  logAudit(req, 'UPDATE_ASSET', 'asset', row.id, `자산 정보 수정: ${next.name}`);
  res.json(toAsset(db.prepare('SELECT * FROM assets WHERE id = ?').get(row.id)));
});

assetsRouter.get('/bulk/template', async (_req, res) => {
  const buffer = await buildXlsxTemplate(BULK_COLUMNS, [
    { name: 'prod-auth-app-02', ipOrDetail: '10.0.5.21', type: 'Server', criticality: 'High', manager: '홍길동', status: 'Active', environment: 'Production', version: '', vendor: 'In-House' }
  ]);
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename="assets_bulk_template.xlsx"');
  res.send(Buffer.from(buffer));
});

assetsRouter.post('/bulk', memoryUpload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'file is required' });

  const rows = await parseXlsxToObjects(req.file.buffer);
  const now = new Date().toISOString();
  const insert = db.prepare(`
    INSERT INTO assets (id, name, ip_or_detail, type, criticality, manager, status, last_check, environment, version, vendor, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  let created = 0;
  const failed = [];
  rows.forEach(({ rowNumber, data }, idx) => {
    const name = String(data.name ?? '').trim();
    const ipOrDetail = String(data.ipOrDetail ?? '').trim();
    const type = String(data.type ?? '').trim();
    const criticality = String(data.criticality ?? '').trim();
    const manager = String(data.manager ?? '').trim();
    const status = String(data.status ?? '').trim();
    const environment = String(data.environment ?? '').trim();

    if (!name || !ipOrDetail || !manager) {
      failed.push({ row: rowNumber, reason: '필수 항목 누락 (name, ipOrDetail, manager)' });
      return;
    }
    if (!VALID_TYPES.includes(type)) {
      failed.push({ row: rowNumber, reason: `type은 ${VALID_TYPES.join('/')} 중 하나여야 합니다.` });
      return;
    }
    if (!VALID_CRITICALITY.includes(criticality)) {
      failed.push({ row: rowNumber, reason: `criticality는 ${VALID_CRITICALITY.join('/')} 중 하나여야 합니다.` });
      return;
    }
    if (!VALID_STATUS.includes(status)) {
      failed.push({ row: rowNumber, reason: `status는 ${VALID_STATUS.join('/')} 중 하나여야 합니다.` });
      return;
    }
    if (!VALID_ENV.includes(environment)) {
      failed.push({ row: rowNumber, reason: `environment는 ${VALID_ENV.join('/')} 중 하나여야 합니다.` });
      return;
    }

    const id = `asset-${Date.now()}${idx}`;
    insert.run(
      id, name, ipOrDetail, type, criticality, manager, status, '방금 전', environment,
      data.version ? String(data.version) : null, data.vendor ? String(data.vendor) : null, now
    );
    created += 1;
  });

  logAudit(req, 'BULK_IMPORT_ASSETS', 'asset', null, `엑셀 일괄 등록: 성공 ${created}건 / 실패 ${failed.length}건`);
  res.json({ created, failed });
});

assetsRouter.delete('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM assets WHERE id = ?').get(req.params.id);
  const result = db.prepare('DELETE FROM assets WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
  logAudit(req, 'DELETE_ASSET', 'asset', req.params.id, `자산 삭제: ${row?.name ?? req.params.id}`);
  res.status(204).send();
});
