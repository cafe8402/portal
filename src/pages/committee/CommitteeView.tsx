import React, { useEffect, useState } from 'react';
import { CommitteeAgenda } from '../../types';
import { apiFetch } from '../../api/client';
import { API_ENDPOINTS } from '../../api/endpoints';

export const CommitteeView: React.FC = () => {
  const [selectedYear, setSelectedYear] = useState('2026');
  const [agendas, setAgendas] = useState<CommitteeAgenda[]>([]);
  const [loading, setLoading] = useState(true);

  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('운영계획');
  const [newPresenter, setNewPresenter] = useState('');

  useEffect(() => {
    setLoading(true);
    apiFetch<CommitteeAgenda[]>(`${API_ENDPOINTS.COMMITTEE.LIST}?year=${selectedYear}`)
      .then(setAgendas)
      .finally(() => setLoading(false));
  }, [selectedYear]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const created = await apiFetch<CommitteeAgenda>(API_ENDPOINTS.COMMITTEE.CREATE, {
      method: 'POST',
      body: JSON.stringify({ title: newTitle, category: newCategory, presenter: newPresenter, year: selectedYear })
    });
    setAgendas((prev) => [...prev, created]);
    setNewTitle('');
    setNewPresenter('');
    setShowAddModal(false);
  };

  const [editingAgenda, setEditingAgenda] = useState<CommitteeAgenda | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editCategory, setEditCategory] = useState('운영계획');
  const [editPresenter, setEditPresenter] = useState('');
  const [editResult, setEditResult] = useState('원안가결');
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const openEditModal = (item: CommitteeAgenda) => {
    setEditingAgenda(item);
    setEditTitle(item.title);
    setEditCategory(item.category);
    setEditPresenter(item.presenter);
    setEditResult(item.result);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAgenda) return;
    setIsSavingEdit(true);
    try {
      const updated = await apiFetch<CommitteeAgenda>(API_ENDPOINTS.COMMITTEE.UPDATE(editingAgenda.id), {
        method: 'PATCH',
        body: JSON.stringify({ title: editTitle, category: editCategory, presenter: editPresenter, result: editResult })
      });
      setAgendas((prev) => prev.map((item) => (item.id === editingAgenda.id ? updated : item)));
      setEditingAgenda(null);
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleDelete = async (item: CommitteeAgenda) => {
    if (!confirm(`'${item.title}' 안건을 삭제하시겠습니까?`)) return;
    await apiFetch(API_ENDPOINTS.COMMITTEE.DELETE(item.id), { method: 'DELETE' });
    setAgendas((prev) => prev.filter((a) => a.id !== item.id));
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">정보보호위원회 (Committee)</h1>
          <p className="text-sm text-slate-500 mt-1">CISO 주관 연간 정보보호위원회 안건 의결 및 회의록 관리 모듈입니다.</p>
        </div>
        <div className="flex gap-2">
          <select
            value={selectedYear}
            onChange={e => setSelectedYear(e.target.value)}
            className="bg-white border border-slate-200 px-3 py-2 rounded-lg text-xs font-bold text-slate-700 shadow-sm"
          >
            <option value="2026">2026년도</option>
            <option value="2025">2025년도</option>
          </select>
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-xs font-semibold shadow-sm transition-colors"
          >
            + 안건 등록
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-500 font-bold">위원장</div>
          <div className="text-lg font-bold text-slate-800 mt-1">Alex Security (CISO)</div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-500 font-bold">총 안건 수</div>
          <div className="text-2xl font-bold text-blue-600 mt-1">{agendas.length} 건</div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-500 font-bold">의결 완료율</div>
          <div className="text-2xl font-bold text-emerald-600 mt-1">
            {agendas.length === 0 ? '0' : Math.round((agendas.filter(a => a.status === '의결완료').length / agendas.length) * 100)}%
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-500 font-bold">차기 회의 일시</div>
          <div className="text-sm font-mono font-bold text-slate-700 mt-1">2026-11-15 (예정)</div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
          <h3 className="font-bold text-slate-800 text-sm">{selectedYear}년 정보보호위원회 안건 심의 현황</h3>
          <span className="text-xs bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full font-bold">회의록 수록 완료</span>
        </div>
        {loading ? (
          <div className="p-6 text-sm text-slate-500">불러오는 중...</div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500 uppercase border-b border-slate-200">
              <tr>
                <th className="px-6 py-3 font-semibold">안건 ID</th>
                <th className="px-6 py-3 font-semibold">의안 구분</th>
                <th className="px-6 py-3 font-semibold">안건명</th>
                <th className="px-6 py-3 font-semibold">발표자</th>
                <th className="px-6 py-3 font-semibold">의결 결과</th>
                <th className="px-6 py-3 font-semibold text-right">회의록 PDF</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {agendas.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 font-mono text-xs font-bold text-blue-600">{item.id}</td>
                  <td className="px-6 py-4"><span className="bg-slate-100 px-2 py-0.5 rounded text-xs text-slate-700 font-medium">{item.category}</span></td>
                  <td className="px-6 py-4 font-medium text-slate-800">{item.title}</td>
                  <td className="px-6 py-4 text-xs text-slate-600">{item.presenter}</td>
                  <td className="px-6 py-4">
                    <span className="bg-green-100 text-green-800 px-2.5 py-0.5 rounded-full text-xs font-bold">
                      {item.result}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right space-x-1.5 whitespace-nowrap">
                    <button onClick={() => openEditModal(item)} className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs px-3 py-1 rounded font-medium">수정</button>
                    <button onClick={() => handleDelete(item)} className="bg-red-50 hover:bg-red-100 text-red-600 text-xs px-3 py-1 rounded font-medium">삭제</button>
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
            <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">위원회의 안건 등록</h3>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">안건명</label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={e => setNewTitle(e.target.value)}
                placeholder="안건 제목..."
                className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">의안 구분</label>
                <select
                  value={newCategory}
                  onChange={e => setNewCategory(e.target.value)}
                  className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none font-medium"
                >
                  <option value="운영계획">운영계획</option>
                  <option value="정책개정">정책개정</option>
                  <option value="위험평가">위험평가</option>
                  <option value="예산/BCP">예산/BCP</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">발표자</label>
                <input
                  type="text"
                  value={newPresenter}
                  onChange={e => setNewPresenter(e.target.value)}
                  placeholder="발표자 성명..."
                  className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs px-4 py-2 rounded-lg font-medium"
              >
                취소
              </button>
              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-4 py-2 rounded-lg font-bold"
              >
                등록
              </button>
            </div>
          </form>
        </div>
      )}

      {editingAgenda && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form onSubmit={handleSaveEdit} className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 shadow-2xl p-6 space-y-4">
            <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">안건 수정 — {editingAgenda.id}</h3>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">안건명</label>
              <input type="text" required value={editTitle} onChange={e => setEditTitle(e.target.value)} className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">의안 구분</label>
                <select value={editCategory} onChange={e => setEditCategory(e.target.value)} className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none font-medium">
                  <option value="운영계획">운영계획</option>
                  <option value="정책개정">정책개정</option>
                  <option value="위험평가">위험평가</option>
                  <option value="예산/BCP">예산/BCP</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">발표자</label>
                <input type="text" value={editPresenter} onChange={e => setEditPresenter(e.target.value)} className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none focus:ring-2 focus:ring-blue-500" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">의결 결과</label>
              <select value={editResult} onChange={e => setEditResult(e.target.value)} className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none font-medium">
                <option value="원안가결">원안가결</option>
                <option value="수정가결">수정가결</option>
                <option value="보고완료">보고완료</option>
                <option value="부결">부결</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditingAgenda(null)} className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs px-4 py-2 rounded-lg font-medium">취소</button>
              <button type="submit" disabled={isSavingEdit} className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs px-4 py-2 rounded-lg font-bold">
                {isSavingEdit ? '저장 중...' : '저장'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
