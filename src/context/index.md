# src/context

Two React Contexts, both mounted near the app root (see `src/main.tsx`).

- **`AuthContext.tsx`** — current user, `login()`/`logout()`/`register()`, JWT token persisted in
  `localStorage` (see `getToken`/`setToken` in `src/api/client.ts`). `src/AuthGate.tsx` reads
  `useAuth().user` to decide between the `pages/auth/*` screens and the real app shell.
- **`ThemeContext.tsx`** — per-user UI preferences (`theme`, `density`, `lang`), fetched from
  `GET /api/settings` on login and persisted via `PUT /api/settings`. Also exposes:
  - `themeFilterStyle(theme)` — the CSS `filter` trick used for dark/high-contrast modes (no real
    dark-mode stylesheet, just `invert()`/`hue-rotate()`/`contrast()` on the root div in `App.tsx`).
  - `t(key: TranslationKey)` — the i18n lookup, reads `settings.lang` and looks up
    `src/i18n/translations.ts`. See `src/i18n/index.md` for which components actually use it.

Settings (and therefore `t()`) fall back to Korean defaults when there's no logged-in user — the
`pages/auth/*` screens can't be translated through this mechanism.
