# auth

Pre-login screens, rendered by `src/AuthGate.tsx` (not part of `NavPath` — these exist outside the
main authenticated `App.tsx` shell entirely).

- **`LoginView.tsx`** — email/password login (`POST /api/auth/login`)
- **`RegisterView.tsx`** — self-registration (`POST /api/auth/register`); every new account lands
  in `pending` status and needs an admin to approve it from `admin-settings` before it can log in.
  The master admin (`y0220.hong@samsung.com`, see `server/db.js`) is seeded automatically and is the
  only account that's `approved` from creation.
- **`ForgotPasswordView.tsx`** — files a password-reset *request* (`POST /api/auth/forgot-password`);
  it does not reset the password itself. An admin resolves the request from `admin-settings` by
  typing a new password directly (no auto-generated/emailed password).

`ThemeContext` (language/theme) is not available to these screens — they always render in Korean,
since `useTheme()`'s settings only load for a logged-in `user` (see `src/context/ThemeContext.tsx`).
