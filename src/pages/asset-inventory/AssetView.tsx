import React, { useState } from 'react';
import { AssetItem, SbomComponent } from '../../types';
import { API_ENDPOINTS } from '../../api/endpoints';
import { BulkImportControl } from '../../shared/components/BulkImportControl';

interface AssetViewProps {
  assets: AssetItem[];
  sbomComponents: SbomComponent[];
  onAddAsset: (asset: Omit<AssetItem, 'id'>) => void;
  onUpdateAsset: (assetId: string, fields: Partial<Omit<AssetItem, 'id'>>) => Promise<void>;
  onDeleteAsset: (assetId: string) => Promise<void>;
  onBulkImported: () => void;
}

export const AssetView: React.FC<AssetViewProps> = ({
  assets,
  sbomComponents,
  onAddAsset,
  onUpdateAsset,
  onDeleteAsset,
  onBulkImported
}) => {
  const [activeTab, setActiveTab] = useState<'inventory' | 'sbom' | 'snapshot'>('inventory');
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [envFilter, setEnvFilter] = useState('');
  const [criticalityFilter, setCriticalityFilter] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  // Form State
  const [newName, setNewName] = useState('');
  const [newDetail, setNewDetail] = useState('');
  const [newType, setNewType] = useState<AssetItem['type']>('Server');
  const [newCriticality, setNewCriticality] = useState<AssetItem['criticality']>('High');
  const [newManager, setNewManager] = useState('Alex Security');
  const [newEnvironment, setNewEnvironment] = useState<AssetItem['environment']>('Production');

  const filteredAssets = assets.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.ipOrDetail.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.manager.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = !typeFilter || item.type === typeFilter;
    const matchesEnv = !envFilter || item.environment === envFilter;
    const matchesCriticality = !criticalityFilter || item.criticality === criticalityFilter;

    return matchesSearch && matchesType && matchesEnv && matchesCriticality;
  });

  const handleRegisterAsset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    onAddAsset({
      name: newName.trim(),
      ipOrDetail: newDetail || '10.0.8.20',
      type: newType,
      criticality: newCriticality,
      manager: newManager,
      status: 'Active',
      lastCheck: 'Just now',
      environment: newEnvironment,
      vendor: 'Internal'
    });

    setNewName('');
    setNewDetail('');
    setShowAddModal(false);
  };

  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [editingAsset, setEditingAsset] = useState<AssetItem | null>(null);
  const [editName, setEditName] = useState('');
  const [editDetail, setEditDetail] = useState('');
  const [editType, setEditType] = useState<AssetItem['type']>('Server');
  const [editCriticality, setEditCriticality] = useState<AssetItem['criticality']>('High');
  const [editManager, setEditManager] = useState('');
  const [editStatus, setEditStatus] = useState<AssetItem['status']>('Active');
  const [editEnvironment, setEditEnvironment] = useState<AssetItem['environment']>('Production');
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const openEditModal = (asset: AssetItem) => {
    setEditingAsset(asset);
    setEditName(asset.name);
    setEditDetail(asset.ipOrDetail);
    setEditType(asset.type);
    setEditCriticality(asset.criticality);
    setEditManager(asset.manager);
    setEditStatus(asset.status);
    setEditEnvironment(asset.environment);
    setMenuOpenId(null);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAsset) return;
    setIsSavingEdit(true);
    try {
      await onUpdateAsset(editingAsset.id, {
        name: editName,
        ipOrDetail: editDetail,
        type: editType,
        criticality: editCriticality,
        manager: editManager,
        status: editStatus,
        environment: editEnvironment
      });
      setEditingAsset(null);
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleDelete = async (asset: AssetItem) => {
    setMenuOpenId(null);
    if (!confirm(`'${asset.name}' 자산을 삭제하시겠습니까?`)) return;
    await onDeleteAsset(asset.id);
  };

  const serverCount = assets.filter((a) => a.type === 'Server').length + 138;
  const cloudCount = assets.filter((a) => a.type === 'Cloud').length + 851;
  const softwareCount = assets.filter((a) => a.type === 'Software').length + 55;

  return (
    <div className="flex flex-col w-full h-full p-4 lg:p-8 space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl text-[#191c1d] font-bold font-headline-page">자산 관리</h1>
          <p className="text-sm text-[#424656] mt-1 font-body-base">
            Manage and track your IT assets across all environments.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <BulkImportControl
            templateUrl={API_ENDPOINTS.ASSETS.BULK_TEMPLATE}
            uploadUrl={API_ENDPOINTS.ASSETS.BULK_IMPORT}
            templateFilename="assets_bulk_template.xlsx"
            onImported={onBulkImported}
          />
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-[#004ecb] hover:bg-[#0064ff] text-white px-4 py-2 rounded-lg font-body-base font-bold transition-colors flex items-center gap-2 cursor-pointer shadow-xs text-xs"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            자산 등록
          </button>
        </div>
      </div>

      {/* Subtabs */}
      <div className="border-b border-[#c2c6d8]/40 flex gap-6">
        <button
          onClick={() => setActiveTab('inventory')}
          className={`pb-2.5 font-medium text-sm border-b-2 cursor-pointer ${
            activeTab === 'inventory'
              ? 'border-[#004ecb] text-[#004ecb] font-bold'
              : 'border-transparent text-[#424656] hover:text-[#191c1d]'
          }`}
        >
          IT 자산 인벤토리
        </button>
        <button
          onClick={() => setActiveTab('sbom')}
          className={`pb-2.5 font-medium text-sm border-b-2 cursor-pointer ${
            activeTab === 'sbom'
              ? 'border-[#004ecb] text-[#004ecb] font-bold'
              : 'border-transparent text-[#424656] hover:text-[#191c1d]'
          }`}
        >
          SBOM 관리
        </button>
        <button
          onClick={() => setActiveTab('snapshot')}
          className={`pb-2.5 font-medium text-sm border-b-2 cursor-pointer ${
            activeTab === 'snapshot'
              ? 'border-[#004ecb] text-[#004ecb] font-bold'
              : 'border-transparent text-[#424656] hover:text-[#191c1d]'
          }`}
        >
          자산 시점(스냅샷) 이력
        </button>
      </div>

      {/* IT Asset Inventory Tab */}
      {activeTab === 'inventory' && (
        <>
          {/* KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white border border-[#c2c6d8]/60 rounded-xl p-5 shadow-xs flex flex-col justify-between">
              <div className="flex justify-between items-start mb-3">
                <span className="text-xs text-[#424656] uppercase tracking-wider font-bold">
                  서버
                </span>
                <span className="material-symbols-outlined text-[#506bc9]">
                  dns
                </span>
              </div>
              <div className="text-3xl text-[#191c1d] font-bold font-headline-page">
                {serverCount}
              </div>
              <div className="text-xs text-[#424656] mt-2 flex items-center gap-1">
                <span className="text-[#004ecb] font-bold">+12</span> since last month
              </div>
            </div>

            <div className="bg-white border border-[#c2c6d8]/60 rounded-xl p-5 shadow-xs flex flex-col justify-between">
              <div className="flex justify-between items-start mb-3">
                <span className="text-xs text-[#424656] uppercase tracking-wider font-bold">
                  클라우드 자원
                </span>
                <span className="material-symbols-outlined text-[#004ecb]">
                  cloud
                </span>
              </div>
              <div className="text-3xl text-[#191c1d] font-bold font-headline-page">
                {cloudCount}
              </div>
              <div className="text-xs text-[#424656] mt-2 flex items-center gap-1">
                <span className="text-[#004ecb] font-bold">+45</span> since last month
              </div>
            </div>

            <div className="bg-white border border-[#c2c6d8]/60 rounded-xl p-5 shadow-xs flex flex-col justify-between">
              <div className="flex justify-between items-start mb-3">
                <span className="text-xs text-[#424656] uppercase tracking-wider font-bold">
                  소프트웨어
                </span>
                <span className="material-symbols-outlined text-[#575e70]">
                  apps
                </span>
              </div>
              <div className="text-3xl text-[#191c1d] font-bold font-headline-page">
                {softwareCount}
              </div>
              <div className="text-xs text-[#424656] mt-2 flex items-center gap-1">
                <span className="text-[#424656]">No change</span>
              </div>
            </div>
          </div>

          {/* Table Container */}
          <div className="bg-white border border-[#c2c6d8] rounded-xl shadow-xs overflow-hidden flex flex-col">
            {/* Filter Bar */}
            <div className="p-4 border-b border-[#c2c6d8]/40 flex flex-col sm:flex-row gap-4 justify-between items-center bg-[#f8f9fa]">
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <div className="relative w-full sm:w-64">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#424656] text-[18px]">
                    search
                  </span>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search assets..."
                    className="w-full bg-[#f3f4f5] border border-[#c2c6d8] rounded-lg pl-9 pr-4 py-1.5 text-xs text-[#191c1d] focus:ring-2 focus:ring-[#004ecb] outline-none"
                  />
                </div>
              </div>

              <div className="flex gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0 text-xs font-medium">
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="bg-[#f3f4f5] border border-[#c2c6d8] rounded-lg px-3 py-1.5 text-[#191c1d] outline-none"
                >
                  <option value="">All Types</option>
                  <option value="Server">Server</option>
                  <option value="Cloud">Cloud</option>
                  <option value="Software">Software</option>
                </select>

                <select
                  value={envFilter}
                  onChange={(e) => setEnvFilter(e.target.value)}
                  className="bg-[#f3f4f5] border border-[#c2c6d8] rounded-lg px-3 py-1.5 text-[#191c1d] outline-none"
                >
                  <option value="">All Environments</option>
                  <option value="Production">Production</option>
                  <option value="Staging">Staging</option>
                  <option value="Development">Development</option>
                </select>

                <select
                  value={criticalityFilter}
                  onChange={(e) => setCriticalityFilter(e.target.value)}
                  className="bg-[#f3f4f5] border border-[#c2c6d8] rounded-lg px-3 py-1.5 text-[#191c1d] outline-none"
                >
                  <option value="">All Criticalities</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#c2c6d8]/40 bg-[#f8f9fa]">
                    <th className="py-3 px-6 text-[10px] text-[#424656] uppercase tracking-wider font-bold">
                      자산명
                    </th>
                    <th className="py-3 px-6 text-[10px] text-[#424656] uppercase tracking-wider font-bold">
                      유형
                    </th>
                    <th className="py-3 px-6 text-[10px] text-[#424656] uppercase tracking-wider font-bold">
                      중요도
                    </th>
                    <th className="py-3 px-6 text-[10px] text-[#424656] uppercase tracking-wider font-bold">
                      관리자
                    </th>
                    <th className="py-3 px-6 text-[10px] text-[#424656] uppercase tracking-wider font-bold">
                      상태
                    </th>
                    <th className="py-3 px-6 text-[10px] text-[#424656] uppercase tracking-wider font-bold">
                      최근 점검
                    </th>
                    <th className="py-3 px-6 text-[10px] text-[#424656] uppercase tracking-wider font-bold text-right">
                      관리
                    </th>
                  </tr>
                </thead>
                <tbody className="text-xs divide-y divide-[#c2c6d8]/30">
                  {filteredAssets.map((asset) => (
                    <tr
                      key={asset.id}
                      className="hover:bg-[#f3f4f5]/60 transition-colors group"
                    >
                      <td className="py-3.5 px-6">
                        <div className="flex items-center gap-3">
                          <span className="material-symbols-outlined text-[#004ecb]">
                            {asset.type === 'Server'
                              ? 'dns'
                              : asset.type === 'Cloud'
                              ? 'cloud'
                              : 'apps'}
                          </span>
                          <div>
                            <div className="font-bold text-[#191c1d]">
                              {asset.name}
                            </div>
                            <div className="text-[#424656] text-[11px] font-code-mono">
                              {asset.ipOrDetail}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-6 text-[#424656] font-medium">
                        {asset.type}
                      </td>

                      <td className="py-3.5 px-6">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            asset.criticality === 'High'
                              ? 'bg-[#ffdad6] text-[#93000a]'
                              : asset.criticality === 'Medium'
                              ? 'bg-[#d9dff5] text-[#5c6274]'
                              : 'bg-[#e1e3e4] text-[#424656]'
                          }`}
                        >
                          {asset.criticality}
                        </span>
                      </td>

                      <td className="py-3.5 px-6 text-[#191c1d] font-medium">
                        {asset.manager}
                      </td>

                      <td className="py-3.5 px-6">
                        <span className="inline-flex items-center gap-1.5 text-[#004ecb] font-bold">
                          <span
                            className={`w-2 h-2 rounded-full ${
                              asset.status === 'Active'
                                ? 'bg-[#004ecb]'
                                : 'bg-[#737687]'
                            }`}
                          />
                          {asset.status}
                        </span>
                      </td>

                      <td className="py-3.5 px-6 text-[#424656]">
                        {asset.lastCheck}
                      </td>

                      <td className="py-3.5 px-6 text-right relative">
                        <button
                          onClick={() => setMenuOpenId(menuOpenId === asset.id ? null : asset.id)}
                          className="text-[#424656] hover:text-[#004ecb] transition-colors"
                          title="자산 상세 메뉴"
                        >
                          <span className="material-symbols-outlined text-[18px]">
                            more_vert
                          </span>
                        </button>
                        {menuOpenId === asset.id && (
                          <div className="absolute right-6 top-8 z-10 bg-white border border-[#c2c6d8] rounded-lg shadow-lg py-1 w-28 text-left">
                            <button onClick={() => openEditModal(asset)} className="w-full px-3 py-1.5 text-xs text-[#191c1d] hover:bg-[#f3f4f5]">수정</button>
                            <button onClick={() => handleDelete(asset)} className="w-full px-3 py-1.5 text-xs text-[#ba1a1a] hover:bg-[#fef2f2]">삭제</button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-4 border-t border-[#c2c6d8]/40 flex items-center justify-between text-xs text-[#424656] bg-[#f8f9fa] mt-auto">
              <span>Showing 1 to {filteredAssets.length} of {assets.length} entries</span>
              <div className="flex gap-1 font-code-mono">
                <button className="px-2 py-1 rounded bg-[#004ecb] text-white font-bold">
                  1
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* SBOM Management Tab */}
      {activeTab === 'sbom' && (
        <div className="bg-white border border-[#c2c6d8] rounded-xl p-6 shadow-xs space-y-4">
          <div className="flex justify-between items-center border-b border-[#e1e3e4] pb-3">
            <div>
              <h3 className="text-base font-bold text-[#191c1d]">Software Bill of Materials (SBOM)</h3>
              <p className="text-xs text-[#424656] mt-0.5">
                오픈소스 소프트웨어 컴포넌트 라이선스 및 알려진 CVE 취약점 실시간 분석
              </p>
            </div>
            <button className="bg-[#004ecb] text-white text-xs px-3 py-1.5 rounded-lg font-bold">
              SBOM 스캔 재실행
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#f8f9fa] border-b border-[#c2c6d8]">
                  <th className="p-3 font-bold text-[#424656]">컴포넌트 명</th>
                  <th className="p-3 font-bold text-[#424656]">버전</th>
                  <th className="p-3 font-bold text-[#424656]">라이선스</th>
                  <th className="p-3 font-bold text-[#424656]">연관 자산</th>
                  <th className="p-3 font-bold text-[#424656]">CVE 이슈 수</th>
                  <th className="p-3 font-bold text-[#424656]">위험도</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e1e3e4]">
                {sbomComponents.map((comp) => (
                  <tr key={comp.id} className="hover:bg-[#f8f9fa]">
                    <td className="p-3 font-bold font-code-mono text-[#004ecb]">
                      {comp.name}
                    </td>
                    <td className="p-3 font-code-mono">{comp.version}</td>
                    <td className="p-3">{comp.license}</td>
                    <td className="p-3">{comp.assetName}</td>
                    <td className="p-3 font-bold">
                      {comp.vulnerabilitiesCount > 0 ? (
                        <span className="text-[#ba1a1a]">{comp.vulnerabilitiesCount}건</span>
                      ) : (
                        <span className="text-emerald-700">0건 (Safe)</span>
                      )}
                    </td>
                    <td className="p-3 font-bold">{comp.riskScore}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Snapshot History Tab */}
      {activeTab === 'snapshot' && (
        <div className="bg-white border border-[#c2c6d8] rounded-xl p-6 shadow-xs space-y-4 text-xs">
          <h3 className="text-base font-bold text-[#191c1d]">자산 형상 및 스냅샷 이력</h3>
          <p className="text-[#424656]">
            정기 ISMS-P 심사 제출용 월간 자산 인벤토리 스냅샷 기록입니다.
          </p>

          <div className="space-y-3">
            <div className="p-4 bg-[#f8f9fa] rounded-lg border border-[#e1e3e4] flex justify-between items-center">
              <div>
                <div className="font-bold text-[#191c1d] text-sm">2026년 8월 정기 자산 스냅샷</div>
                <div className="text-[#424656] text-xs mt-0.5">총 자산: 1,051개 (서버 142, 클라우드 853, SW 56)</div>
              </div>
              <button className="px-3 py-1.5 bg-[#004ecb] text-white rounded-lg font-bold">
                다운로드 (.csv)
              </button>
            </div>

            <div className="p-4 bg-[#f8f9fa] rounded-lg border border-[#e1e3e4] flex justify-between items-center">
              <div>
                <div className="font-bold text-[#191c1d] text-sm">2026년 7월 정기 자산 스냅샷</div>
                <div className="text-[#424656] text-xs mt-0.5">총 자산: 994개 (서버 130, 클라우드 808, SW 56)</div>
              </div>
              <button className="px-3 py-1.5 bg-[#d9dff5] text-[#5c6274] rounded-lg font-bold">
                다운로드 (.csv)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Asset Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleRegisterAsset}
            className="bg-white rounded-xl shadow-2xl border border-[#c2c6d8] max-w-lg w-full p-6 space-y-4"
          >
            <div className="flex justify-between items-center border-b border-[#e1e3e4] pb-3">
              <h3 className="font-headline-page text-base text-[#191c1d] font-bold">
                신규 IT 자산 등록
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-[#424656] hover:text-[#191c1d]"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-[#191c1d] mb-1">자산명</label>
                <input
                  type="text"
                  required
                  placeholder="예: prod-auth-app-02"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full p-2 bg-[#f8f9fa] border border-[#c2c6d8] rounded-lg"
                />
              </div>

              <div>
                <label className="block font-bold text-[#191c1d] mb-1">IP 또는 리소스 식별자</label>
                <input
                  type="text"
                  placeholder="예: 10.0.5.21 / AWS us-west-2"
                  value={newDetail}
                  onChange={(e) => setNewDetail(e.target.value)}
                  className="w-full p-2 bg-[#f8f9fa] border border-[#c2c6d8] rounded-lg font-code-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#191c1d] mb-1">유형</label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as AssetItem['type'])}
                    className="w-full p-2 bg-white border border-[#c2c6d8] rounded-lg"
                  >
                    <option value="Server">Server</option>
                    <option value="Cloud">Cloud</option>
                    <option value="Software">Software</option>
                    <option value="Database">Database</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-[#191c1d] mb-1">중요도</label>
                  <select
                    value={newCriticality}
                    onChange={(e) => setNewCriticality(e.target.value as AssetItem['criticality'])}
                    className="w-full p-2 bg-white border border-[#c2c6d8] rounded-lg"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#191c1d] mb-1">운영 환경</label>
                  <select
                    value={newEnvironment}
                    onChange={(e) => setNewEnvironment(e.target.value as AssetItem['environment'])}
                    className="w-full p-2 bg-white border border-[#c2c6d8] rounded-lg"
                  >
                    <option value="Production">Production</option>
                    <option value="Staging">Staging</option>
                    <option value="Development">Development</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-[#191c1d] mb-1">담당자</label>
                  <input
                    type="text"
                    value={newManager}
                    onChange={(e) => setNewManager(e.target.value)}
                    className="w-full p-2 bg-[#f8f9fa] border border-[#c2c6d8] rounded-lg"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 bg-[#f3f4f5] text-[#191c1d] text-xs rounded-lg font-bold"
              >
                취소
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-[#004ecb] text-white text-xs rounded-lg font-bold hover:bg-[#0064ff]"
              >
                등록하기
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Asset Modal */}
      {editingAsset && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveEdit}
            className="bg-white rounded-xl shadow-2xl border border-[#c2c6d8] max-w-lg w-full p-6 space-y-4"
          >
            <div className="flex justify-between items-center border-b border-[#e1e3e4] pb-3">
              <h3 className="font-headline-page text-base text-[#191c1d] font-bold">자산 수정 — {editingAsset.id}</h3>
              <button type="button" onClick={() => setEditingAsset(null)} className="text-[#424656] hover:text-[#191c1d]">✕</button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-[#191c1d] mb-1">자산명</label>
                <input type="text" required value={editName} onChange={(e) => setEditName(e.target.value)} className="w-full p-2 bg-[#f8f9fa] border border-[#c2c6d8] rounded-lg" />
              </div>
              <div>
                <label className="block font-bold text-[#191c1d] mb-1">IP 또는 리소스 식별자</label>
                <input type="text" value={editDetail} onChange={(e) => setEditDetail(e.target.value)} className="w-full p-2 bg-[#f8f9fa] border border-[#c2c6d8] rounded-lg font-code-mono" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#191c1d] mb-1">유형</label>
                  <select value={editType} onChange={(e) => setEditType(e.target.value as AssetItem['type'])} className="w-full p-2 bg-white border border-[#c2c6d8] rounded-lg">
                    <option value="Server">Server</option>
                    <option value="Cloud">Cloud</option>
                    <option value="Software">Software</option>
                    <option value="Database">Database</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-[#191c1d] mb-1">중요도</label>
                  <select value={editCriticality} onChange={(e) => setEditCriticality(e.target.value as AssetItem['criticality'])} className="w-full p-2 bg-white border border-[#c2c6d8] rounded-lg">
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#191c1d] mb-1">운영 환경</label>
                  <select value={editEnvironment} onChange={(e) => setEditEnvironment(e.target.value as AssetItem['environment'])} className="w-full p-2 bg-white border border-[#c2c6d8] rounded-lg">
                    <option value="Production">Production</option>
                    <option value="Staging">Staging</option>
                    <option value="Development">Development</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-[#191c1d] mb-1">상태</label>
                  <select value={editStatus} onChange={(e) => setEditStatus(e.target.value as AssetItem['status'])} className="w-full p-2 bg-white border border-[#c2c6d8] rounded-lg">
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                    <option value="Maintenance">Maintenance</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-bold text-[#191c1d] mb-1">담당자</label>
                <input type="text" required value={editManager} onChange={(e) => setEditManager(e.target.value)} className="w-full p-2 bg-[#f8f9fa] border border-[#c2c6d8] rounded-lg" />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditingAsset(null)} className="px-4 py-2 bg-[#f3f4f5] text-[#191c1d] text-xs rounded-lg font-bold">취소</button>
              <button type="submit" disabled={isSavingEdit} className="px-4 py-2 bg-[#004ecb] text-white text-xs rounded-lg font-bold hover:bg-[#0064ff] disabled:opacity-50">
                {isSavingEdit ? '저장 중...' : '저장'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
