# compliance

**File:** `ComplianceView.tsx`
**Nav path:** `compliance` ("ISMS-P 증적관리")
**Backend:** `server/routes/compliance.js` (`/api/compliance`)

ISMS-P control register grouped by domain (1=관리체계, 2=보호대책, 3=개인정보). Each control can
carry evidence: a link (`POST /controls/:id/evidence`) or a real uploaded file
(`POST /controls/:id/evidence/upload`, downloaded via `GET /evidence/:id/download` using the
`downloadFile()` helper in `src/api/client.ts`). All CRUD handlers live in `App.tsx`.

Has **Excel bulk import** for controls via `../../shared/components/BulkImportControl.tsx`
(`GET /api/compliance/controls/bulk/template`, `POST /api/compliance/controls/bulk`).

Uploaded evidence filenames go through the latin1→utf8 fix in `server/uploadMiddleware.js` — if a
Korean filename ever looks corrupted again, that's the first place to check, not this file.
