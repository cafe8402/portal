# src/shared

Cross-page UI, as opposed to `src/pages/` (one screen each) or `src/context/` (React state, no
markup).

## components/

- **`Navigation.tsx`** — the left sidebar. Owns the nav section/item structure (which page belongs
  in which group, and in what order) — this is the file to edit for nav reordering/renaming, not
  `src/App.tsx`. Labels come from `useTheme().t()` (see `src/i18n/index.md`).
- **`Header.tsx`** — top bar: search box, notifications dropdown (static mock data, not
  backend-fetched), profile menu, logout. Mounts `ChangePasswordModal` on demand.
- **`ChangePasswordModal.tsx`** — self-service password change (`PATCH /api/auth/me/password`),
  separate from the admin-driven reset flow in `admin-settings`.
- **`BulkImportControl.tsx`** — the reusable "엑셀 템플릿 다운로드 + 엑셀 업로드" widget used by
  `cce`, `asset-inventory`, and `compliance`. Takes `templateUrl` / `uploadUrl` / `templateFilename`
  / `onImported` props — it has no knowledge of which module it's importing into, all module-specific
  validation happens server-side in the corresponding `POST /bulk` route.
