# secfinding

**File:** `SecFindingView.tsx`
**Nav path:** `secfinding` ("보안 결함사항") — lives in the **보안 운영** nav section (moved there
from 거버넌스 & 정책 by request; see `src/shared/components/Navigation.tsx`).
**Backend:** `server/routes/secfindings.js` (`/api/sec-findings`, table `sec_findings`)

Audit/pentest finding tracker (audit type, domain, risk, assignee, due date, status). Status values
are `'IN_PROGRESS'` / `'RESOLVED'` — the dashboard's `secFindingOpen` metric counts everything that
isn't `'RESOLVED'`.
