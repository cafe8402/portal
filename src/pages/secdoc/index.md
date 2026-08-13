# secdoc

**File:** `SecDocView.tsx`
**Nav path:** `secdoc` ("보안 문서 관리")
**Backend:** `server/routes/secdocs.js` (`/api/sec-docs`, table `sec_docs`)

Security document/policy library (category, name, version, author) with real file upload/download
(`POST /:id → multipart`, `GET /:id/download`). Uses `apiUpload` / `downloadFile` from
`src/api/client.ts`. Same Korean-filename encoding fix as `compliance` applies here
(`server/uploadMiddleware.js`).
