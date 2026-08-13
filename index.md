# KSecPortal — project index

Korean information-security governance portal (정보보호포털). This file is the entry point for
navigating the codebase — start here, then follow the links into whichever area matches the task at
hand rather than reading everything.

**`README.md` is stale** — it's inherited AI-Studio-template boilerplate (mentions a `GEMINI_API_KEY`
that this app doesn't use) and does not describe how this project actually runs. Use this file
instead.

## What's actually live

Two processes, started/stopped together via `start-server.bat` / `stop-server.bat` (Windows,
detached background processes with PID files — see those two files if you need to change how they
launch):

- **Frontend** — Vite + React + TypeScript, `src/`, served on `http://localhost:3001`
  (`npm run dev`). Entry: `src/main.tsx` → `src/App.tsx`. Page-by-page breakdown:
  **[src/pages/index.md](src/pages/index.md)**.
- **Backend** — Node.js + Express + `node:sqlite` (zero-ORM), `server/`, served on
  `http://localhost:8080` (`npm run server`, or `npm run dev:all` for both at once). Route-by-route
  breakdown: **[server/index.md](server/index.md)**.

No build step links them beyond HTTP — the frontend calls `/api/*` and Vite proxies/CORS handles the
rest (see `CORS_ORIGIN` in `server/.env`).

**Login is currently disabled** (`src/AuthGate.tsx` always renders its children, no gate) and
**production builds (`vite build`, e.g. Vercel) run against a fully mocked backend**, not the real
one — see **[src/mock/index.md](src/mock/index.md)**. This repo is currently configured for public
demo hosting, not for a real deployment with real auth/data. Local `npm run dev` is unaffected and
still talks to the real backend in `server/`.

## Not live — do not read these expecting them to affect the running app

`backend/` (Java/Gradle), `db/` (SQL init scripts), `nginx/`, `assets/`, `release/`, `docs/` are all
leftovers from the original scaffold (github.com/monosun/ksecportal) this project started from. None
of them are referenced by `package.json` or by anything under `server/`. If a task mentions "the
backend" or "the database," it means `server/` and `server/db.js` — not these folders.

## Frontend structure (`src/`)

| Folder | What's in it | Docs |
|---|---|---|
| `pages/` | One folder per screen/tab (Dashboard, CCE, Compliance, …) | [src/pages/index.md](src/pages/index.md) |
| `shared/components/` | Cross-page chrome: Navigation, Header, modals, the Excel bulk-import widget | [src/shared/index.md](src/shared/index.md) |
| `context/` | `AuthContext` (login/session), `ThemeContext` (theme + language + `t()`) | [src/context/index.md](src/context/index.md) |
| `api/` | `apiFetch`/`apiUpload`/`downloadFile` + the `API_ENDPOINTS` URL map | [src/api/index.md](src/api/index.md) |
| `i18n/` | Korean/English translation dictionary (chrome-only coverage, not full-app) | [src/i18n/index.md](src/i18n/index.md) |
| `data/` | Mostly-dead mock data; only `INITIAL_SBOM` is still used | [src/data/index.md](src/data/index.md) |
| `mock/` | Fetch-intercepting mock backend for demo hosting (production builds only) | [src/mock/index.md](src/mock/index.md) |
| `types.ts` | All shared TS types/interfaces, including `NavPath` (the page-routing enum) | — |
| `App.tsx` | Authenticated app shell: header + sidebar + `currentNav` switch rendering one page from `pages/` | — |
| `AuthGate.tsx` | Currently disabled — always renders `children` directly, no login screen | — |

## Backend structure (`server/`)

See **[server/index.md](server/index.md)** for the full route-by-route table. Summary: `db.js`
(schema + seed), `index.js` (mounts every router), `routes/*.js` (one file per module, 1:1 with a
frontend page folder), plus `audit.js`, `uploadMiddleware.js`, `excel.js`, and `middleware/`.

## Conventions worth knowing before editing

- No router library on the frontend — navigation is a `currentNav: NavPath` string in `App.tsx`
  matched against each page with `{currentNav === 'x' && <XView />}`. To add a page: add the value to
  `NavPath` in `types.ts`, add a folder+component under `pages/`, add a nav entry in
  `shared/components/Navigation.tsx`, and add the render line in `App.tsx`.
- SQLite schema changes need a DB reset to take effect on an existing dev database — see the note in
  `server/index.md` under `db.js`.
- Password hashing is scrypt-based (`server/auth-utils.js`), not bcrypt — no native bcrypt
  dependency to build.
- Excel import/export uses `exceljs`, not the `xlsx`/SheetJS package (security reasons, see
  `server/index.md`).
- Only the persistent chrome (nav/header/dashboard-title/settings-page) is translated via i18n —
  most module page content is Korean-only. See `src/i18n/index.md` before assuming a string is
  translatable.
