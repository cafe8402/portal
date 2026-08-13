# phishing

**File:** `PhishingView.tsx`
**Nav path:** `phishing` ("모의 악성메일 훈련")
**Backend:** `server/routes/phishing.js` (`/api/phishing`, table `phishing_campaigns`)

Phishing simulation campaign tracker (target/opened/clicked/reported counts). Editable via
`PATCH /:id` (campaign metadata) and `PATCH /:id/results` (the count fields). The dashboard's
`phishingLatestClickRate` metric looks at the single most-recent campaign by `sent_date`, not an
average across all campaigns.
