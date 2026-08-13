import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { logAudit } from '../audit.js';

export const securityTrendsRouter = Router();
securityTrendsRouter.use(requireAuth);

// In-memory cache — NVD's public API is rate-limited without an API key,
// so we avoid hitting it on every page load.
const CACHE_TTL_MS = 15 * 60 * 1000;
let cache = { data: null, fetchedAt: 0 };

function extractSeverity(cve) {
  const metrics = cve.metrics || {};
  const data =
    metrics.cvssMetricV31?.[0]?.cvssData ||
    metrics.cvssMetricV30?.[0]?.cvssData ||
    metrics.cvssMetricV2?.[0]?.cvssData;
  if (!data) return { severity: 'UNKNOWN', score: null };
  return { severity: (data.baseSeverity || 'UNKNOWN').toUpperCase(), score: data.baseScore ?? null };
}

async function fetchLatestCves() {
  const end = new Date();
  const start = new Date(end.getTime() - 7 * 24 * 60 * 60 * 1000);

  const url = new URL('https://services.nvd.nist.gov/rest/json/cves/2.0');
  url.searchParams.set('pubStartDate', start.toISOString().slice(0, 23));
  url.searchParams.set('pubEndDate', end.toISOString().slice(0, 23));
  url.searchParams.set('resultsPerPage', '30');

  const response = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!response.ok) throw new Error(`NVD API responded with ${response.status}`);
  const data = await response.json();

  return (data.vulnerabilities || [])
    .map(({ cve }) => {
      const { severity, score } = extractSeverity(cve);
      const summary = cve.descriptions?.find((d) => d.lang === 'en')?.value || '';
      return {
        id: cve.id,
        title: cve.id,
        summary,
        severity,
        score,
        published: cve.published,
        url: `https://nvd.nist.gov/vuln/detail/${cve.id}`
      };
    })
    .sort((a, b) => new Date(b.published) - new Date(a.published))
    .slice(0, 10);
}

securityTrendsRouter.get('/news', async (_req, res) => {
  const now = Date.now();
  if (cache.data && now - cache.fetchedAt < CACHE_TTL_MS) {
    return res.json(cache.data);
  }

  try {
    const items = await fetchLatestCves();
    cache = { data: items, fetchedAt: now };
    res.json(items);
  } catch (err) {
    console.error('Failed to fetch NVD security trends:', err.message);
    if (cache.data) return res.json(cache.data);
    res.status(502).json({ error: '외부 보안 뉴스 API 호출에 실패했습니다. 잠시 후 다시 시도해주세요.' });
  }
});

// Manually-authored news, separate from the NVD API feed above — an editor
// types in a title/link/content directly instead of it being pulled from anywhere.
function toManualNews(row) {
  return {
    id: row.id,
    title: row.title,
    url: row.url ?? undefined,
    content: row.content,
    author: row.author,
    createdAt: row.created_at
  };
}

securityTrendsRouter.get('/manual', (_req, res) => {
  const rows = db.prepare('SELECT * FROM manual_security_news ORDER BY created_at DESC').all();
  res.json(rows.map(toManualNews));
});

securityTrendsRouter.post('/manual', (req, res) => {
  const b = req.body || {};
  if (!b.title || !b.content) {
    return res.status(400).json({ error: 'title and content are required' });
  }

  const id = `NEWS-${Date.now()}`;
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO manual_security_news (id, title, url, content, author, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(id, b.title, b.url || null, b.content, req.user.name, now);

  logAudit(req, 'CREATE_MANUAL_NEWS', 'manual_security_news', id, `보안 뉴스 직접 등록: ${b.title}`);
  res.status(201).json(toManualNews(db.prepare('SELECT * FROM manual_security_news WHERE id = ?').get(id)));
});

securityTrendsRouter.patch('/manual/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM manual_security_news WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });

  const b = req.body || {};
  const next = {
    title: b.title ?? row.title,
    url: b.url !== undefined ? b.url : row.url,
    content: b.content ?? row.content
  };
  db.prepare('UPDATE manual_security_news SET title = ?, url = ?, content = ? WHERE id = ?').run(
    next.title, next.url || null, next.content, row.id
  );
  logAudit(req, 'UPDATE_MANUAL_NEWS', 'manual_security_news', row.id, `보안 뉴스 수정: ${next.title}`);
  res.json(toManualNews(db.prepare('SELECT * FROM manual_security_news WHERE id = ?').get(row.id)));
});

securityTrendsRouter.delete('/manual/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM manual_security_news WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });

  db.prepare('DELETE FROM manual_security_news WHERE id = ?').run(row.id);
  logAudit(req, 'DELETE_MANUAL_NEWS', 'manual_security_news', row.id, `보안 뉴스 삭제: ${row.title}`);
  res.status(204).send();
});
