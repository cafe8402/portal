# vulnerabilities

**File:** `VulnerabilityView.tsx`
**Nav path:** `vulnerabilities` ("취약점 관리 (CVE)")
**Backend:** `server/routes/vulnerabilities.js` (`/api/vulnerabilities`)

CVE-style vulnerability register: list + filter, detail panel with status timeline and comments,
inline edit/delete, and a registration modal. All CRUD handlers (`handleAddVulnerability`,
`handleUpdateVulnerability`, `handleUpdateVulnerabilityStatus`, `handleDeleteVulnerability`,
`handleAddComment`) live in `src/App.tsx` and are passed down as props — this component itself holds
no fetch calls except what's passed in.
