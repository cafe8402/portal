import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import './db.js';
import { authRouter } from './routes/auth.js';
import { adminRouter } from './routes/admin.js';
import { vulnerabilitiesRouter } from './routes/vulnerabilities.js';
import { assetsRouter } from './routes/assets.js';
import { complianceRouter } from './routes/compliance.js';
import { noticesRouter } from './routes/notices.js';
import { boardNoticesRouter } from './routes/boardNotices.js';
import { committeeRouter } from './routes/committee.js';
import { secFindingsRouter } from './routes/secfindings.js';
import { secReviewsRouter } from './routes/secreviews.js';
import { secDocsRouter } from './routes/secdocs.js';
import { opStatusRouter } from './routes/opstatus.js';
import { riskRouter } from './routes/risk.js';
import { dpiaRouter } from './routes/dpia.js';
import { trainingRouter } from './routes/training.js';
import { phishingRouter } from './routes/phishing.js';
import { settingsRouter } from './routes/settings.js';
import { cceRouter } from './routes/cce.js';
import { dashboardRouter } from './routes/dashboard.js';
import { securityTrendsRouter } from './routes/securityTrends.js';

if (!process.env.JWT_SECRET) {
  console.warn('JWT_SECRET is not set — using an insecure development default. Set it in server/.env for real use.');
  process.env.JWT_SECRET = 'dev-only-insecure-secret';
}

const app = express();
app.use(cors({ origin: process.env.CORS_ORIGIN || true }));
app.use(express.json());

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

app.use('/api/auth', authRouter);
app.use('/api/admin', adminRouter);
app.use('/api/vulnerabilities', vulnerabilitiesRouter);
app.use('/api/assets', assetsRouter);
app.use('/api/compliance', complianceRouter);
app.use('/api/notices', noticesRouter);
app.use('/api/board-notices', boardNoticesRouter);
app.use('/api/committee', committeeRouter);
app.use('/api/sec-findings', secFindingsRouter);
app.use('/api/sec-reviews', secReviewsRouter);
app.use('/api/sec-docs', secDocsRouter);
app.use('/api/op-status', opStatusRouter);
app.use('/api/risk', riskRouter);
app.use('/api/dpia', dpiaRouter);
app.use('/api/training', trainingRouter);
app.use('/api/phishing', phishingRouter);
app.use('/api/settings', settingsRouter);
app.use('/api/cce', cceRouter);
app.use('/api/dashboard', dashboardRouter);
app.use('/api/security-trends', securityTrendsRouter);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

const port = Number(process.env.PORT) || 8080;
app.listen(port, () => {
  console.log(`KSecPortal API listening on http://localhost:${port}`);
});
