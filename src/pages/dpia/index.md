# dpia

**File:** `DpiaView.tsx`
**Nav path:** `dpia` ("개인정보영향평가")
**Backend:** `server/routes/dpia.js` (`/api/dpia`, table `dpia_projects`)

Privacy Impact Assessment project tracker (title, target data subject count, data items, progress
%, status). Self-contained. Status values in seed data: `'승인 완료'` / `'평가 진행 중'` — the
dashboard's `dpiaInProgress` metric counts everything that isn't `'승인 완료'`.
