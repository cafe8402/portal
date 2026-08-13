# opstatus

**File:** `OpStatusView.tsx`
**Nav path:** `opstatus` ("연간 운영현황")
**Backend:** `server/routes/opstatus.js` (`/api/op-status`, table `op_status_items`)

Annual operations checklist — each row is a recurring security task (e.g. "정보보호위원회 개최")
with a `months` field stored as a JSON-serialized array of 12 booleans (one per month), toggled via
`PATCH /:id/month`. The dashboard's `opStatusCompletionRate` metric sums checked months ÷ total
months across all rows for the *current* year only (`WHERE year = ?` in `dashboard.js`).
