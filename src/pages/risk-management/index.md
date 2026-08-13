# risk-management

**File:** `RiskManagementView.tsx`
**Nav path:** `risk-management` — sidebar label "최신 보안 동향"
**Backend:** two unrelated route files feed this one page:
- `server/routes/securityTrends.js` (`/api/security-trends/news`) — the default "보안 뉴스·동향" subtab
- `server/routes/risk.js` (`/api/risk`, table `risk_register`) — the "위험 레지스터" subtab

Two subtabs, `activeTab: 'trends' | 'register'`:

1. **보안 뉴스·동향** (default) — `SecurityTrendsPanel` (defined in the same file), itself split into
   two nested sub-tabs:
   - **API 연동 (NVD)** — `ApiNewsPanel`. Fetches the last 7 days of published CVEs from NIST's public
     NVD API (`services.nvd.nist.gov`), proxied through the backend with a 15-minute in-memory cache
     to stay under NVD's unauthenticated rate limit. No API key required. If the backend can't reach
     NVD, it serves the last successful cached result if one exists, otherwise a 502.
   - **직접 등록** — `ManualNewsPanel`. Fully manual news: title/link/content typed in directly, full
     CRUD (`/api/security-trends/manual*`, table `manual_security_news`). Deliberately separate data
     source from the API feed above — not merged into one list.
2. **위험 레지스터** — the original risk register CRUD (likelihood × impact scoring, mitigation plan,
   status). Untouched from before — this used to be the entire page before the "보안 뉴스·동향" tab
   was added.

The page's own H1 now reads "최신 보안 동향" (previously "위험 관리 (Risk Management)") to match the
sidebar label — this was the last inconsistency between the nav rename and the page content;
resolved when the news tab was added.
