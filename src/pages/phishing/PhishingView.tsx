import React, { useEffect, useState } from 'react';
import { PhishingCampaign } from '../../types';
import { apiFetch } from '../../api/client';
import { API_ENDPOINTS } from '../../api/endpoints';

export const PhishingView: React.FC = () => {
  const [campaigns, setCampaigns] = useState<PhishingCampaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newSentDate, setNewSentDate] = useState('');
  const [newTargetCount, setNewTargetCount] = useState(50);

  useEffect(() => {
    apiFetch<PhishingCampaign[]>(API_ENDPOINTS.PHISHING.LIST)
      .then(setCampaigns)
      .finally(() => setLoading(false));
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newSentDate) return;
    const created = await apiFetch<PhishingCampaign>(API_ENDPOINTS.PHISHING.CREATE, {
      method: 'POST',
      body: JSON.stringify({ title: newTitle, sentDate: newSentDate, targetCount: newTargetCount })
    });
    setCampaigns((prev) => [created, ...prev]);
    setNewTitle('');
    setNewSentDate('');
    setNewTargetCount(50);
    setShowAddModal(false);
  };

  const [editingCampaign, setEditingCampaign] = useState<PhishingCampaign | null>(null);
  const [editOpened, setEditOpened] = useState(0);
  const [editClicked, setEditClicked] = useState(0);
  const [editReported, setEditReported] = useState(0);
  const [isSavingResults, setIsSavingResults] = useState(false);

  const [editingInfo, setEditingInfo] = useState<PhishingCampaign | null>(null);
  const [infoTitle, setInfoTitle] = useState('');
  const [infoSentDate, setInfoSentDate] = useState('');
  const [infoTargetCount, setInfoTargetCount] = useState(0);
  const [isSavingInfo, setIsSavingInfo] = useState(false);

  const openInfoModal = (c: PhishingCampaign) => {
    setEditingInfo(c);
    setInfoTitle(c.title);
    setInfoSentDate(c.sentDate);
    setInfoTargetCount(c.targetCount);
  };

  const handleSaveInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingInfo) return;
    setIsSavingInfo(true);
    try {
      const updated = await apiFetch<PhishingCampaign>(API_ENDPOINTS.PHISHING.UPDATE(editingInfo.id), {
        method: 'PATCH',
        body: JSON.stringify({ title: infoTitle, sentDate: infoSentDate, targetCount: infoTargetCount })
      });
      setCampaigns((prev) => prev.map((item) => (item.id === editingInfo.id ? updated : item)));
      setEditingInfo(null);
    } finally {
      setIsSavingInfo(false);
    }
  };

  const handleDelete = async (c: PhishingCampaign) => {
    if (!confirm(`'${c.title}' 캠페인을 삭제하시겠습니까?`)) return;
    await apiFetch(API_ENDPOINTS.PHISHING.DELETE(c.id), { method: 'DELETE' });
    setCampaigns((prev) => prev.filter((item) => item.id !== c.id));
  };

  const openResultsModal = (c: PhishingCampaign) => {
    setEditingCampaign(c);
    setEditOpened(c.openedCount);
    setEditClicked(c.clickedCount);
    setEditReported(c.reportedCount);
  };

  const handleSaveResults = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCampaign) return;
    setIsSavingResults(true);
    try {
      const updated = await apiFetch<PhishingCampaign>(API_ENDPOINTS.PHISHING.UPDATE_RESULTS(editingCampaign.id), {
        method: 'PATCH',
        body: JSON.stringify({ openedCount: editOpened, clickedCount: editClicked, reportedCount: editReported, status: '완료' })
      });
      setCampaigns((prev) => prev.map((item) => (item.id === editingCampaign.id ? updated : item)));
      setEditingCampaign(null);
    } finally {
      setIsSavingResults(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">모의 악성메일 훈련 (Phishing Drill)</h1>
          <p className="text-sm text-slate-500 mt-1">전사 대상 스피어피싱 모의훈련 캠페인 실행 및 결과 집계 모듈입니다.</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-xs font-semibold"
        >
          + 캠페인 등록
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-6 text-sm text-slate-500">불러오는 중...</div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500 uppercase border-b border-slate-200">
              <tr>
                <th className="px-6 py-3 font-semibold">캠페인 ID</th>
                <th className="px-6 py-3 font-semibold">캠페인명</th>
                <th className="px-6 py-3 font-semibold">발송일</th>
                <th className="px-6 py-3 font-semibold">대상</th>
                <th className="px-6 py-3 font-semibold">열람 / 클릭 / 신고</th>
                <th className="px-6 py-3 font-semibold text-right">작업</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {campaigns.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 font-mono text-xs font-bold text-blue-600">{c.id}</td>
                  <td className="px-6 py-4 font-medium text-slate-800">{c.title}</td>
                  <td className="px-6 py-4 text-xs font-mono text-slate-500">{c.sentDate}</td>
                  <td className="px-6 py-4 text-xs text-slate-600">{c.targetCount}명</td>
                  <td className="px-6 py-4 text-xs font-mono text-slate-600">
                    {c.openedCount} / <span className="text-red-600 font-bold">{c.clickedCount}</span> / <span className="text-emerald-600 font-bold">{c.reportedCount}</span>
                  </td>
                  <td className="px-6 py-4 text-right space-x-1.5 whitespace-nowrap">
                    <button
                      onClick={() => openResultsModal(c)}
                      className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${
                        c.status === '완료' ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {c.status === '완료' ? '결과 수정' : '결과 입력'}
                    </button>
                    <button onClick={() => openInfoModal(c)} className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-slate-100 text-slate-600 hover:bg-slate-200">정보 수정</button>
                    <button onClick={() => handleDelete(c)} className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-red-50 text-red-600 hover:bg-red-100">삭제</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form onSubmit={handleAdd} className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 shadow-2xl p-6 space-y-4">
            <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">모의훈련 캠페인 등록</h3>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">캠페인명</label>
              <input type="text" required value={newTitle} onChange={e => setNewTitle(e.target.value)} className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">발송일</label>
                <input type="date" required value={newSentDate} onChange={e => setNewSentDate(e.target.value)} className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">대상 인원</label>
                <input type="number" min={1} required value={newTargetCount} onChange={e => setNewTargetCount(Number(e.target.value))} className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none focus:ring-2 focus:ring-blue-500" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowAddModal(false)} className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs px-4 py-2 rounded-lg font-medium">취소</button>
              <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-4 py-2 rounded-lg font-bold">등록</button>
            </div>
          </form>
        </div>
      )}

      {editingCampaign && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form onSubmit={handleSaveResults} className="bg-white rounded-2xl max-w-md w-full border border-slate-200 shadow-2xl p-6 space-y-4">
            <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">결과 입력 — {editingCampaign.title}</h3>
            <p className="text-xs text-slate-500">대상 인원: {editingCampaign.targetCount}명</p>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">열람</label>
                <input type="number" min={0} max={editingCampaign.targetCount} value={editOpened} onChange={e => setEditOpened(Number(e.target.value))} className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-xs font-bold text-red-600 mb-1">클릭</label>
                <input type="number" min={0} max={editingCampaign.targetCount} value={editClicked} onChange={e => setEditClicked(Number(e.target.value))} className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-xs font-bold text-emerald-600 mb-1">신고</label>
                <input type="number" min={0} max={editingCampaign.targetCount} value={editReported} onChange={e => setEditReported(Number(e.target.value))} className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none focus:ring-2 focus:ring-blue-500" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditingCampaign(null)} className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs px-4 py-2 rounded-lg font-medium">취소</button>
              <button type="submit" disabled={isSavingResults} className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs px-4 py-2 rounded-lg font-bold">
                {isSavingResults ? '저장 중...' : '저장'}
              </button>
            </div>
          </form>
        </div>
      )}

      {editingInfo && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form onSubmit={handleSaveInfo} className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 shadow-2xl p-6 space-y-4">
            <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">캠페인 정보 수정 — {editingInfo.id}</h3>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">캠페인명</label>
              <input type="text" required value={infoTitle} onChange={e => setInfoTitle(e.target.value)} className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">발송일</label>
                <input type="date" required value={infoSentDate} onChange={e => setInfoSentDate(e.target.value)} className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">대상 인원</label>
                <input type="number" min={1} required value={infoTargetCount} onChange={e => setInfoTargetCount(Number(e.target.value))} className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none focus:ring-2 focus:ring-blue-500" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditingInfo(null)} className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs px-4 py-2 rounded-lg font-medium">취소</button>
              <button type="submit" disabled={isSavingInfo} className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs px-4 py-2 rounded-lg font-bold">
                {isSavingInfo ? '저장 중...' : '저장'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
