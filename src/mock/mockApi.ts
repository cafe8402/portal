import { mockDb, demoUser, securityTrendsNews } from './mockData';

// Intercepts every `/api/*` fetch() call and serves it from the in-memory
// mockDb above instead of hitting a real backend — installed from main.tsx
// when VITE_MOCK_API=true (see .env.production). Non-/api requests (fonts,
// etc.) pass through to the real fetch untouched.

type Json = Record<string, unknown>;

function nowIso(): string {
  return new Date().toISOString();
}

function today(): string {
  return nowIso().slice(0, 10);
}

function ok<T>(body: T, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

function noContent(): Response {
  return new Response(null, { status: 204 });
}

function badRequest(message: string): Response {
  return ok({ error: message }, 400);
}

function notFound(): Response {
  return ok({ error: 'Not found' }, 404);
}

function blobResponse(text: string, filename: string, type = 'text/plain'): Response {
  const blob = new Blob([text], { type });
  return new Response(blob, { status: 200, headers: { 'Content-Type': type, 'Content-Disposition': `attachment; filename="${filename}"` } });
}

async function parseBody(init?: RequestInit): Promise<{ json: Json; formData: FormData | null }> {
  if (!init || !init.body) return { json: {}, formData: null };
  if (init.body instanceof FormData) return { json: {}, formData: init.body };
  if (typeof init.body === 'string') {
    try {
      return { json: JSON.parse(init.body), formData: null };
    } catch {
      return { json: {}, formData: null };
    }
  }
  return { json: {}, formData: null };
}

function formField(fd: FormData, key: string): string {
  const v = fd.get(key);
  return typeof v === 'string' ? v : '';
}

function formFile(fd: FormData, key: string): File | null {
  const v = fd.get(key);
  return v instanceof File && v.size > 0 ? v : null;
}

interface RouteMatch {
  params: Record<string, string>;
  searchParams: URLSearchParams;
}

interface Route {
  method: string;
  regex: RegExp;
  keys: string[];
  handler: (m: RouteMatch, init?: RequestInit) => Response | Promise<Response>;
}

const routes: Route[] = [];

function route(method: string, path: string, handler: Route['handler']) {
  const keys: string[] = [];
  const pattern = '^' + path.replace(/:([A-Za-z]+)/g, (_m, key: string) => {
    keys.push(key);
    return '([^/]+)';
  }) + '$';
  routes.push({ method, regex: new RegExp(pattern), keys, handler });
}

function findMaxOrder(): number {
  return mockDb.secReviewChecklistTemplate.reduce((max, i) => Math.max(max, i.sortOrder), -1);
}

// ---------------- AUTH ----------------
route('GET', '/api/auth/me', () => ok(demoUser));
route('PATCH', '/api/auth/me/password', () => ok({ message: '비밀번호가 변경되었습니다. (데모 모드 — 실제로 저장되지 않습니다)' }));

// ---------------- DASHBOARD ----------------
route('GET', '/api/dashboard/summary', () => {
  const vulns = mockDb.vulnerabilities;
  const openVulns = vulns.filter((v) => v.status === 'Open' || v.status === 'In-Progress');
  const vulnBySeverity = { CRITICAL: 0, HIGH: 0, MEDIUM: 0, LOW: 0 };
  for (const v of vulns) vulnBySeverity[v.severity] = (vulnBySeverity[v.severity] || 0) + 1;

  const cceItems = mockDb.cceItems;
  const cceWeak = cceItems.filter((c) => c.status === '취약');
  const cceByStatus = { 양호: 0, 취약: 0, 미점검: 0 };
  for (const c of cceItems) cceByStatus[c.status] = (cceByStatus[c.status] || 0) + 1;

  const controls = mockDb.complianceControls;
  const byDomain: Record<string, number> = {};
  for (const domainId of ['1', '2', '3']) {
    const domainControls = controls.filter((c) => c.domainId === domainId);
    const applicable = domainControls.filter((c) => c.status !== '해당없음');
    const compliant = domainControls.filter((c) => c.status === '준수');
    byDomain[domainId] = applicable.length === 0 ? 100 : Math.round((compliant.length / applicable.length) * 100);
  }
  const applicableAll = controls.filter((c) => c.status !== '해당없음');
  const compliantAll = controls.filter((c) => c.status === '준수');
  const complianceScore = applicableAll.length === 0 ? 100 : Math.round((compliantAll.length / applicableAll.length) * 100);

  const risks = mockDb.riskItems;
  const unmitigatedRisks = risks.filter((r) => r.status !== 'Mitigated');
  const hasCriticalOpen = openVulns.some((v) => v.severity === 'CRITICAL') || unmitigatedRisks.some((r) => r.level === 'CRITICAL') || cceWeak.some((c) => c.severity === 'CRITICAL');
  const hasHighOpen = openVulns.some((v) => v.severity === 'HIGH') || unmitigatedRisks.some((r) => r.level === 'HIGH') || cceWeak.some((c) => c.severity === 'HIGH');
  const riskLevel = hasCriticalOpen ? 'High' : hasHighOpen ? 'Medium' : 'Low';

  const secFindingOpen = mockDb.secFindings.filter((f) => f.status !== 'RESOLVED').length;
  const secReviewPending = mockDb.secReviews.filter((r) => r.status !== 'COMPLETED').length;

  const trainingCourses = mockDb.trainingCourses;
  const trainingAvgCompletion = trainingCourses.length === 0 ? 0 : Math.round(
    trainingCourses.reduce((sum, c) => sum + (c.totalAssignees === 0 ? 0 : (c.completedCount / c.totalAssignees) * 100), 0) / trainingCourses.length
  );

  const phishingCampaigns = [...mockDb.phishingCampaigns].sort((a, b) => b.sentDate.localeCompare(a.sentDate));
  const latestPhishing = phishingCampaigns[0];
  const phishingLatestClickRate = !latestPhishing || latestPhishing.targetCount === 0 ? 0 : Math.round((latestPhishing.clickedCount / latestPhishing.targetCount) * 100);

  const dpiaInProgress = mockDb.dpiaProjects.filter((d) => d.status !== '승인 완료').length;

  const currentYearItems = mockDb.opStatusItems.filter((i) => i.year === '2026');
  let opDone = 0;
  let opTotal = 0;
  for (const item of currentYearItems) {
    opDone += item.months.filter(Boolean).length;
    opTotal += item.months.length;
  }
  const opStatusCompletionRate = opTotal === 0 ? 0 : Math.round((opDone / opTotal) * 100);

  return ok({
    riskLevel,
    openVulnCount: openVulns.length,
    vulnBySeverity,
    cceWeakCount: cceWeak.length,
    cceTotalCount: cceItems.length,
    cceByStatus,
    complianceScore,
    complianceByDomain: byDomain,
    moduleCounts: {
      riskTotal: risks.length,
      committeeTotal: mockDb.committeeAgendas.length,
      secFindingOpen,
      secReviewPending,
      assetTotal: mockDb.assets.length,
      secDocTotal: mockDb.secDocs.length,
      trainingAvgCompletion,
      phishingLatestClickRate,
      dpiaInProgress,
      opStatusCompletionRate
    }
  });
});

// ---------------- SECURITY TRENDS ----------------
route('GET', '/api/security-trends/news', () => ok(securityTrendsNews));
route('GET', '/api/security-trends/manual', () => ok([...mockDb.manualNews].sort((a, b) => b.createdAt.localeCompare(a.createdAt))));
route('POST', '/api/security-trends/manual', async (_m, init) => {
  const { json } = await parseBody(init);
  if (!json.title || !json.content) return badRequest('title and content are required');
  const item = { id: `NEWS-${Date.now()}`, title: String(json.title), url: json.url ? String(json.url) : undefined, content: String(json.content), author: demoUser.name, createdAt: nowIso() };
  mockDb.manualNews.unshift(item);
  return ok(item, 201);
});
route('PATCH', '/api/security-trends/manual/:id', async (m, init) => {
  const item = mockDb.manualNews.find((i) => i.id === m.params.id);
  if (!item) return notFound();
  const { json } = await parseBody(init);
  if (json.title !== undefined) item.title = String(json.title);
  if (json.url !== undefined) item.url = json.url ? String(json.url) : undefined;
  if (json.content !== undefined) item.content = String(json.content);
  return ok(item);
});
route('DELETE', '/api/security-trends/manual/:id', (m) => {
  const idx = mockDb.manualNews.findIndex((i) => i.id === m.params.id);
  if (idx === -1) return notFound();
  mockDb.manualNews.splice(idx, 1);
  return noContent();
});

// ---------------- VULNERABILITIES ----------------
route('GET', '/api/vulnerabilities', () => ok(mockDb.vulnerabilities));
route('GET', '/api/vulnerabilities/stats', () => {
  const bySeverity: Record<string, number> = { CRITICAL: 0, HIGH: 0, MEDIUM: 0, LOW: 0 };
  for (const v of mockDb.vulnerabilities) bySeverity[v.severity]++;
  return ok({ total: mockDb.vulnerabilities.length, bySeverity });
});
route('POST', '/api/vulnerabilities', async (_m, init) => {
  const { json } = await parseBody(init);
  const item = { id: `vuln-${Date.now()}`, timeline: [], ...json } as (typeof mockDb.vulnerabilities)[number];
  mockDb.vulnerabilities.unshift(item);
  return ok(item, 201);
});
route('GET', '/api/vulnerabilities/:id', (m) => {
  const item = mockDb.vulnerabilities.find((v) => v.id === m.params.id);
  return item ? ok(item) : notFound();
});
route('PATCH', '/api/vulnerabilities/:id', async (m, init) => {
  const item = mockDb.vulnerabilities.find((v) => v.id === m.params.id);
  if (!item) return notFound();
  const { json } = await parseBody(init);
  Object.assign(item, json);
  return ok(item);
});
route('DELETE', '/api/vulnerabilities/:id', (m) => {
  const idx = mockDb.vulnerabilities.findIndex((v) => v.id === m.params.id);
  if (idx === -1) return notFound();
  mockDb.vulnerabilities.splice(idx, 1);
  return noContent();
});
route('POST', '/api/vulnerabilities/:id/comments', async (m, init) => {
  const item = mockDb.vulnerabilities.find((v) => v.id === m.params.id);
  if (!item) return notFound();
  const { json } = await parseBody(init);
  item.timeline.push({ id: `tl-${Date.now()}`, type: 'comment', author: demoUser.name, text: String(json.text ?? ''), timestamp: nowIso().replace('T', ' ').slice(0, 16) });
  return ok(item, 201);
});

// ---------------- ASSETS ----------------
route('GET', '/api/assets', () => ok(mockDb.assets));
route('GET', '/api/assets/types/stats', () => {
  const stats: Record<string, number> = {};
  for (const a of mockDb.assets) stats[a.type] = (stats[a.type] || 0) + 1;
  return ok(stats);
});
route('GET', '/api/assets/bulk/template', () => blobResponse('name,ipOrDetail,type,criticality,manager,status,environment,version,vendor\n', 'assets_bulk_template.csv', 'text/csv'));
route('POST', '/api/assets/bulk', () => ok({ created: 0, failed: [{ row: 2, reason: '데모 모드에서는 엑셀 일괄 등록이 비활성화되어 있습니다.' }] }));
route('POST', '/api/assets', async (_m, init) => {
  const { json } = await parseBody(init);
  const item = { id: `asset-${Date.now()}`, ...json } as (typeof mockDb.assets)[number];
  mockDb.assets.unshift(item);
  return ok(item, 201);
});
route('GET', '/api/assets/:id', (m) => {
  const item = mockDb.assets.find((a) => a.id === m.params.id);
  return item ? ok(item) : notFound();
});
route('PATCH', '/api/assets/:id', async (m, init) => {
  const item = mockDb.assets.find((a) => a.id === m.params.id);
  if (!item) return notFound();
  const { json } = await parseBody(init);
  Object.assign(item, json);
  return ok(item);
});
route('DELETE', '/api/assets/:id', (m) => {
  const idx = mockDb.assets.findIndex((a) => a.id === m.params.id);
  if (idx === -1) return notFound();
  mockDb.assets.splice(idx, 1);
  return noContent();
});

// ---------------- COMPLIANCE ----------------
const DOMAIN_NAMES: Record<string, '관리체계' | '보호대책' | '개인정보'> = { '1': '관리체계', '2': '보호대책', '3': '개인정보' };
route('GET', '/api/compliance/controls', () => ok(mockDb.complianceControls));
route('GET', '/api/compliance/summary', () => {
  const all = mockDb.complianceControls;
  const byStatus = { 준수: 0, 미준수: 0, 해당없음: 0 };
  for (const c of all) byStatus[c.status]++;
  const applicable = all.filter((c) => c.status !== '해당없음').length;
  const compliant = all.filter((c) => c.status === '준수').length;
  const score = applicable === 0 ? 100 : Math.round((compliant / applicable) * 100);
  return ok({ total: all.length, byStatus, score });
});
route('GET', '/api/compliance/controls/bulk/template', () => blobResponse('domainId,subCategory,requirement,description,note\n', 'compliance_bulk_template.csv', 'text/csv'));
route('POST', '/api/compliance/controls/bulk', () => ok({ created: 0, failed: [{ row: 2, reason: '데모 모드에서는 엑셀 일괄 등록이 비활성화되어 있습니다.' }] }));
route('POST', '/api/compliance/controls', async (_m, init) => {
  const { json } = await parseBody(init);
  const domainId = String(json.domainId ?? '1') as '1' | '2' | '3';
  const count = mockDb.complianceControls.filter((c) => c.domainId === domainId).length;
  const id = `${domainId}.${Math.floor(count / 10) + 1}.${(count % 10) + 1}`;
  const item = {
    id, domainId, domainName: DOMAIN_NAMES[domainId], subCategory: String(json.subCategory ?? ''), requirement: String(json.requirement ?? ''),
    description: String(json.description ?? ''), status: '미준수' as const, evidenceFiles: [], note: json.note ? String(json.note) : undefined, lastUpdated: today()
  };
  mockDb.complianceControls.push(item);
  return ok(item, 201);
});
route('PATCH', '/api/compliance/controls/:id/status', async (m, init) => {
  const item = mockDb.complianceControls.find((c) => c.id === m.params.id);
  if (!item) return notFound();
  const { json } = await parseBody(init);
  item.status = json.status as typeof item.status;
  item.lastUpdated = today();
  return ok(item);
});
route('PATCH', '/api/compliance/controls/:id', async (m, init) => {
  const item = mockDb.complianceControls.find((c) => c.id === m.params.id);
  if (!item) return notFound();
  const { json } = await parseBody(init);
  Object.assign(item, json, { lastUpdated: today() });
  return ok(item);
});
route('DELETE', '/api/compliance/controls/:id', (m) => {
  const idx = mockDb.complianceControls.findIndex((c) => c.id === m.params.id);
  if (idx === -1) return notFound();
  mockDb.complianceControls.splice(idx, 1);
  return noContent();
});
route('POST', '/api/compliance/controls/:id/evidence', async (m, init) => {
  const item = mockDb.complianceControls.find((c) => c.id === m.params.id);
  if (!item) return notFound();
  const { json } = await parseBody(init);
  item.evidenceFiles.push({ id: Date.now(), name: String(json.name ?? ''), type: 'link', url: json.url ? String(json.url) : undefined, downloadable: false });
  item.lastUpdated = today();
  return ok(item, 201);
});
route('POST', '/api/compliance/controls/:id/evidence/upload', async (m, init) => {
  const item = mockDb.complianceControls.find((c) => c.id === m.params.id);
  if (!item) return notFound();
  const { formData } = await parseBody(init);
  const file = formData ? formFile(formData, 'file') : null;
  item.evidenceFiles.push({ id: Date.now(), name: file?.name ?? 'uploaded-file', type: 'doc', downloadable: true });
  item.lastUpdated = today();
  return ok(item, 201);
});
route('DELETE', '/api/compliance/evidence/:evidenceId', (m) => {
  const evidenceId = Number(m.params.evidenceId);
  for (const item of mockDb.complianceControls) {
    const idx = item.evidenceFiles.findIndex((e) => e.id === evidenceId);
    if (idx !== -1) {
      item.evidenceFiles.splice(idx, 1);
      return noContent();
    }
  }
  return notFound();
});
route('GET', '/api/compliance/evidence/:evidenceId/download', () => blobResponse('데모 모드 샘플 파일입니다.', 'evidence.txt'));

// ---------------- CCE ----------------
route('GET', '/api/cce', () => ok(mockDb.cceItems));
route('GET', '/api/cce/stats', () => {
  const byStatus = { 양호: 0, 취약: 0, 미점검: 0 };
  const byCategory: Record<string, number> = {};
  for (const i of mockDb.cceItems) {
    byStatus[i.status]++;
    byCategory[i.category] = (byCategory[i.category] || 0) + 1;
  }
  return ok({ total: mockDb.cceItems.length, byStatus, byCategory });
});
route('GET', '/api/cce/bulk/template', () => blobResponse('category,title,description,severity,asset,assignee\n', 'cce_bulk_template.csv', 'text/csv'));
route('POST', '/api/cce/bulk', () => ok({ created: 0, failed: [{ row: 2, reason: '데모 모드에서는 엑셀 일괄 등록이 비활성화되어 있습니다.' }] }));
route('POST', '/api/cce', async (_m, init) => {
  const { json } = await parseBody(init);
  const item = { id: `CCE-2026-${String(Date.now()).slice(-4)}`, status: '미점검' as const, timeline: [], ...json } as (typeof mockDb.cceItems)[number];
  mockDb.cceItems.unshift(item);
  return ok(item, 201);
});
route('GET', '/api/cce/:id', (m) => {
  const item = mockDb.cceItems.find((i) => i.id === m.params.id);
  return item ? ok(item) : notFound();
});
route('PATCH', '/api/cce/:id', async (m, init) => {
  const item = mockDb.cceItems.find((i) => i.id === m.params.id);
  if (!item) return notFound();
  const { json } = await parseBody(init);
  const statusChanged = json.status && json.status !== item.status;
  Object.assign(item, json);
  if (statusChanged) {
    item.checkedDate = today();
    item.timeline.push({ id: `cce-tl-${Date.now()}`, type: 'status_change', author: demoUser.name, text: `상태가 '${json.status}'(으)로 변경되었습니다.`, timestamp: '방금 전' });
  }
  return ok(item);
});
route('DELETE', '/api/cce/:id', (m) => {
  const idx = mockDb.cceItems.findIndex((i) => i.id === m.params.id);
  if (idx === -1) return notFound();
  mockDb.cceItems.splice(idx, 1);
  return noContent();
});
route('POST', '/api/cce/:id/comments', async (m, init) => {
  const item = mockDb.cceItems.find((i) => i.id === m.params.id);
  if (!item) return notFound();
  const { json } = await parseBody(init);
  item.timeline.push({ id: `cce-tl-${Date.now()}`, type: 'comment', author: demoUser.name, text: String(json.text ?? ''), timestamp: '방금 전' });
  return ok(item, 201);
});

// ---------------- BOARD NOTICES ----------------
route('GET', '/api/board-notices', () => ok(mockDb.boardNotices));
route('POST', '/api/board-notices', async (_m, init) => {
  const { json } = await parseBody(init);
  const item = { id: `NOT-${Date.now()}`, author: demoUser.name, date: today(), views: 0, ...json } as (typeof mockDb.boardNotices)[number];
  mockDb.boardNotices.unshift(item);
  return ok(item, 201);
});
route('PATCH', '/api/board-notices/:id', async (m, init) => {
  const item = mockDb.boardNotices.find((n) => n.id === m.params.id);
  if (!item) return notFound();
  const { json } = await parseBody(init);
  Object.assign(item, json);
  return ok(item);
});
route('DELETE', '/api/board-notices/:id', (m) => {
  const idx = mockDb.boardNotices.findIndex((n) => n.id === m.params.id);
  if (idx === -1) return notFound();
  mockDb.boardNotices.splice(idx, 1);
  return noContent();
});

// ---------------- COMMITTEE ----------------
route('GET', '/api/committee', (m) => {
  const year = m.searchParams.get('year');
  const items = year ? mockDb.committeeAgendas.filter((a) => a.year === year) : mockDb.committeeAgendas;
  return ok(items);
});
route('POST', '/api/committee', async (_m, init) => {
  const { json } = await parseBody(init);
  const item = { id: `AGD-${Date.now()}`, result: '심의예정', status: '심의예정', ...json } as (typeof mockDb.committeeAgendas)[number];
  mockDb.committeeAgendas.push(item);
  return ok(item, 201);
});
route('PATCH', '/api/committee/:id', async (m, init) => {
  const item = mockDb.committeeAgendas.find((a) => a.id === m.params.id);
  if (!item) return notFound();
  const { json } = await parseBody(init);
  Object.assign(item, json);
  return ok(item);
});
route('DELETE', '/api/committee/:id', (m) => {
  const idx = mockDb.committeeAgendas.findIndex((a) => a.id === m.params.id);
  if (idx === -1) return notFound();
  mockDb.committeeAgendas.splice(idx, 1);
  return noContent();
});

// ---------------- SEC FINDINGS ----------------
route('GET', '/api/sec-findings', () => ok(mockDb.secFindings));
route('POST', '/api/sec-findings', async (_m, init) => {
  const { json } = await parseBody(init);
  const item = { id: `FIND-${Date.now()}`, status: 'IN_PROGRESS' as const, ...json } as (typeof mockDb.secFindings)[number];
  mockDb.secFindings.unshift(item);
  return ok(item, 201);
});
route('PATCH', '/api/sec-findings/:id/status', async (m, init) => {
  const item = mockDb.secFindings.find((f) => f.id === m.params.id);
  if (!item) return notFound();
  const { json } = await parseBody(init);
  item.status = json.status as typeof item.status;
  return ok(item);
});
route('PATCH', '/api/sec-findings/:id', async (m, init) => {
  const item = mockDb.secFindings.find((f) => f.id === m.params.id);
  if (!item) return notFound();
  const { json } = await parseBody(init);
  Object.assign(item, json);
  return ok(item);
});
route('DELETE', '/api/sec-findings/:id', (m) => {
  const idx = mockDb.secFindings.findIndex((f) => f.id === m.params.id);
  if (idx === -1) return notFound();
  mockDb.secFindings.splice(idx, 1);
  return noContent();
});

// ---------------- SEC REVIEWS ----------------
route('GET', '/api/sec-reviews/checklist-template', () => ok(mockDb.secReviewChecklistTemplate));
route('POST', '/api/sec-reviews/checklist-template', async (_m, init) => {
  const { json } = await parseBody(init);
  if (!json.category || !json.item) return badRequest('category and item are required');
  const item = { id: `SRCT-${Date.now()}`, category: String(json.category), item: String(json.item), sortOrder: findMaxOrder() + 1 };
  mockDb.secReviewChecklistTemplate.push(item);
  return ok(item, 201);
});
route('PATCH', '/api/sec-reviews/checklist-template/:id', async (m, init) => {
  const item = mockDb.secReviewChecklistTemplate.find((i) => i.id === m.params.id);
  if (!item) return notFound();
  const { json } = await parseBody(init);
  if (json.category !== undefined) item.category = String(json.category);
  if (json.item !== undefined) item.item = String(json.item);
  return ok(item);
});
route('DELETE', '/api/sec-reviews/checklist-template/:id', (m) => {
  const idx = mockDb.secReviewChecklistTemplate.findIndex((i) => i.id === m.params.id);
  if (idx === -1) return notFound();
  mockDb.secReviewChecklistTemplate.splice(idx, 1);
  return noContent();
});
route('GET', '/api/sec-reviews/:id/diagram/download', () => blobResponse('데모 모드 샘플 구성도입니다.', 'diagram.txt'));
route('GET', '/api/sec-reviews/:id/followup/download', () => blobResponse('데모 모드 샘플 첨부파일입니다.', 'followup.txt'));
route('GET', '/api/sec-reviews', () => ok([...mockDb.secReviews].sort((a, b) => b.id.localeCompare(a.id))));
route('GET', '/api/sec-reviews/:id', (m) => {
  const item = mockDb.secReviews.find((r) => r.id === m.params.id);
  return item ? ok(item) : notFound();
});
route('POST', '/api/sec-reviews', async (_m, init) => {
  const { formData } = await parseBody(init);
  if (!formData) return badRequest('multipart form data is required');
  const systemType = formField(formData, 'systemType');
  const systemName = formField(formData, 'systemName');
  const requester = formField(formData, 'requester');
  if (!systemType || !systemName || !requester) return badRequest('systemType, systemName, requester are required');

  let checklist: unknown = [];
  try {
    checklist = JSON.parse(formField(formData, 'checklist') || '[]');
  } catch {
    return badRequest('checklist must be valid JSON');
  }
  const diagramFile = formFile(formData, 'diagram');

  const item = {
    id: `SR-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`,
    projectName: systemName,
    reviewType: systemType,
    requester,
    date: today(),
    status: 'REQUESTED' as const,
    decision: '접수 완료 (검토 대기중)',
    ipAddress: formField(formData, 'ip') || undefined,
    cloudType: (formField(formData, 'cloudType') || undefined) as import('../types').SecReview['cloudType'],
    diagram: diagramFile ? { name: diagramFile.name, downloadable: true } : undefined,
    checklist: checklist as import('../types').ChecklistItem[]
  };
  mockDb.secReviews.unshift(item);
  return ok(item, 201);
});
route('PATCH', '/api/sec-reviews/:id/checklist', async (m, init) => {
  const item = mockDb.secReviews.find((r) => r.id === m.params.id);
  if (!item) return notFound();
  const { json } = await parseBody(init);
  item.checklist = json.checklist as import('../types').ChecklistItem[];
  return ok(item);
});
route('PATCH', '/api/sec-reviews/:id/review', async (m, init) => {
  const item = mockDb.secReviews.find((r) => r.id === m.params.id);
  if (!item) return notFound();
  const { json } = await parseBody(init);
  if (!json.reviewComment) return badRequest('reviewComment is required');
  item.status = 'REVIEWING';
  item.decision = '검토 의견 작성 완료';
  item.reviewComment = String(json.reviewComment);
  item.reviewedBy = demoUser.name;
  item.reviewedAt = nowIso();
  return ok(item);
});
route('PATCH', '/api/sec-reviews/:id/followup', async (m, init) => {
  const item = mockDb.secReviews.find((r) => r.id === m.params.id);
  if (!item) return notFound();
  const { formData } = await parseBody(init);
  if (!formData) return badRequest('multipart form data is required');
  const note = formField(formData, 'followupNote');
  if (!note) return badRequest('followupNote is required');
  const file = formFile(formData, 'file');
  item.status = 'FOLLOWUP';
  item.decision = '후속조치 진행중';
  item.followupNote = note;
  if (file) item.followupFile = { name: file.name, downloadable: true };
  item.followupBy = demoUser.name;
  item.followupAt = nowIso();
  return ok(item);
});
route('PATCH', '/api/sec-reviews/:id/result', async (m, init) => {
  const item = mockDb.secReviews.find((r) => r.id === m.params.id);
  if (!item) return notFound();
  const { json } = await parseBody(init);
  const finalResult = json.finalResult as 'APPROVED' | 'CONDITIONAL' | 'REJECTED';
  const labels = { APPROVED: '승인', CONDITIONAL: '조건부 승인', REJECTED: '반려' };
  if (!labels[finalResult]) return badRequest('finalResult must be APPROVED, CONDITIONAL, or REJECTED');
  const note = json.note ? String(json.note) : '';
  item.status = 'COMPLETED';
  item.decision = note ? `${labels[finalResult]} - ${note}` : labels[finalResult];
  item.finalResult = finalResult;
  item.completedBy = demoUser.name;
  item.completedAt = nowIso();
  return ok(item);
});
route('DELETE', '/api/sec-reviews/:id', (m) => {
  const idx = mockDb.secReviews.findIndex((r) => r.id === m.params.id);
  if (idx === -1) return notFound();
  mockDb.secReviews.splice(idx, 1);
  return noContent();
});

// ---------------- SEC DOCS ----------------
route('GET', '/api/sec-docs', () => ok(mockDb.secDocs));
route('POST', '/api/sec-docs', async (_m, init) => {
  const { formData } = await parseBody(init);
  if (!formData) return badRequest('multipart form data is required');
  const item = {
    id: `DOC-${Date.now()}`, category: formField(formData, 'category') || '지침서', name: formField(formData, 'name'),
    version: formField(formData, 'version') || 'v1.0', updated: today(), author: demoUser.name, downloadable: !!formFile(formData, 'file')
  };
  mockDb.secDocs.unshift(item);
  return ok(item, 201);
});
route('PATCH', '/api/sec-docs/:id', async (m, init) => {
  const item = mockDb.secDocs.find((d) => d.id === m.params.id);
  if (!item) return notFound();
  const { formData } = await parseBody(init);
  if (formData) {
    if (formData.has('category')) item.category = formField(formData, 'category');
    if (formData.has('name')) item.name = formField(formData, 'name');
    if (formData.has('version')) item.version = formField(formData, 'version');
    if (formFile(formData, 'file')) item.downloadable = true;
  }
  item.updated = today();
  return ok(item);
});
route('DELETE', '/api/sec-docs/:id', (m) => {
  const idx = mockDb.secDocs.findIndex((d) => d.id === m.params.id);
  if (idx === -1) return notFound();
  mockDb.secDocs.splice(idx, 1);
  return noContent();
});
route('GET', '/api/sec-docs/:id/download', () => blobResponse('데모 모드 샘플 문서입니다.', 'document.txt'));

// ---------------- OP STATUS ----------------
route('GET', '/api/op-status', (m) => {
  const year = m.searchParams.get('year');
  const type = m.searchParams.get('type');
  const items = mockDb.opStatusItems.filter((i) => (!year || i.year === year) && (!type || i.type === type));
  return ok(items);
});
route('POST', '/api/op-status', async (_m, init) => {
  const { json } = await parseBody(init);
  const item = { id: `OPS-${Date.now()}`, months: new Array(12).fill(false), ...json } as (typeof mockDb.opStatusItems)[number];
  mockDb.opStatusItems.push(item);
  return ok(item, 201);
});
route('PATCH', '/api/op-status/:id/month', async (m, init) => {
  const item = mockDb.opStatusItems.find((i) => i.id === m.params.id);
  if (!item) return notFound();
  const { json } = await parseBody(init);
  const idx = Number(json.monthIndex);
  item.months = item.months.map((v, i) => (i === idx ? !v : v));
  return ok(item);
});
route('PATCH', '/api/op-status/:id', async (m, init) => {
  const item = mockDb.opStatusItems.find((i) => i.id === m.params.id);
  if (!item) return notFound();
  const { json } = await parseBody(init);
  Object.assign(item, json);
  return ok(item);
});
route('DELETE', '/api/op-status/:id', (m) => {
  const idx = mockDb.opStatusItems.findIndex((i) => i.id === m.params.id);
  if (idx === -1) return notFound();
  mockDb.opStatusItems.splice(idx, 1);
  return noContent();
});

// ---------------- RISK ----------------
function riskLevelOf(score: number): string {
  if (score >= 15) return 'CRITICAL';
  if (score >= 10) return 'HIGH';
  if (score >= 5) return 'MEDIUM';
  return 'LOW';
}
route('GET', '/api/risk', () => ok(mockDb.riskItems));
route('POST', '/api/risk', async (_m, init) => {
  const { json } = await parseBody(init);
  const likelihood = Number(json.likelihood ?? 3);
  const impact = Number(json.impact ?? 3);
  const riskScore = likelihood * impact;
  const item = { id: `RISK-${String(Date.now()).slice(-4)}`, status: 'In Progress', likelihood, impact, riskScore, level: riskLevelOf(riskScore), ...json } as (typeof mockDb.riskItems)[number];
  mockDb.riskItems.unshift(item);
  return ok(item, 201);
});
route('PATCH', '/api/risk/:id/status', async (m, init) => {
  const item = mockDb.riskItems.find((r) => r.id === m.params.id);
  if (!item) return notFound();
  const { json } = await parseBody(init);
  item.status = String(json.status);
  return ok(item);
});
route('PATCH', '/api/risk/:id', async (m, init) => {
  const item = mockDb.riskItems.find((r) => r.id === m.params.id);
  if (!item) return notFound();
  const { json } = await parseBody(init);
  Object.assign(item, json);
  if (json.likelihood !== undefined || json.impact !== undefined) {
    item.riskScore = item.likelihood * item.impact;
    item.level = riskLevelOf(item.riskScore);
  }
  return ok(item);
});
route('DELETE', '/api/risk/:id', (m) => {
  const idx = mockDb.riskItems.findIndex((r) => r.id === m.params.id);
  if (idx === -1) return notFound();
  mockDb.riskItems.splice(idx, 1);
  return noContent();
});

// ---------------- DPIA ----------------
route('GET', '/api/dpia', () => ok(mockDb.dpiaProjects));
route('POST', '/api/dpia', async (_m, init) => {
  const { json } = await parseBody(init);
  const item = { id: `DPIA-2026-${String(Date.now()).slice(-3)}`, status: '평가 진행 중', progress: 0, ...json } as (typeof mockDb.dpiaProjects)[number];
  mockDb.dpiaProjects.unshift(item);
  return ok(item, 201);
});
route('PATCH', '/api/dpia/:id', async (m, init) => {
  const item = mockDb.dpiaProjects.find((p) => p.id === m.params.id);
  if (!item) return notFound();
  const { json } = await parseBody(init);
  Object.assign(item, json);
  if (item.progress >= 100) item.date = today();
  return ok(item);
});
route('DELETE', '/api/dpia/:id', (m) => {
  const idx = mockDb.dpiaProjects.findIndex((p) => p.id === m.params.id);
  if (idx === -1) return notFound();
  mockDb.dpiaProjects.splice(idx, 1);
  return noContent();
});

// ---------------- TRAINING ----------------
route('GET', '/api/training', () => ok(mockDb.trainingCourses));
route('POST', '/api/training', async (_m, init) => {
  const { json } = await parseBody(init);
  const item = { id: `TRN-2026-${String(Date.now()).slice(-2)}`, completedCount: 0, status: '예정', ...json } as (typeof mockDb.trainingCourses)[number];
  mockDb.trainingCourses.unshift(item);
  return ok(item, 201);
});
route('PATCH', '/api/training/:id/progress', async (m, init) => {
  const item = mockDb.trainingCourses.find((c) => c.id === m.params.id);
  if (!item) return notFound();
  const { json } = await parseBody(init);
  item.completedCount = Number(json.completedCount);
  item.status = item.completedCount >= item.totalAssignees ? '완료' : item.completedCount > 0 ? '진행중' : '예정';
  return ok(item);
});
route('PATCH', '/api/training/:id', async (m, init) => {
  const item = mockDb.trainingCourses.find((c) => c.id === m.params.id);
  if (!item) return notFound();
  const { json } = await parseBody(init);
  Object.assign(item, json);
  return ok(item);
});
route('DELETE', '/api/training/:id', (m) => {
  const idx = mockDb.trainingCourses.findIndex((c) => c.id === m.params.id);
  if (idx === -1) return notFound();
  mockDb.trainingCourses.splice(idx, 1);
  mockDb.quizQuestions = mockDb.quizQuestions.filter((q) => q.courseId !== m.params.id);
  return noContent();
});
route('GET', '/api/training/:id/quiz', (m) => ok(mockDb.quizQuestions.filter((q) => q.courseId === m.params.id)));
route('POST', '/api/training/:id/quiz', async (m, init) => {
  const { json } = await parseBody(init);
  const item = { id: `quiz-${Date.now()}`, courseId: m.params.id, question: String(json.question ?? ''), choices: json.choices as string[], correctIndex: Number(json.correctIndex ?? 0) };
  mockDb.quizQuestions.push(item);
  return ok(item, 201);
});
route('DELETE', '/api/training/quiz/:questionId', (m) => {
  const idx = mockDb.quizQuestions.findIndex((q) => q.id === m.params.questionId);
  if (idx === -1) return notFound();
  mockDb.quizQuestions.splice(idx, 1);
  return noContent();
});

// ---------------- PHISHING ----------------
route('GET', '/api/phishing', () => ok(mockDb.phishingCampaigns));
route('POST', '/api/phishing', async (_m, init) => {
  const { json } = await parseBody(init);
  const item = { id: `PHISH-2026-${String(Date.now()).slice(-2)}`, openedCount: 0, clickedCount: 0, reportedCount: 0, status: '예정', ...json } as (typeof mockDb.phishingCampaigns)[number];
  mockDb.phishingCampaigns.unshift(item);
  return ok(item, 201);
});
route('PATCH', '/api/phishing/:id/results', async (m, init) => {
  const item = mockDb.phishingCampaigns.find((c) => c.id === m.params.id);
  if (!item) return notFound();
  const { json } = await parseBody(init);
  Object.assign(item, json);
  return ok(item);
});
route('PATCH', '/api/phishing/:id', async (m, init) => {
  const item = mockDb.phishingCampaigns.find((c) => c.id === m.params.id);
  if (!item) return notFound();
  const { json } = await parseBody(init);
  Object.assign(item, json);
  return ok(item);
});
route('DELETE', '/api/phishing/:id', (m) => {
  const idx = mockDb.phishingCampaigns.findIndex((c) => c.id === m.params.id);
  if (idx === -1) return notFound();
  mockDb.phishingCampaigns.splice(idx, 1);
  return noContent();
});

// ---------------- SETTINGS ----------------
route('GET', '/api/settings', () => ok(mockDb.settings));
route('PUT', '/api/settings', async (_m, init) => {
  const { json } = await parseBody(init);
  Object.assign(mockDb.settings, json);
  return ok(mockDb.settings);
});

// ---------------- ADMIN ----------------
route('GET', '/api/admin/users', () => ok(mockDb.adminUsers));
route('POST', '/api/admin/users', async (_m, init) => {
  const { json } = await parseBody(init);
  const item = { id: `user-${Date.now()}`, role: 'member' as const, status: 'approved' as const, createdAt: nowIso(), name: String(json.name ?? ''), email: String(json.email ?? '') };
  mockDb.adminUsers.unshift(item);
  return ok(item, 201);
});
route('PATCH', '/api/admin/users/:id', async (m, init) => {
  const item = mockDb.adminUsers.find((u) => u.id === m.params.id);
  if (!item) return notFound();
  const { json } = await parseBody(init);
  Object.assign(item, json);
  return ok(item);
});
route('DELETE', '/api/admin/users/:id', (m) => {
  if (m.params.id === demoUser.id) return badRequest('데모 관리자 계정은 삭제할 수 없습니다.');
  const idx = mockDb.adminUsers.findIndex((u) => u.id === m.params.id);
  if (idx === -1) return notFound();
  mockDb.adminUsers.splice(idx, 1);
  return noContent();
});
route('POST', '/api/admin/users/:id/approve', (m) => {
  const item = mockDb.adminUsers.find((u) => u.id === m.params.id);
  if (!item) return notFound();
  item.status = 'approved';
  return ok(item);
});
route('POST', '/api/admin/users/:id/reject', (m) => {
  const item = mockDb.adminUsers.find((u) => u.id === m.params.id);
  if (!item) return notFound();
  item.status = 'rejected';
  return ok(item);
});
route('POST', '/api/admin/users/:id/reset-password', () => ok({ user: null, message: '데모 모드 — 비밀번호는 실제로 변경되지 않습니다.' }));
route('GET', '/api/admin/password-resets', () => ok(mockDb.passwordResets));
route('POST', '/api/admin/password-resets/:id/resolve', (m) => {
  const item = mockDb.passwordResets.find((r) => r.id === m.params.id);
  if (!item) return notFound();
  item.status = 'resolved';
  item.resolvedAt = nowIso();
  return ok({ user: null });
});
route('GET', '/api/admin/audit-logs', () => ok([...mockDb.auditLogs].sort((a, b) => b.createdAt.localeCompare(a.createdAt))));

function matchRoute(method: string, pathname: string, search: string) {
  for (const r of routes) {
    if (r.method !== method) continue;
    const match = r.regex.exec(pathname);
    if (!match) continue;
    const params: Record<string, string> = {};
    r.keys.forEach((key, i) => { params[key] = decodeURIComponent(match[i + 1]); });
    return { handler: r.handler, params, searchParams: new URLSearchParams(search) };
  }
  return null;
}

export function installMockApi(): void {
  const realFetch = window.fetch.bind(window);

  window.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
    let pathname = url;
    let search = '';
    try {
      const parsed = new URL(url, window.location.origin);
      pathname = parsed.pathname;
      search = parsed.search;
    } catch {
      // relative path without a base — keep as-is
    }

    if (!pathname.startsWith('/api/')) {
      return realFetch(input, init);
    }

    const method = (init?.method || 'GET').toUpperCase();
    const matched = matchRoute(method, pathname, search);
    if (!matched) {
      console.warn(`[mock-api] No handler for ${method} ${pathname} — returning 404`);
      return notFound();
    }

    try {
      return await matched.handler({ params: matched.params, searchParams: matched.searchParams }, init);
    } catch (err) {
      console.error(`[mock-api] Handler for ${method} ${pathname} threw:`, err);
      return ok({ error: 'Mock API internal error' }, 500);
    }
  };
}
