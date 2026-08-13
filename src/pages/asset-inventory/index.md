# asset-inventory

**File:** `AssetView.tsx`
**Nav path:** `asset-inventory` ("IT 자산 관리")
**Backend:** `server/routes/assets.js` (`/api/assets`)

Three subtabs: IT asset inventory (real CRUD, backed by props from `App.tsx`), SBOM management
(reads static `INITIAL_SBOM` from `../../data/mockData.ts` — not backend-fetched), and a snapshot
history tab (static mock content, not backend-fetched).

Has **Excel bulk import** for the inventory subtab via
`../../shared/components/BulkImportControl.tsx` (`GET /api/assets/bulk/template`,
`POST /api/assets/bulk`) — the `onBulkImported` prop triggers `App.tsx`'s `reloadAssets()`.
