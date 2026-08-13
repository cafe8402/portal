# src/i18n

- **`translations.ts`** — flat `Record<TranslationKey, {ko, en}>` dictionary. `ThemeContext.t(key)`
  looks values up here based on `settings.lang`.

**Coverage is intentionally partial**, not a bug: only the persistent chrome is wired up —
`Navigation` (all nav section/item labels), `Header` (search placeholder, notification strings,
profile menu), the `settings` page itself, and the dashboard title
(`t('dashboard_title')` in `pages/dashboard/DashboardView.tsx`). Individual module pages (CCE,
training, compliance, etc.) render Korean text directly and do **not** call `t()` — translating
every tab's full content was out of scope when this was built; if you're asked to extend i18n
coverage, add new keys here first, then wire `useTheme().t()` into the target component the same
way `UiSettingsView.tsx` does.
