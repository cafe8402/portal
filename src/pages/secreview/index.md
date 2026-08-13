# secreview

**File:** `SecReviewView.tsx`
**Nav path:** `secreview` ("보안성 심의")
**Backend:** `server/routes/secreviews.js` (`/api/sec-reviews`, table `sec_reviews` +
`sec_review_checklist_template`)

Rebuilt around a real 4-stage workflow (this is the second major rebuild of this page — see git-less
history in memory if confused about an older 3-step-wizard-only version):

1. **사용자 신청** (`RequestWizard`, 2 steps) — 시스템 구분(일반/개인정보/대외), 시스템명, IP,
   클라우드/온프렘 여부, 신청자, optional 시스템 구성도 file upload, then a checklist step whose
   categories/items are pulled live from `GET /checklist-template` (not hardcoded). Submitted as
   `multipart/form-data` via `apiUpload` (`POST /api/sec-reviews`, `upload.single('diagram')`) because
   of the optional file. `status` starts at `REQUESTED`.
2. **담당자 검토** (`DetailModal`, shown when `status === 'REQUESTED'`) — reviewer writes a
   `reviewComment`; `PATCH /:id/review` moves `status` to `REVIEWING`, stamps `reviewedBy`/`reviewedAt`.
3. **후속조치** (optional, only offered when `status === 'REVIEWING'`) — note + optional file;
   `PATCH /:id/followup` (multipart) moves `status` to `FOLLOWUP`. Can be skipped entirely.
4. **결과 입력** (offered whenever `status` is `REVIEWING` or `FOLLOWUP`, i.e. skippable followup) —
   `finalResult: 'APPROVED' | 'CONDITIONAL' | 'REJECTED'` + optional note; `PATCH /:id/result` moves
   `status` to `COMPLETED`, stamps `completedBy`/`completedAt`.

The **관리** subtab (`ChecklistTemplateManager`) is full CRUD over `sec_review_checklist_template` —
add/edit/delete category+item pairs (category is free text, not an enum, so new categories like
"중앙관리" or "Network" can be added directly). This is what step 2 of the request wizard reads from;
there is no more hardcoded `DEFAULT_CHECKLIST` array anywhere.

**Superseded:** an earlier version of this page had a "관리" tab for uploading generic 시스템 구성도 /
체크리스트 *documents* into a `sec_review_documents` library table. That table and its `/documents*`
routes were removed — the corrected requirement was a per-request diagram upload (now on the review
itself) and an admin-editable checklist *template* (now `sec_review_checklist_template`), not a
document library. If you see references to `SecReviewDocument` anywhere, it's stale.

**Route-ordering gotcha (still applies):** `/checklist-template*` routes must stay registered before
`GET/DELETE '/:id'` in `secreviews.js`.
