# settings

**File:** `UiSettingsView.tsx`
**Nav path:** `settings` ("UI 환경설정") — not to be confused with `admin-settings`.
**Backend:** `server/routes/settings.js` (`/api/settings`, table `user_settings`, per-user)

Theme picker (slate/dark/high-contrast, applied via CSS `filter` in
`themeFilterStyle()` in `src/context/ThemeContext.tsx`) and the **language toggle**
(한국어/English). Both apply immediately on click via `updateSettings()` — the "설정 저장" button
just re-persists the current in-memory state, it isn't required for the change to take visible
effect.

The language toggle drives `ThemeContext`'s `t(key)` function (see `src/i18n/index.md`). Only
`Navigation`, `Header`, this page, and the dashboard title are currently wired to `t()` — most page
content (this page's own module bodies) is still Korean-only by design; i18n coverage was
intentionally scoped to the persistent chrome, not every tab's content.
