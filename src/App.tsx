import React, { useEffect, useState } from 'react';
import { NavPath, Vulnerability, AssetItem, ComplianceControl } from './types';
import { INITIAL_SBOM } from './data/mockData';
import { apiFetch, apiUpload } from './api/client';
import { API_ENDPOINTS } from './api/endpoints';
import { useAuth } from './context/AuthContext';
import { useTheme, themeFilterStyle } from './context/ThemeContext';
import { Navigation } from './shared/components/Navigation';
import { Header } from './shared/components/Header';

import { DashboardView } from './pages/dashboard/DashboardView';
import { VulnerabilityView } from './pages/vulnerabilities/VulnerabilityView';
import { CceView } from './pages/cce/CceView';
import { AssetView } from './pages/asset-inventory/AssetView';
import { ComplianceView } from './pages/compliance/ComplianceView';
import { RiskManagementView } from './pages/risk-management/RiskManagementView';
import { DpiaView } from './pages/dpia/DpiaView';
import { AdminSettingsView } from './pages/admin-settings/AdminSettingsView';
import { NoticeView } from './pages/notice/NoticeView';
import { CommitteeView } from './pages/committee/CommitteeView';
import { SecFindingView } from './pages/secfinding/SecFindingView';
import { SecReviewView } from './pages/secreview/SecReviewView';
import { OpStatusView } from './pages/opstatus/OpStatusView';
import { SecDocView } from './pages/secdoc/SecDocView';
import { UiSettingsView } from './pages/settings/UiSettingsView';
import { TrainingView } from './pages/training/TrainingView';
import { PhishingView } from './pages/phishing/PhishingView';

