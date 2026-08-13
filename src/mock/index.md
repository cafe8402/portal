# src/mock

Fetch-intercepting mock backend, used only for public demo hosting (no real server available —
e.g. a static Vercel deploy from this repo). Not used in local development.

- **`mockData.ts`** — the in-memory seed dataset (`mockDb`), one array per resource, typed against
  `../types`. Mutated in place by `mockApi.ts` as the visitor clicks around; resets on page reload
  since nothing is persisted to disk. Also exports `demoUser` (the fake logged-in identity) and
  `securityTrendsNews` (a static stand-in for the real NVD API feed, since a static site can't proxy
  external APIs through a backend).
- **`mockApi.ts`** — `installMockApi()` replaces `window.fetch` with a router that matches every
  `/api/*` path used across the app (mirrors `server/routes/*.js` route-for-route, including the same
  "register specific literal paths like `/checklist-template` before the generic `/:id` route" ordering
  discipline — see `server/index.md`) and serves responses from `mockDb`. Anything outside `/api/*`
  (fonts, etc.) passes through to the real `fetch`.

## How it's activated

`src/main.tsx` calls `installMockApi()` and seeds a fake auth token only when
`import.meta.env.VITE_MOCK_API === 'true'`. That flag is set by **`.env.production`** at the repo
root (deliberately *not* gitignored — see the `!.env.production` line in `.gitignore` — since it
holds no secret, just a public build flag). Vite loads `.env.production` automatically during
`vite build`, so a Vercel deploy gets mock mode for free with zero dashboard configuration. Local
`npm run dev` runs in Vite's `development` mode and never loads `.env.production`, so it keeps
hitting the real Express backend in `server/` as normal.

`src/AuthGate.tsx` is also unconditionally bypassed (always renders `children`, no login screen) —
that change applies to *every* build, mock or not. Real auth was intentionally removed, not just
hidden behind the mock flag; re-enabling it means restoring the `user`/`loading` check and the
`LoginView`/`RegisterView`/`ForgotPasswordView` rendering that used to live there.

## Keeping this in sync

Every time a backend route or its request/response shape changes in `server/routes/*.js`, the
matching handler in `mockApi.ts` needs the same change or the mock build will silently drift from
what the real app expects. There's no automated check for this — it's manual.
