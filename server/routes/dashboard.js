import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth } from '../middleware/requireAuth.js';

export const dashboardRouter = Router();
dashboardRouter.use(requireAuth);

dashboardRouter.get('/summary', (_req, res) => {
  const vulns = db.prepare('SELECT * FROM vulnerabilities').all();
  const openVulns = vulns.filter((v) => v.status === 'Open' || v.status === 'In-Progress');
  const vulnBySeverity = { CRITICAL: 0, HIGH: 0, MEDIUM: 0, LOW: 0 };
  for (const v of vulns) vulnBySeverity[v.severity] = (vulnBySeverity[v.severity] || 0) + 1;

  const cceItems = db.prepare('SELECT * FROM cce_items').all();
  const cceWeak = cceItems.filter((c) => c.status === '취약');
  const cceByStatus = { 양호: 0, 취약: 0, 미점검: 0 };
  for (const c of cceItems) cceByStatus[c.status] = (cceByStatus[c.status] || 0) + 1;

  const controls = db.prepare('SELECT * FROM compliance_controls').all();
  const byDomain = {};
  for (const domainId of ['1', '2', '3']) {
    const domainControls = controls.filter((c) => c.domain_id === domainId);
    const applicable = domainControls.filter((c) => c.status !== '해당없음');
    const compliant = domainControls.filter((c) => c.status === '준수');
    byDomain[domainId] = applicable.length === 0 ? 100 : Math.round((compliant.length / applicable.length) * 100);
  }
  const applicableAll = controls.filter((c) => c.status !== '해당없음');
  const compliantAll = controls.filter((c) => c.status === '준수');
  const complianceScore = applicableAll.length === 0 ? 100 : Math.round((compliantAll.length / applicableAll.length) * 100);

  const risks = db.prepare('SELECT * FROM risk_register').all();
  const unmitigatedRisks = risks.filter((r) => r.status !== 'Mitigated');
  const hasCriticalOpen = openVulns.some((v) => v.severity === 'CRITICAL') || unmitigatedRisks.some((r) => r.level === 'CRITICAL') || cceWeak.some((c) => c.severity === 'CRITICAL');
  const hasHighOpen = openVulns.some((v) => v.severity === 'HIGH') || unmitigatedRisks.some((r) => r.level === 'HIGH') || cceWeak.some((c) => c.severity === 'HIGH');
  const riskLevel = hasCriticalOpen ? 'High' : hasHighOpen ? 'Medium' : 'Low';

  const committeeAgendas = db.prepare('SELECT * FROM committee_agendas').all();
  const secFindings = db.prepare('SELECT * FROM sec_findings').all();
  const secFindingOpenCount = secFindings.filter((f) => f.status !== 'RESOLVED').length;
  const secReviews = db.prepare('SELECT * FROM sec_reviews').all();
  const secReviewPendingCount = secReviews.filter((r) => r.status !== 'COMPLETED').length;
  const assetTotal = db.prepare('SELECT COUNT(*) AS n FROM assets').get().n;
  const secDocTotal = db.prepare('SELECT COUNT(*) AS n FROM sec_docs').get().n;

  const trainingCourses = db.prepare('SELECT * FROM training_courses').all();
  const trainingAvgCompletion = trainingCourses.length === 0 ? 0 : Math.round(
    trainingCourses.reduce((sum, c) => sum + (c.total_assignees === 0 ? 0 : (c.completed_count / c.total_assignees) * 100), 0) / trainingCourses.length
  );

  const phishingCampaigns = db.prepare('SELECT * FROM phishing_campaigns ORDER BY sent_date DESC').all();
  const latestPhishing = phishingCampaigns[0];
  const phishingLatestClickRate = !latestPhishing || latestPhishing.target_count === 0
    ? 0
    : Math.round((latestPhishing.clicked_count / latestPhishing.target_count) * 100);

  const dpiaProjects = db.prepare('SELECT * FROM dpia_projects').all();
  const dpiaInProgressCount = dpiaProjects.filter((d) => d.status !== '승인 완료').length;

  const currentYear = String(new Date().getFullYear());
  const opStatusItems = db.prepare('SELECT * FROM op_status_items WHERE year = ?').all(currentYear);
  let opStatusDone = 0;
  let opStatusTotal = 0;
  for (const item of opStatusItems) {
    const months = JSON.parse(item.months || '[]');
    opStatusDone += months.filter(Boolean).length;
    opStatusTotal += months.length;
  }
  const opStatusCompletionRate = opStatusTotal === 0 ? 0 : Math.round((opStatusDone / opStatusTotal) * 100);

  res.json({
    riskLevel,
    openVulnCount: openVulns.length,
    vulnBySeverity,
    cceWeakCount: cceWeak.length,
    cceTotalCount: cceItems.length,
    cceByStatus,
    complianceScore,
    complianceByDomain: byDomain,
    moduleCounts: {
      riskTotal: risks.length,
      committeeTotal: committeeAgendas.length,
      secFindingOpen: secFindingOpenCount,
      secReviewPending: secReviewPendingCount,
      assetTotal,
      secDocTotal,
      trainingAvgCompletion,
      phishingLatestClickRate,
      dpiaInProgress: dpiaInProgressCount,
      opStatusCompletionRate
    }
  });
});