export default function App() {
  const { logout } = useAuth();
  const { settings: themeSettings } = useTheme();
  const [currentNav, setCurrentNav] = useState<NavPath>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // App Data States (fetched from the backend API on mount)
  const [vulnerabilities, setVulnerabilities] = useState<Vulnerability[]>([]);
  const [assets, setAssets] = useState<AssetItem[]>([]);
  const [complianceControls, setComplianceControls] = useState<ComplianceControl[]>([]);
  const [isDataLoading, setIsDataLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [sbomComponents] = useState(INITIAL_SBOM);

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      apiFetch<Vulnerability[]>(API_ENDPOINTS.VULNERABILITIES.LIST),
      apiFetch<AssetItem[]>(API_ENDPOINTS.ASSETS.LIST),
      apiFetch<ComplianceControl[]>(API_ENDPOINTS.COMPLIANCE.CONTROLS)
    ])
      .then(([vulnData, assetData, complianceData]) => {
        if (cancelled) return;
        setVulnerabilities(vulnData);
        setAssets(assetData);
        setComplianceControls(complianceData);
      })
      .catch((err) => {
        if (!cancelled) setLoadError(err instanceof Error ? err.message : '데이터를 불러오지 못했습니다.');
      })
      .finally(() => {
        if (!cancelled) setIsDataLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Vulnerability Handlers
  const handleAddVulnerability = async (newVuln: Omit<Vulnerability, 'id' | 'timeline'>) => {
    const created = await apiFetch<Vulnerability>(API_ENDPOINTS.VULNERABILITIES.CREATE, {
      method: 'POST',
      body: JSON.stringify(newVuln)
    });
    setVulnerabilities((prev) => [created, ...prev]);
  };

  const handleAddComment = async (vulnId: string, text: string) => {
    const updated = await apiFetch<Vulnerability>(API_ENDPOINTS.VULNERABILITIES.COMMENTS(vulnId), {
      method: 'POST',
      body: JSON.stringify({ text })
    });
    setVulnerabilities((prev) => prev.map((v) => (v.id === vulnId ? updated : v)));
  };

  const handleUpdateVulnerabilityStatus = async (
    vulnId: string,
    status: Vulnerability['status']
  ) => {
    const updated = await apiFetch<Vulnerability>(API_ENDPOINTS.VULNERABILITIES.BY_ID(vulnId), {
      method: 'PATCH',
      body: JSON.stringify({ status })
    });
    setVulnerabilities((prev) => prev.map((v) => (v.id === vulnId ? updated : v)));
  };

  const handleUpdateVulnerability = async (
    vulnId: string,
    fields: Partial<Pick<Vulnerability, 'cveId' | 'cvssScore' | 'severity' | 'asset' | 'description' | 'assignee' | 'dueDate'>>
  ) => {
    const updated = await apiFetch<Vulnerability>(API_ENDPOINTS.VULNERABILITIES.UPDATE(vulnId), {
      method: 'PATCH',
      body: JSON.stringify(fields)
    });
    setVulnerabilities((prev) => prev.map((v) => (v.id === vulnId ? updated : v)));
  };

  const handleDeleteVulnerability = async (vulnId: string) => {
    await apiFetch(API_ENDPOINTS.VULNERABILITIES.DELETE(vulnId), { method: 'DELETE' });
    setVulnerabilities((prev) => prev.filter((v) => v.id !== vulnId));
  };

  // Asset Handlers
  const handleAddAsset = async (newAsset: Omit<AssetItem, 'id'>) => {
    const created = await apiFetch<AssetItem>(API_ENDPOINTS.ASSETS.CREATE, {
      method: 'POST',
      body: JSON.stringify(newAsset)
    });
    setAssets((prev) => [created, ...prev]);
  };

  const handleUpdateAsset = async (assetId: string, fields: Partial<Omit<AssetItem, 'id'>>) => {
    const updated = await apiFetch<AssetItem>(API_ENDPOINTS.ASSETS.UPDATE(assetId), {
      method: 'PATCH',
      body: JSON.stringify(fields)
    });
    setAssets((prev) => prev.map((a) => (a.id === assetId ? updated : a)));
  };

  const handleDeleteAsset = async (assetId: string) => {
    await apiFetch(API_ENDPOINTS.ASSETS.DELETE(assetId), { method: 'DELETE' });
    setAssets((prev) => prev.filter((a) => a.id !== assetId));
  };

  const reloadAssets = async () => {
    const data = await apiFetch<AssetItem[]>(API_ENDPOINTS.ASSETS.LIST);
    setAssets(data);
  };

  // Compliance Handlers
  const handleAddEvidenceLink = async (controlId: string, name: string, url: string) => {
    const updated = await apiFetch<ComplianceControl>(API_ENDPOINTS.COMPLIANCE.ADD_EVIDENCE(controlId), {
      method: 'POST',
      body: JSON.stringify({ name, type: 'link', url })
    });
    setComplianceControls((prev) => prev.map((item) => (item.id === controlId ? updated : item)));
  };

  const handleUploadEvidence = async (controlId: string, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const updated = await apiUpload<ComplianceControl>(API_ENDPOINTS.COMPLIANCE.UPLOAD_EVIDENCE(controlId), formData);
    setComplianceControls((prev) => prev.map((item) => (item.id === controlId ? updated : item)));
  };

  const handleAddComplianceControl = async (
    newControl: { domainId: '1' | '2' | '3'; subCategory: string; requirement: string; description: string; note?: string }
  ) => {
    const created = await apiFetch<ComplianceControl>(API_ENDPOINTS.COMPLIANCE.CREATE_CONTROL, {
      method: 'POST',
      body: JSON.stringify(newControl)
    });
    setComplianceControls((prev) => [...prev, created]);
  };

  const handleUpdateComplianceStatus = async (
    controlId: string,
    status: ComplianceControl['status']
  ) => {
    const updated = await apiFetch<ComplianceControl>(API_ENDPOINTS.COMPLIANCE.UPDATE_STATUS(controlId), {
      method: 'PATCH',
      body: JSON.stringify({ status })
    });
    setComplianceControls((prev) => prev.map((item) => (item.id === controlId ? updated : item)));
  };

  const handleUpdateComplianceControl = async (
    controlId: string,
    fields: { subCategory: string; requirement: string; description: string; note?: string }
  ) => {
    const updated = await apiFetch<ComplianceControl>(API_ENDPOINTS.COMPLIANCE.UPDATE_CONTROL(controlId), {
      method: 'PATCH',
      body: JSON.stringify(fields)
    });
    setComplianceControls((prev) => prev.map((item) => (item.id === controlId ? updated : item)));
  };

  const handleDeleteComplianceControl = async (controlId: string) => {
    await apiFetch(API_ENDPOINTS.COMPLIANCE.DELETE_CONTROL(controlId), { method: 'DELETE' });
    setComplianceControls((prev) => prev.filter((item) => item.id !== controlId));
  };

  const handleDeleteEvidence = async (controlId: string, evidenceId: number) => {
    await apiFetch(API_ENDPOINTS.COMPLIANCE.DELETE_EVIDENCE(evidenceId), { method: 'DELETE' });
    setComplianceControls((prev) => prev.map((item) =>
      item.id === controlId ? { ...item, evidenceFiles: item.evidenceFiles.filter((e) => e.id !== evidenceId) } : item
    ));
  };

  const reloadComplianceControls = async () => {
    const data = await apiFetch<ComplianceControl[]>(API_ENDPOINTS.COMPLIANCE.CONTROLS);
    setComplianceControls(data);
  };

  if (isDataLoading) {
    return (
      <div className="min-h-screen bg-[#F1F5F9] flex items-center justify-center">
        <span className="material-symbols-outlined text-blue-600 text-[32px] animate-spin">progress_activity</span>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="min-h-screen bg-[#F1F5F9] flex items-center justify-center p-6">
        <div className="max-w-sm text-center space-y-3">
          <p className="text-sm text-red-600 font-medium">데이터를 불러오지 못했습니다: {loadError}</p>
          <p className="text-xs text-slate-500">백엔드 서버(server/)가 실행 중인지 확인해주세요.</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen bg-[#F1F5F9] text-[#1E293B] flex flex-col font-sans antialiased selection:bg-blue-600/20 selection:text-blue-600"
      style={themeFilterStyle(themeSettings.theme)}
    >
      {/* Top Header */}
      <Header
        onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onLogout={logout}
      />

      {/* Main Container */}
      <div className="flex flex-1 pt-16">
        {/* Navigation Sidebar */}
        <Navigation
          currentPath={currentNav}
          onNavigate={(nav) => {
            setCurrentNav(nav);
            setIsMobileMenuOpen(false);
          }}
          isOpenMobile={isMobileMenuOpen}
          onCloseMobile={() => setIsMobileMenuOpen(false)}
        />

        {/* Dynamic Main View */}
        <main className="flex-1 lg:ml-[220px] min-w-0 transition-all p-6 lg:p-8">
          {currentNav === 'dashboard' && (
            <DashboardView onNavigate={setCurrentNav} />
          )}

          {currentNav === 'vulnerabilities' && (
            <VulnerabilityView
              vulnerabilities={vulnerabilities}
              onAddVulnerability={handleAddVulnerability}
              onAddComment={handleAddComment}
              onUpdateStatus={handleUpdateVulnerabilityStatus}
              onUpdateVulnerability={handleUpdateVulnerability}
              onDeleteVulnerability={handleDeleteVulnerability}
            />
          )}

          {currentNav === 'asset-inventory' && (
            <AssetView
              assets={assets}
              sbomComponents={sbomComponents}
              onAddAsset={handleAddAsset}
              onUpdateAsset={handleUpdateAsset}
              onDeleteAsset={handleDeleteAsset}
              onBulkImported={reloadAssets}
            />
          )}

          {currentNav === 'compliance' && (
            <ComplianceView
              controls={complianceControls}
              onAddEvidenceLink={handleAddEvidenceLink}
              onUploadEvidence={handleUploadEvidence}
              onAddControl={handleAddComplianceControl}
              onUpdateStatus={handleUpdateComplianceStatus}
              onUpdateControl={handleUpdateComplianceControl}
              onDeleteControl={handleDeleteComplianceControl}
              onDeleteEvidence={handleDeleteEvidence}
              onBulkImported={reloadComplianceControls}
            />
          )}

          {currentNav === 'cce' && <CceView />}

          {currentNav === 'risk-management' && <RiskManagementView />}

          {currentNav === 'dpia' && <DpiaView />}

          {currentNav === 'admin-settings' && <AdminSettingsView />}

          {currentNav === 'notice' && <NoticeView />}

          {currentNav === 'committee' && <CommitteeView />}

          {currentNav === 'secfinding' && <SecFindingView />}

          {currentNav === 'secreview' && <SecReviewView />}

          {currentNav === 'opstatus' && <OpStatusView />}

          {currentNav === 'secdoc' && <SecDocView />}

          {currentNav === 'settings' && <UiSettingsView />}

          {currentNav === 'training' && <TrainingView />}

          {currentNav === 'phishing' && <PhishingView />}
        </main>
      </div>
    </div>
  );
}
