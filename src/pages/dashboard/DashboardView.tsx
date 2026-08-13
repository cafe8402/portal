import React, { useEffect, useState } from 'react';
import { NavPath, DashboardSummary } from '../../types';
import { apiFetch } from '../../api/client';
import { API_ENDPOINTS } from '../../api/endpoints';
import { useTheme } from '../../context/ThemeContext';

interface DashboardViewProps {
  onNavigate: (path: NavPath) => void;
}

const RISK_LEVEL_STYLE: Record<string, string> = {
  High: 'text-red-600',
  Medium: 'text-amber-600',
  Low: 'text-emerald-600'
};

const SEVERITY_COLOR: Record<string, string> = {
  CRITICAL: 'bg-red-600',
  HIGH: 'bg-orange-500',
  MEDIUM: 'bg-blue-400',
  LOW: 'bg-slate-300'
};

const CCE_COLOR: Record<string, string> = {
  양호: 'bg-emerald-500',
  취약: 'bg-red-500',
  미점검: 'bg-slate-300'
};

export const DashboardView: React.FC<DashboardViewProps> = ({ onNavigate }) => {
  const { t } = useTheme();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(true);

  const [isExporting, setIsExporting] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);

  useEffect(() => {
    apiFetch<DashboardSummary>(API_ENDPOINTS.DASHBOARD.SUMMARY)
      .then(setSummary)
      .finally(() => setSummaryLoading(false));
  }, []);

  const handleExportReport = () => {
    setIsExporting(true);
    setTimeout(() => {
      setIsExporting(false);
      setShowExportModal(true);
    }, 1000);
  };

  const maxSeverityCount = summary ? Math.max(1, ...(Object.values(summary.vulnBySeverity) as number[])) : 1;
  const maxCceCount = summary ? Math.max(1, ...(Object.values(summary.cceByStatus) as number[])) : 1;

  const mc = summary?.moduleCounts;
  const moduleCards: Array<{ path: NavPath; label: string; icon: string; value: string; hint: string }> = [
    {
      path: 'risk-management',
      label: '최신 보안 동향',
      icon: 'trending_up',
      value: `${mc?.riskTotal ?? 0}건`,
      hint: '등록된 항목'
    },
    {
      path: 'committee',
      label: '정보보호위원회',
      icon: 'groups',
      value: `${mc?.committeeTotal ?? 0}건`,
      hint: '심의 안건'
    },
    {
      path: 'secfinding',
      label: '보안 결함사항',
      icon: 'find_in_page',
      value: `${mc?.secFindingOpen ?? 0}건`,
      hint: '조치 진행중'
    },
    {
      path: 'secreview',
      label: '보안성 심의',
      icon: 'rate_review',
      value: `${mc?.secReviewPending ?? 0}건`,
      hint: '심의 대기중'
    },
    {
      path: 'opstatus',
      label: '연간 운영현황',
      icon: 'analytics',
      value: `${mc?.opStatusCompletionRate ?? 0}%`,
      hint: '연간 이행률'
    },
    {
      path: 'asset-inventory',
      label: 'IT 자산 관리',
      icon: 'inventory',
      value: `${mc?.assetTotal ?? 0}건`,
      hint: '전체 자산'
    },
    {
      path: 'training',
      label: '보안 교육 & 퀴즈',
      icon: 'school',
      value: `${mc?.trainingAvgCompletion ?? 0}%`,
      hint: '평균 이수율'
    },
    {
      path: 'phishing',
      label: '모의 악성메일 훈련',
      icon: 'mark_email_unread',
      value: `${mc?.phishingLatestClickRate ?? 0}%`,
      hint: '최근 클릭률'
    },
    {
      path: 'dpia',
      label: '개인정보영향평가',
      icon: 'privacy_tip',
      value: `${mc?.dpiaInProgress ?? 0}건`,
      hint: '평가 진행중'
    },
    {
      path: 'secdoc',
      label: '보안 문서 관리',
      icon: 'folder_shared',
      value: `${mc?.secDocTotal ?? 0}건`,
      hint: '등록된 문서'
    }
  ];

  return (
    <div className="flex flex-col w-full pb-8">
      {/* Header Summary Section */}
      <section className="flex flex-col gap-4 mb-6 mt-2 px-4 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between w-full border-b border-slate-200 pb-4 gap-4">
          <div>
            <h1 className="text-2xl text-slate-800 font-bold">
              {t('dashboard_title')}
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Real-time Information Security Operations & Governance
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleExportReport}
              disabled={isExporting}
              className="bg-slate-100 text-slate-700 hover:bg-slate-200 px-4 py-2 rounded-lg font-mono text-xs transition-colors flex items-center gap-2 border border-slate-200 font-medium cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">
                {isExporting ? 'sync' : 'download'}
              </span>
              {isExporting ? 'Exporting...' : 'Export Report'}
            </button>
          </div>
        </div>

        {/* KPI Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 w-full">
          {/* Risk Level Card */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between group hover:shadow-md transition-shadow relative overflow-hidden">
            <div className="flex justify-between items-start z-10">
              <h3 className="text-[11px] text-slate-500 uppercase tracking-wider font-bold">
                종합 위험 수준
              </h3>
              <span className="material-symbols-outlined text-red-600 bg-red-100 p-2 rounded-full text-[18px]">
                warning
              </span>
            </div>
            <div className="mt-4 z-10">
              <div className={`text-3xl font-extrabold ${RISK_LEVEL_STYLE[summary?.riskLevel ?? 'Low']}`}>
                {summaryLoading ? '...' : summary?.riskLevel}
              </div>
              <p className="text-xs text-slate-400 mt-1">
                실제 취약점·위험·CCE 데이터 기반 산정
              </p>
            </div>
          </div>

          {/* Open Vulnerabilities Card */}
          <div
            onClick={() => onNavigate('vulnerabilities')}
            className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between group hover:shadow-md transition-shadow relative overflow-hidden cursor-pointer"
          >
            <div className="flex justify-between items-start z-10">
              <h3 className="text-[11px] text-slate-500 uppercase tracking-wider font-bold">
                미조치 취약점
              </h3>
              <span className="material-symbols-outlined text-blue-600 bg-blue-100 p-2 rounded-full text-[18px]">
                security
              </span>
            </div>
            <div className="mt-4 z-10">
              <div className="text-3xl text-slate-800 flex items-baseline gap-2 font-bold">
                {summaryLoading ? '...' : summary?.openVulnCount} <span className="text-sm text-blue-600 font-bold">CVEs</span>
              </div>
              <div className="w-full bg-slate-100 h-1.5 rounded-full mt-3 overflow-hidden flex">
                <div className="bg-red-500 h-full rounded-full" style={{ width: `${((summary?.vulnBySeverity.CRITICAL ?? 0) / maxSeverityCount) * 100}%` }} />
                <div className="bg-blue-500 h-full ml-1 rounded-full" style={{ width: `${((summary?.vulnBySeverity.HIGH ?? 0) / maxSeverityCount) * 100}%` }} />
              </div>
            </div>
          </div>

          {/* CCE Weak Items Card */}
          <div
            onClick={() => onNavigate('cce')}
            className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between group hover:shadow-md transition-shadow relative overflow-hidden cursor-pointer"
          >
            <div className="flex justify-between items-start z-10">
              <h3 className="text-[11px] text-slate-500 uppercase tracking-wider font-bold">
                CCE 취약 항목
              </h3>
              <span className="material-symbols-outlined text-orange-600 bg-orange-100 p-2 rounded-full text-[18px]">
                checklist
              </span>
            </div>
            <div className="mt-4 z-10 flex items-center justify-between w-full">
              <div className="text-3xl text-slate-800 font-bold">{summaryLoading ? '...' : summary?.cceWeakCount}</div>
              <div className="text-xs text-slate-400 font-mono">
                전체 {summaryLoading ? '...' : summary?.cceTotalCount}건 중
              </div>
            </div>
          </div>

          {/* Compliance Score Card */}
          <div
            onClick={() => onNavigate('compliance')}
            className="bg-blue-600 text-white p-5 rounded-xl shadow-sm hover:bg-blue-700 transition-colors flex flex-col justify-between relative overflow-hidden group cursor-pointer"
          >
            <div className="flex justify-between items-start z-10">
              <h3 className="text-[11px] text-white/80 uppercase tracking-wider font-bold">
                컴플라이언스 점수
              </h3>
              <span className="material-symbols-outlined text-white text-[20px]">
                verified_user
              </span>
            </div>
            <div className="mt-4 z-10">
              <div className="text-3xl font-extrabold">{summaryLoading ? '...' : `${summary?.complianceScore}%`}</div>
              <p className="text-xs text-white/80 mt-1 font-mono">
                ISMS-P Readiness
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Security Status Summary */}
      <section className="px-4 lg:px-8 w-full mb-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h2 className="text-base text-slate-800 font-bold mb-5">보안 현황 요약</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Vulnerability severity */}
            <div>
              <h3 className="text-[11px] text-slate-500 uppercase tracking-wider font-bold mb-3">취약점 심각도</h3>
              <div className="space-y-2.5">
                {(['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'] as const).map((sev) => {
                  const count = summary?.vulnBySeverity[sev] ?? 0;
                  return (
                    <div key={sev} className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-slate-500 w-16 shrink-0">{sev}</span>
                      <div className="flex-1 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div className={`${SEVERITY_COLOR[sev]} h-full rounded-full`} style={{ width: `${(count / maxSeverityCount) * 100}%` }} />
                      </div>
                      <span className="text-xs font-mono font-bold text-slate-700 w-5 text-right">{count}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* CCE status */}
            <div>
              <h3 className="text-[11px] text-slate-500 uppercase tracking-wider font-bold mb-3">CCE 점검 현황</h3>
              <div className="space-y-2.5">
                {(['양호', '취약', '미점검'] as const).map((status) => {
                  const count = summary?.cceByStatus[status] ?? 0;
                  return (
                    <div key={status} className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-slate-500 w-16 shrink-0">{status}</span>
                      <div className="flex-1 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div className={`${CCE_COLOR[status]} h-full rounded-full`} style={{ width: `${(count / maxCceCount) * 100}%` }} />
                      </div>
                      <span className="text-xs font-mono font-bold text-slate-700 w-5 text-right">{count}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ISMS-P domain progress */}
            <div>
              <h3 className="text-[11px] text-slate-500 uppercase tracking-wider font-bold mb-3">ISMS-P 도메인별 이행률</h3>
              <div className="space-y-2.5">
                {[
                  { key: '1' as const, label: '관리체계' },
                  { key: '2' as const, label: '보호대책' },
                  { key: '3' as const, label: '개인정보' }
                ].map((d) => {
                  const pct = summary?.complianceByDomain[d.key] ?? 0;
                  const color = pct >= 80 ? 'bg-blue-600' : pct >= 60 ? 'bg-blue-500' : 'bg-red-500';
                  return (
                    <div key={d.key} className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-slate-500 w-16 shrink-0">{d.label}</span>
                      <div className="flex-1 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div className={`${color} h-full rounded-full`} style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-xs font-mono font-bold text-slate-700 w-9 text-right">{pct}%</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Module Overview Grid */}
      <section className="px-4 lg:px-8 w-full">
        <h2 className="text-base text-slate-800 font-bold mb-4">전체 모듈 현황 한눈에 보기</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {moduleCards.map((card) => (
            <button
              key={card.path}
              onClick={() => onNavigate(card.path)}
              className="text-left bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-blue-300 transition-all cursor-pointer flex flex-col gap-2"
            >
              <span className="material-symbols-outlined text-blue-600 bg-blue-50 p-1.5 rounded-lg text-[18px] w-fit">
                {card.icon}
              </span>
              <div className="text-xl text-slate-800 font-bold">
                {summaryLoading ? '...' : card.value}
              </div>
              <div className="text-[11px] text-slate-400 font-mono -mt-1.5">{card.hint}</div>
              <div className="text-xs text-slate-600 font-bold mt-0.5 truncate">{card.label}</div>
            </button>
          ))}
        </div>
      </section>

      {/* Export Report Modal */}
      {showExportModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-md w-full p-6 text-center">
            <span className="material-symbols-outlined text-[48px] text-blue-600 mb-2">
              task_alt
            </span>
            <h3 className="text-lg text-slate-800 font-bold">
              KSecPortal 보안 보고서 생성 완료
            </h3>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              종합 위험 수준 {summary?.riskLevel}, 미조치 취약점 {summary?.openVulnCount}건, ISMS-P 이행율 {summary?.complianceScore}% 요약 보고서가 생성되었습니다.
            </p>
            <div className="mt-5 flex justify-center gap-3">
              <button
                onClick={() => setShowExportModal(false)}
                className="bg-blue-600 text-white px-5 py-2 rounded-lg font-mono text-xs hover:bg-blue-700 font-bold"
              >
                보고서 다운로드 (PDF / JSON)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
