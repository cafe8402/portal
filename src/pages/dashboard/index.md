# dashboard

**File:** `DashboardView.tsx`
**Nav path:** `dashboard` (landing page after login)
**Backend:** `GET /api/dashboard/summary` → `server/routes/dashboard.js`

Aggregate landing page. Shows 4 top KPI cards (risk level, open vulnerabilities, weak CCE items,
compliance score — computed server-side in `dashboard.js`), a "보안 현황 요약" panel (vuln severity /
CCE status / ISMS-P domain breakdown), and a 10-card "전체 모듈 현황" grid that surfaces one quick
stat per other module (`DashboardSummary.moduleCounts` in `src/types.ts`) and navigates via the
`onNavigate: (path: NavPath) => void` prop passed down from `App.tsx`.

No local CRUD — this page only reads `/api/dashboard/summary`. If you need to change what a module's
summary number means, edit the aggregation in `server/routes/dashboard.js`, not this file.

Does **not** show the KRCERT notice feed or the SAST scan demo — both were removed by request; the
KRCERT feed (`SecurityNotice[]` / `GET /api/notices`) is unused by the frontend now but the backend
route still exists.
