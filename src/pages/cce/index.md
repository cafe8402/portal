# cce

**File:** `CceView.tsx`
**Nav path:** `cce` ("보안 설정 점검 (CCE)")
**Backend:** `server/routes/cce.js` (`/api/cce`)

Self-contained security configuration checklist module (unlike `vulnerabilities`, this page fetches
and manages its own state — no props from `App.tsx`). Supports category presets, inline detail
edit/delete, comment timeline, and **Excel bulk import** via
`../../shared/components/BulkImportControl.tsx` (`GET /api/cce/bulk/template`,
`POST /api/cce/bulk`).
