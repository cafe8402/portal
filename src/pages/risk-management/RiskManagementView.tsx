import React, { useEffect, useState } from 'react';
import { RiskItem, SecurityTrendNews, ManualSecurityNews } from '../../types';
import { apiFetch } from '../../api/client';
import { API_ENDPOINTS } from '../../api/endpoints';

const SEVERITY_STYLE: Record<string, string> = {
  CRITICAL: 'bg-[#ffdad6] text-[#93000a]',
  HIGH: 'bg-[#ffe5cc] text-[#b45309]',
  MEDIUM: 'bg-[#d9dff5] text-[#3552af]',
  LOW: 'bg-[#e1e3e4] text-[#424656]',
  UNKNOWN: 'bg-[#e1e3e4] text-[#424656]'
};

const ApiNewsPanel: React.FC = () => {
  const [news, setNews] = useState<SecurityTrendNews[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    setError(null);
    apiFetch<SecurityTrendNews[]>(API_ENDPOINTS.SECURITY_TRENDS.NEWS)
      .then(setNews)
      .catch((err) => setError(err instanceof Error ? err.message : '보안 뉴스를 불러오지 못했습니다.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="bg-white border border-[#c2c6d8] rounded-xl shadow-xs overflow-hidden">
      <div className="p-4 bg-[#f8f9fa] border-b border-[#c2c6d8] flex justify-between items-center">
        <div>
          <h2 className="font-bold text-sm text-[#191c1d]">최신 보안 취약점 동향 (NVD)</h2>
          <p className="text-[11px] text-[#424656] mt-0.5">
            NIST National Vulnerability Database에서 최근 7일간 공개된 CVE를 실시간으로 가져옵니다.
          </p>
        </div>
        <button
          onClick={load}
          disabled={loading}
          className="flex items-center gap-1.5 text-xs font-bold text-[#004ecb] hover:underline disabled:opacity-50"
        >
          <span className={`material-symbols-outlined text-[16px] ${loading ? 'animate-spin' : ''}`}>refresh</span>
          새로고침
        </button>
      </div>

      {loading ? (
        <div className="p-6 text-xs text-[#424656]">불러오는 중...</div>
      ) : error ? (
        <div className="p-6 text-xs text-[#ba1a1a]">{error}</div>
      ) : news.length === 0 ? (
        <div className="p-6 text-xs text-[#424656]">최근 7일간 공개된 CVE가 없습니다.</div>
      ) : (
        <div className="divide-y divide-[#e1e3e4]">
          {news.map((item) => (
            <a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block p-4 hover:bg-[#f8f9fa] transition-colors"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-code-mono text-xs font-bold text-[#004ecb]">{item.title}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${SEVERITY_STYLE[item.severity] ?? SEVERITY_STYLE.UNKNOWN}`}>
                      {item.severity}{item.score !== null ? ` ${item.score}` : ''}
                    </span>
                  </div>
                  <p className="text-xs text-[#424656] leading-relaxed line-clamp-2">{item.summary}</p>
                </div>
                <span className="text-[11px] font-code-mono text-[#424656] shrink-0 whitespace-nowrap">
                  {item.published.slice(0, 10)}
                </span>
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  );
};

const ManualNewsForm: React.FC<{
  initial?: ManualSecurityNews;
  onSubmit: (fields: { title: string; url: string; content: string }) => Promise<void>;
  onCancel: () => void;
}> = ({ initial, onSubmit, onCancel }) => {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [url, setUrl] = useState(initial?.url ?? '');
  const [content, setContent] = useState(initial?.content ?? '');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    setSubmitting(true);
    try {
      await onSubmit({ title: title.trim(), url: url.trim(), content: content.trim() });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-2xl border border-[#c2c6d8] max-w-lg w-full p-6 space-y-3">
        <div className="flex justify-between items-center border-b border-[#e1e3e4] pb-3">
          <h3 className="font-headline-page text-sm text-[#191c1d] font-bold">{initial ? '보안 뉴스 수정' : '보안 뉴스 직접 등록'}</h3>
          <button type="button" onClick={onCancel} className="text-[#424656] hover:text-[#191c1d]">✕</button>
        </div>
        <div>
          <label className="block text-xs font-bold text-[#191c1d] mb-1">제목</label>
          <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full p-2.5 bg-[#f8f9fa] border border-[#c2c6d8] rounded-lg text-xs" />
        </div>
        <div>
          <label className="block text-xs font-bold text-[#191c1d] mb-1">링크 (선택)</label>
          <input type="url" placeholder="https://..." value={url} onChange={(e) => setUrl(e.target.value)} className="w-full p-2.5 bg-[#f8f9fa] border border-[#c2c6d8] rounded-lg text-xs font-code-mono" />
        </div>
        <div>
          <label className="block text-xs font-bold text-[#191c1d] mb-1">내용</label>
          <textarea required rows={5} value={content} onChange={(e) => setContent(e.target.value)} className="w-full p-2.5 bg-[#f8f9fa] border border-[#c2c6d8] rounded-lg text-xs" />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onCancel} className="px-4 py-2 bg-[#f3f4f5] text-[#191c1d] text-xs rounded-lg font-bold">취소</button>
          <button type="submit" disabled={submitting} className="px-4 py-2 bg-[#004ecb] text-white text-xs rounded-lg font-bold hover:bg-[#0064ff] disabled:opacity-50">
            {submitting ? '저장 중...' : '저장'}
          </button>
        </div>
      </form>
    </div>
  );
};

const ManualNewsPanel: React.FC = () => {
  const [items, setItems] = useState<ManualSecurityNews[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingItem, setEditingItem] = useState<ManualSecurityNews | null>(null);

  const load = () => {
    setLoading(true);
    apiFetch<ManualSecurityNews[]>(API_ENDPOINTS.SECURITY_TRENDS.MANUAL_LIST)
      .then(setItems)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (fields: { title: string; url: string; content: string }) => {
    const created = await apiFetch<ManualSecurityNews>(API_ENDPOINTS.SECURITY_TRENDS.MANUAL_CREATE, {
      method: 'POST',
      body: JSON.stringify(fields)
    });
    setItems((prev) => [created, ...prev]);
    setShowAddForm(false);
  };

  const handleUpdate = async (fields: { title: string; url: string; content: string }) => {
    if (!editingItem) return;
    const updated = await apiFetch<ManualSecurityNews>(API_ENDPOINTS.SECURITY_TRENDS.MANUAL_UPDATE(editingItem.id), {
      method: 'PATCH',
      body: JSON.stringify(fields)
    });
    setItems((prev) => prev.map((item) => (item.id === editingItem.id ? updated : item)));
    setEditingItem(null);
  };

  const handleDelete = async (item: ManualSecurityNews) => {
    if (!confirm(`'${item.title}' 뉴스를 삭제하시겠습니까?`)) return;
    await apiFetch(API_ENDPOINTS.SECURITY_TRENDS.MANUAL_DELETE(item.id), { method: 'DELETE' });
    setItems((prev) => prev.filter((i) => i.id !== item.id));
  };

  return (
    <div className="bg-white border border-[#c2c6d8] rounded-xl shadow-xs overflow-hidden">
      <div className="p-4 bg-[#f8f9fa] border-b border-[#c2c6d8] flex justify-between items-center">
        <div>
          <h2 className="font-bold text-sm text-[#191c1d]">직접 등록한 보안 뉴스</h2>
          <p className="text-[11px] text-[#424656] mt-0.5">담당자가 직접 링크·제목·내용을 입력하여 등록하는 보안 뉴스입니다.</p>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="flex items-center gap-1.5 text-xs font-bold text-white bg-[#004ecb] hover:bg-[#0064ff] px-3 py-1.5 rounded-lg"
        >
          <span className="material-symbols-outlined text-[16px]">add</span>
          뉴스 등록
        </button>
      </div>

      {loading ? (
        <div className="p-6 text-xs text-[#424656]">불러오는 중...</div>
      ) : items.length === 0 ? (
        <div className="p-6 text-xs text-[#424656]">등록된 뉴스가 없습니다.</div>
      ) : (
        <div className="divide-y divide-[#e1e3e4]">
          {items.map((item) => (
            <div key={item.id} className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    {item.url ? (
                      <a href={item.url} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-[#004ecb] hover:underline">
                        {item.title}
                      </a>
                    ) : (
                      <span className="text-xs font-bold text-[#191c1d]">{item.title}</span>
                    )}
                  </div>
                  <p className="text-xs text-[#424656] leading-relaxed whitespace-pre-line">{item.content}</p>
                  <div className="text-[11px] text-[#424656]/70 mt-1.5">{item.author} • {item.createdAt.slice(0, 10)}</div>
                </div>
                <div className="flex gap-2.5 shrink-0 text-xs font-bold whitespace-nowrap">
                  <button onClick={() => setEditingItem(item)} className="text-[#424656] hover:text-[#004ecb]">수정</button>
                  <button onClick={() => handleDelete(item)} className="text-[#ba1a1a] hover:underline">삭제</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showAddForm && (
        <ManualNewsForm onSubmit={handleCreate} onCancel={() => setShowAddForm(false)} />
      )}
      {editingItem && (
        <ManualNewsForm initial={editingItem} onSubmit={handleUpdate} onCancel={() => setEditingItem(null)} />
      )}
    </div>
  );
};

const SecurityTrendsPanel: React.FC = () => {
  const [newsSource, setNewsSource] = useState<'api' | 'manual'>('api');

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <button
          onClick={() => setNewsSource('api')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
            newsSource === 'api' ? 'bg-[#004ecb] border-[#004ecb] text-white' : 'bg-white border-[#c2c6d8] text-[#424656] hover:border-[#004ecb]'
          }`}
        >
          API 연동 (NVD)
        </button>
        <button
          onClick={() => setNewsSource('manual')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
            newsSource === 'manual' ? 'bg-[#004ecb] border-[#004ecb] text-white' : 'bg-white border-[#c2c6d8] text-[#424656] hover:border-[#004ecb]'
          }`}
        >
          직접 등록
        </button>
      </div>

      {newsSource === 'api' ? <ApiNewsPanel /> : <ManualNewsPanel />}
    </div>
  );
};

export const RiskManagementView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'trends' | 'register'>('trends');
  const [selectedRiskCategory, setSelectedRiskCategory] = useState('ALL');
  const [risks, setRisks] = useState<RiskItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newLikelihood, setNewLikelihood] = useState(3);
  const [newImpact, setNewImpact] = useState(3);
  const [newAsset, setNewAsset] = useState('');
  const [newMitigationPlan, setNewMitigationPlan] = useState('');
  const [newOwner, setNewOwner] = useState('');

  useEffect(() => {
    apiFetch<RiskItem[]>(API_ENDPOINTS.RISK.LIST)
      .then(setRisks)
      .finally(() => setLoading(false));
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newAsset.trim() || !newMitigationPlan.trim() || !newOwner.trim()) return;
    const created = await apiFetch<RiskItem>(API_ENDPOINTS.RISK.CREATE, {
      method: 'POST',
      body: JSON.stringify({
        title: newTitle,
        likelihood: newLikelihood,
        impact: newImpact,
        asset: newAsset,
        mitigationPlan: newMitigationPlan,
        owner: newOwner
      })
    });
    setRisks((prev) => [created, ...prev].sort((a, b) => b.riskScore - a.riskScore));
    setNewTitle('');
    setNewAsset('');
    setNewMitigationPlan('');
    setNewOwner('');
    setShowAddModal(false);
  };

  const toggleStatus = async (risk: RiskItem) => {
    const nextStatus = risk.status === 'Mitigated' ? 'In Progress' : 'Mitigated';
    const updated = await apiFetch<RiskItem>(API_ENDPOINTS.RISK.UPDATE_STATUS(risk.id), {
      method: 'PATCH',
      body: JSON.stringify({ status: nextStatus })
    });
    setRisks((prev) => prev.map((r) => (r.id === risk.id ? updated : r)));
  };

  const [editingRisk, setEditingRisk] = useState<RiskItem | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editLikelihood, setEditLikelihood] = useState(3);
  const [editImpact, setEditImpact] = useState(3);
  const [editAsset, setEditAsset] = useState('');
  const [editMitigationPlan, setEditMitigationPlan] = useState('');
  const [editOwner, setEditOwner] = useState('');
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const openEditModal = (risk: RiskItem) => {
    setEditingRisk(risk);
    setEditTitle(risk.title);
    setEditLikelihood(risk.likelihood);
    setEditImpact(risk.impact);
    setEditAsset(risk.asset);
    setEditMitigationPlan(risk.mitigationPlan);
    setEditOwner(risk.owner);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRisk) return;
    setIsSavingEdit(true);
    try {
      const updated = await apiFetch<RiskItem>(API_ENDPOINTS.RISK.UPDATE(editingRisk.id), {
        method: 'PATCH',
        body: JSON.stringify({
          title: editTitle,
          likelihood: editLikelihood,
          impact: editImpact,
          asset: editAsset,
          mitigationPlan: editMitigationPlan,
          owner: editOwner
        })
      });
      setRisks((prev) => prev.map((r) => (r.id === editingRisk.id ? updated : r)).sort((a, b) => b.riskScore - a.riskScore));
      setEditingRisk(null);
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleDelete = async (risk: RiskItem) => {
    if (!confirm(`'${risk.title}' 위험 항목을 삭제하시겠습니까?`)) return;
    await apiFetch(API_ENDPOINTS.RISK.DELETE(risk.id), { method: 'DELETE' });
    setRisks((prev) => prev.filter((r) => r.id !== risk.id));
  };

  const filteredRisks = risks.filter((r) => selectedRiskCategory === 'ALL' || r.level === selectedRiskCategory);
  const criticalHighCount = risks.filter((r) => r.level === 'CRITICAL' || r.level === 'HIGH').length;
  const inProgressCount = risks.filter((r) => r.status === 'In Progress').length;
  const mitigatedCount = risks.filter((r) => r.status === 'Mitigated').length;

  return (
    <div className="space-y-6 w-full text-left pb-12">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl text-[#191c1d] font-bold font-headline-page">최신 보안 동향</h1>
          <p className="text-sm text-[#424656] mt-1 font-body-base">
            외부 CVE 동향과 자산별 식별된 정보보호 위험 레지스터를 함께 관리합니다.
          </p>
        </div>
        {activeTab === 'register' && (
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-[#004ecb] text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-[#0064ff]"
          >
            + 위험 식별 등록
          </button>
        )}
      </div>

      <div className="border-b border-[#c2c6d8]/60 flex gap-6 text-sm font-bold">
        <button
          onClick={() => setActiveTab('trends')}
          className={`pb-2.5 border-b-2 ${activeTab === 'trends' ? 'border-[#004ecb] text-[#004ecb]' : 'border-transparent text-[#424656] hover:text-[#191c1d]'}`}
        >
          보안 뉴스·동향
        </button>
        <button
          onClick={() => setActiveTab('register')}
          className={`pb-2.5 border-b-2 ${activeTab === 'register' ? 'border-[#004ecb] text-[#004ecb]' : 'border-transparent text-[#424656] hover:text-[#191c1d]'}`}
        >
          위험 레지스터 (Risk Register)
        </button>
      </div>

      {activeTab === 'trends' && <SecurityTrendsPanel />}

      {activeTab === 'register' && (
        <>
      {/* Risk Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-[#c2c6d8] shadow-xs">
          <div className="text-xs text-[#424656] font-bold uppercase">식별된 위험 항목</div>
          <div className="text-2xl font-bold text-[#191c1d] mt-1">{risks.length}건</div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-[#c2c6d8] shadow-xs">
          <div className="text-xs text-[#ba1a1a] font-bold uppercase">Critical / High 위험</div>
          <div className="text-2xl font-bold text-[#ba1a1a] mt-1">{criticalHighCount}건</div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-[#c2c6d8] shadow-xs">
          <div className="text-xs text-[#004ecb] font-bold uppercase">완화 진행중</div>
          <div className="text-2xl font-bold text-[#004ecb] mt-1">{inProgressCount}건</div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-[#c2c6d8] shadow-xs">
          <div className="text-xs text-[#166534] font-bold uppercase">완화 완료 (수용)</div>
          <div className="text-2xl font-bold text-[#166534] mt-1">{mitigatedCount}건</div>
        </div>
      </div>

      {/* Risk Table */}
      <div className="bg-white border border-[#c2c6d8] rounded-xl shadow-xs overflow-hidden">
        <div className="p-4 bg-[#f8f9fa] border-b border-[#c2c6d8] flex justify-between items-center">
          <h2 className="font-bold text-sm text-[#191c1d]">위험 레지스터 (Risk Register)</h2>
          <select
            value={selectedRiskCategory}
            onChange={(e) => setSelectedRiskCategory(e.target.value)}
            className="text-xs border border-[#c2c6d8] rounded-lg p-1.5"
          >
            <option value="ALL">전체 위험 수준</option>
            <option value="CRITICAL">CRITICAL</option>
            <option value="HIGH">HIGH</option>
            <option value="MEDIUM">MEDIUM</option>
            <option value="LOW">LOW</option>
          </select>
        </div>

        {loading ? (
          <div className="p-6 text-xs text-[#424656]">불러오는 중...</div>
        ) : (
          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#f3f4f5] border-b border-[#c2c6d8]">
                  <th className="p-3 font-bold text-[#424656]">위험 ID</th>
                  <th className="p-3 font-bold text-[#424656]">위험 시나리오</th>
                  <th className="p-3 font-bold text-[#424656]">가능성 x 영향</th>
                  <th className="p-3 font-bold text-[#424656]">위험 점수</th>
                  <th className="p-3 font-bold text-[#424656]">대상 자산</th>
                  <th className="p-3 font-bold text-[#424656]">완화 대책</th>
                  <th className="p-3 font-bold text-[#424656]">상태</th>
                  <th className="p-3 font-bold text-[#424656] text-right">작업</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#c2c6d8]/40">
                {filteredRisks.map((risk) => (
                  <tr key={risk.id} className="hover:bg-[#f8f9fa]">
                    <td className="p-3 font-code-mono font-bold text-[#004ecb]">{risk.id}</td>
                    <td className="p-3 font-bold text-[#191c1d]">{risk.title}</td>
                    <td className="p-3 font-code-mono">{risk.likelihood} x {risk.impact}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded font-bold font-code-mono ${
                        risk.riskScore >= 15 ? 'bg-[#ffdad6] text-[#93000a]' : 'bg-[#d9dff5] text-[#5c6274]'
                      }`}>
                        {risk.riskScore} ({risk.level})
                      </span>
                    </td>
                    <td className="p-3 font-code-mono">{risk.asset}</td>
                    <td className="p-3 text-[#424656]">{risk.mitigationPlan}</td>
                    <td className="p-3">
                      <button
                        onClick={() => toggleStatus(risk)}
                        className={`font-bold cursor-pointer ${risk.status === 'Mitigated' ? 'text-[#166534]' : 'text-[#b45309]'}`}
                      >
                        {risk.status}
                      </button>
                    </td>
                    <td className="p-3 text-right space-x-1.5 whitespace-nowrap">
                      <button onClick={() => openEditModal(risk)} className="text-[#424656] hover:text-[#004ecb] font-bold">수정</button>
                      <button onClick={() => handleDelete(risk)} className="text-[#ba1a1a] hover:underline font-bold">삭제</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
        </>
      )}

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <form onSubmit={handleAdd} className="bg-white rounded-xl shadow-2xl border border-[#c2c6d8] max-w-lg w-full p-6 space-y-4">
            <h3 className="font-headline-page text-sm text-[#191c1d] font-bold border-b border-[#e1e3e4] pb-3">위험 식별 등록</h3>
            <div>
              <label className="block text-xs font-bold text-[#191c1d] mb-1">위험 시나리오</label>
              <input type="text" required value={newTitle} onChange={e => setNewTitle(e.target.value)} className="w-full p-2.5 bg-[#f8f9fa] border border-[#c2c6d8] rounded-lg text-xs" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#191c1d] mb-1">가능성 (1-5)</label>
                <input type="number" min={1} max={5} required value={newLikelihood} onChange={e => setNewLikelihood(Number(e.target.value))} className="w-full p-2.5 bg-[#f8f9fa] border border-[#c2c6d8] rounded-lg text-xs" />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#191c1d] mb-1">영향도 (1-5)</label>
                <input type="number" min={1} max={5} required value={newImpact} onChange={e => setNewImpact(Number(e.target.value))} className="w-full p-2.5 bg-[#f8f9fa] border border-[#c2c6d8] rounded-lg text-xs" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#191c1d] mb-1">대상 자산</label>
              <input type="text" required value={newAsset} onChange={e => setNewAsset(e.target.value)} className="w-full p-2.5 bg-[#f8f9fa] border border-[#c2c6d8] rounded-lg text-xs" />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#191c1d] mb-1">완화 대책</label>
              <input type="text" required value={newMitigationPlan} onChange={e => setNewMitigationPlan(e.target.value)} className="w-full p-2.5 bg-[#f8f9fa] border border-[#c2c6d8] rounded-lg text-xs" />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#191c1d] mb-1">담당자</label>
              <input type="text" required value={newOwner} onChange={e => setNewOwner(e.target.value)} className="w-full p-2.5 bg-[#f8f9fa] border border-[#c2c6d8] rounded-lg text-xs" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 bg-[#f3f4f5] text-[#191c1d] text-xs rounded-lg font-bold">취소</button>
              <button type="submit" className="px-4 py-2 bg-[#004ecb] text-white text-xs rounded-lg font-bold hover:bg-[#0064ff]">등록</button>
            </div>
          </form>
        </div>
      )}

      {editingRisk && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <form onSubmit={handleSaveEdit} className="bg-white rounded-xl shadow-2xl border border-[#c2c6d8] max-w-lg w-full p-6 space-y-4">
            <h3 className="font-headline-page text-sm text-[#191c1d] font-bold border-b border-[#e1e3e4] pb-3">위험 항목 수정 — {editingRisk.id}</h3>
            <div>
              <label className="block text-xs font-bold text-[#191c1d] mb-1">위험 시나리오</label>
              <input type="text" required value={editTitle} onChange={e => setEditTitle(e.target.value)} className="w-full p-2.5 bg-[#f8f9fa] border border-[#c2c6d8] rounded-lg text-xs" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#191c1d] mb-1">가능성 (1-5)</label>
                <input type="number" min={1} max={5} required value={editLikelihood} onChange={e => setEditLikelihood(Number(e.target.value))} className="w-full p-2.5 bg-[#f8f9fa] border border-[#c2c6d8] rounded-lg text-xs" />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#191c1d] mb-1">영향도 (1-5)</label>
                <input type="number" min={1} max={5} required value={editImpact} onChange={e => setEditImpact(Number(e.target.value))} className="w-full p-2.5 bg-[#f8f9fa] border border-[#c2c6d8] rounded-lg text-xs" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#191c1d] mb-1">대상 자산</label>
              <input type="text" required value={editAsset} onChange={e => setEditAsset(e.target.value)} className="w-full p-2.5 bg-[#f8f9fa] border border-[#c2c6d8] rounded-lg text-xs" />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#191c1d] mb-1">완화 대책</label>
              <input type="text" required value={editMitigationPlan} onChange={e => setEditMitigationPlan(e.target.value)} className="w-full p-2.5 bg-[#f8f9fa] border border-[#c2c6d8] rounded-lg text-xs" />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#191c1d] mb-1">담당자</label>
              <input type="text" required value={editOwner} onChange={e => setEditOwner(e.target.value)} className="w-full p-2.5 bg-[#f8f9fa] border border-[#c2c6d8] rounded-lg text-xs" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditingRisk(null)} className="px-4 py-2 bg-[#f3f4f5] text-[#191c1d] text-xs rounded-lg font-bold">취소</button>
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
