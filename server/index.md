# server/

Node.js + Express + `node:sqlite` backend (no ORM, no bcrypt/multer-alternative dependencies beyond
what's listed below). Entry point is `index.js`, which just mounts every router in `routes/` under
its `/api/*` prefix and starts listening on `PORT` (default 8080, see `.env`).

Frontend counterpart: `../src/pages/index.md`. Every route file below maps 1:1 to exactly one
frontend page folder unless noted.

## Top-level files

| File | Purpose |
|---|---|
| `db.js` | Schema (`CREATE TABLE IF NOT EXISTS …`) + seed data for every table, plus `MASTER_ADMIN_EMAIL`. **Important:** `CREATE TABLE IF NOT EXISTS` does not add columns to an already-existing table — if you add a column to a table here, existing dev databases won't pick it up until `server/data/ksecportal.db` is deleted and the server restarted so it reseeds. This has caused real 500 errors before (`no such column: description` on `training_courses`). |
| `auth-utils.js` | `hashPassword()`/`verifyPassword()` — scrypt-based, no bcrypt dependency. |
| `audit.js` | `logAudit(req, action, entityType, entityId, detail)` — called from nearly every mutating route; backs the `admin-settings` audit log tab. |
| `uploadMiddleware.js` | `multer` config. `upload` = disk storage (persisted files: evidence, sec docs). `memoryUpload` = memory storage (disposable parse-only files: Excel bulk-import uploads). Both apply `fixFilenameEncoding()` in `fileFilter` to fix Korean filenames that `busboy`/`multer` otherwise mangle (they decode the multipart filename header as latin1 by default even though the actual bytes are UTF-8). |
| `excel.js` | `parseXlsxToObjects()` / `buildXlsxTemplate()`, built on `exceljs` (chosen over the `xlsx`/SheetJS package, which has an unpatched high-severity prototype-pollution/ReDoS CVE). Backs the bulk-import feature in `cce.js`, `assets.js`, `compliance.js`. |
| `middleware/requireAuth.js` | JWT check, populates `req.user`. |
| `middleware/requireAdmin.js` | Additional role check for `routes/admin.js`. |

## routes/ ↔ frontend page

| Route file | Mount | Frontend page |
|---|---|---|
| `auth.js` | `/api/auth` | `src/pages/auth/*` |
| `admin.js` | `/api/admin` | `src/pages/admin-settings` |
| `vulnerabilities.js` | `/api/vulnerabilities` | `src/pages/vulnerabilities` |
| `assets.js` | `/api/assets` | `src/pages/asset-inventory` (+ Excel bulk import) |
| `compliance.js` | `/api/compliance` | `src/pages/compliance` (+ Excel bulk import) |
| `notices.js` | `/api/notices` | *unused* — was the KRCERT feed on the dashboard; removed from frontend, route still live |
| `boardNotices.js` | `/api/board-notices` | `src/pages/notice` |
| `committee.js` | `/api/committee` | `src/pages/committee` |
| `secfindings.js` | `/api/sec-findings` | `src/pages/secfinding` |
| `secreviews.js` | `/api/sec-reviews` | `src/pages/secreview` |
| `secdocs.js` | `/api/sec-docs` | `src/pages/secdoc` |
| `opstatus.js` | `/api/op-status` | `src/pages/opstatus` |
| `risk.js` | `/api/risk` | `src/pages/risk-management` (nav label "최신 보안 동향") |
| `dpia.js` | `/api/dpia` | `src/pages/dpia` |
| `training.js` | `/api/training` | `src/pages/training` |
| `phishing.js` | `/api/phishing` | `src/pages/phishing` |
| `settings.js` | `/api/settings` | `src/context/ThemeContext.tsx` (per-user theme/lang, not a page) |
| `cce.js` | `/api/cce` | `src/pages/cce` (+ Excel bulk import) |
| `dashboard.js` | `/api/dashboard` | `src/pages/dashboard` — aggregates almost every table above into one summary payload |
| `securityTrends.js` | `/api/security-trends` | `src/pages/risk-management` ("보안 뉴스·동향" subtab) — proxies NIST's public NVD CVE API with a 15-min in-memory cache, no API key needed |

`secreviews.js` runs a 4-stage workflow (신청 → 검토의견 → 후속조치[optional] → 결과) — see
`src/pages/secreview/index.md` for the full stage breakdown. It also exposes `/checklist-template*`
sub-routes (table `sec_review_checklist_template`) for the page's "관리" subtab, an admin-editable
checklist template used when building new requests. Those routes are deliberately registered
*before* `GET/DELETE '/:id'` in that file; don't reorder them. An earlier `sec_review_documents`
table/route set (generic diagram/checklist document library) was removed after the workflow was
corrected — diagrams are now per-request uploads on `sec_reviews` itself.

## Not part of the running app

The project root also contains `backend/` (a Java/Gradle skeleton), `db/` (SQL init scripts for a
different DB setup), `nginx/`, `assets/`, `release/`, and `docs/` — these are leftovers from the
original template this project was scaffolded from (github.com/monosun/ksecportal) and are **not**
referenced by `package.json` or anything in `server/`. The real backend is this folder; the real
frontend is `../src/`. See `../index.md` for the full picture.
