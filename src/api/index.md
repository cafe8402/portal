# src/api

Thin fetch wrapper — no axios, no react-query.

- **`client.ts`** — `apiFetch<T>(path, options)` (JSON in/out, attaches the JWT from
  `localStorage`, throws `ApiError` on non-2xx), `apiUpload<T>(path, formData, method='POST')`
  (multipart, used for file uploads and the Excel bulk-import endpoints), `downloadFile(path,
  filename)` (fetches a blob and triggers a browser download — used for evidence/doc downloads and
  the Excel template downloads).
- **`endpoints.ts`** — `API_ENDPOINTS`, one namespace per backend module (`CCE`, `ASSETS`,
  `COMPLIANCE`, `TRAINING`, …), mirroring `server/routes/*.js` one-to-one. If you add a backend
  route, add its URL here rather than inlining path strings in a page component.
