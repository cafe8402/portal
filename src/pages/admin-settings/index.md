# admin-settings

**File:** `AdminSettingsView.tsx`
**Nav path:** `admin-settings` ("관리자")
**Backend:** `server/routes/admin.js` (`/api/admin/*`) — requires `requireAdmin` middleware

Admin-only console: pending user approvals, direct account creation, password reset (admin sets the
new password directly — no random-password emailing), and the audit log viewer
(`GET /api/admin/audit-logs`, populated by `server/audit.js`'s `logAudit()` calls sprinkled through
every mutating route).

The master admin account is hardcoded to `y0220.hong@samsung.com` — see `MASTER_ADMIN_EMAIL` in
`server/db.js`. Self-registration always lands in `pending` status and needs an admin to approve it
here before the user can log in.

User rows also support edit (name/email/role/status via `EditUserModal`, `PATCH /api/admin/users/:id`)
and delete (`DELETE /api/admin/users/:id`). Both are blocked server-side for the master admin account,
and delete is additionally blocked for whichever account is currently logged in (checked against
`req.user.sub` in `admin.js`) — the frontend hides those buttons for the same two cases rather than
just relying on the 400 response, but the real guard is server-side.
