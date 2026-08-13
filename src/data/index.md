# src/data

- **`mockData.ts`** — leftover from the original mock-data-only prototype, before the real
  Express/SQLite backend existed. Almost all of it is now dead (superseded by live API calls) except
  **`INITIAL_SBOM`**, which is still imported by `pages/asset-inventory/AssetView.tsx` for the SBOM
  subtab (there is no backend SBOM table/route — that subtab is still fully static). Don't assume
  anything else exported from this file is wired to the UI; check for an import before trusting it.
