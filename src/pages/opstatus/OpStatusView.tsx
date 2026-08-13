import React, { useEffect, useState } from 'react';
import { OpStatusItem } from '../../types';
import { apiFetch } from '../../api/client';
import { API_ENDPOINTS } from '../../api/endpoints';

export const OpStatusView: React.FC = () => {
  const [year, setYear] = useState('2026');
  const [type, setType] = useState<'ISMS' | 'PRIVACY'>('ISMS');
  const [items, setItems] = useState<OpStatusItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newTargetMonth, setNewTargetMonth] = useState('매월');

  const [editingItem, setEditingItem] = useState<OpStatusItem | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editTargetMonth, setEditTargetMonth] = useState('');
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  useEffect(() => {
    setLoading(true);
    apiFetch<OpStatusItem[]>(`${API_ENDPOINTS.OP_STATUS.LIST}?year=${year}&type=${type}`)
      .then(setItems)
      .finally(() => setLoading(false));
  }, [year, type]);

  const toggleMonth = async (item: OpStatusItem, monthIndex: number) => {
    const updated = await apiFetch<OpStatusItem>(API_ENDPOINTS.OP_STATUS.TOGGLE_MONTH(item.id), {
      method: 'PATCH',
      body: JSON.stringify({ monthIndex })
    });
    setItems((prev) => prev.map((it) => (it.id === item.id ? updated : it)));
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const created = await apiFetch<OpStatusItem>(API_ENDPOINTS.OP_STATUS.CREATE, {
      method: 'POST',
      body: JSON.stringify({ title: newTitle, targetMonth: newTargetMonth, year, type })
    });
    setItems((prev) => [...prev, created]);
    setNewTitle('');
    setNewTargetMonth('매월');
    setShowAddModal(false);
  };

  const openEditModal = (item: OpStatusItem) => {
    setEditingItem(item);
    setEditTitle(item.title);
    setEditTargetMonth(item.targetMonth);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    setIsSavingEdit(true);
    try {
      const updated = await apiFetch<OpStatusItem>(API_ENDPOINTS.OP_STATUS.UPDATE(editingItem.id), {
        method: 'PATCH',
        body: JSON.stringify({ title: editTitle, targetMonth: editTargetMonth })
      });
      setItems((prev) => prev.map((it) => (it.id === editingItem.id ? updated : it)));
      setEditingItem(null);
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleDelete = async (item: OpStatusItem) => {
    if (!confirm(`'${item.title}' 점검 항목을 삭제하시겠습니까?`)) return;
    await apiFetch(API_ENDPOINTS.OP_STATUS.DELETE(item.id), { method: 'DELETE' });
    setItems((prev) => prev.filter((it) => it.id !== item.id));
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">연간 운영현황 (Operation Status)</h1>
          <p className="text-sm text-slate-500 mt-1">ISMS-P 및 개인정보 보호 연간 운영 점검 실적 매트릭스 모듈입니다. 셀을 클릭하면 완료 여부가 토글됩니다.</p>
        </div>
        <div className="flex gap-2">
          <div className="bg-slate-100 p-1 rounded-lg flex text-xs font-bold">
            <button
              onClick={() => setType('ISMS')}
              className={`px-3 py-1 rounded-md transition-colors ${type === 'ISMS' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600'}`}
            >
              ISMS-P
            </button>
            <button
              onClick={() => setType('PRIVACY')}
              className={`px-3 py-1 rounded-md transition-colors ${type === 'PRIVACY' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600'}`}
            >
              개인정보
            </button>
          </div>
          <select value={year} onChange={e => setYear(e.target.value)} className="bg-white border border-slate-200 px-3 py-2 rounded-lg text-xs font-bold text-slate-700">
            <option value="2026">2026년도</option>
            <option value="2025">2025년도</option>
          </select>
          <button onClick={() => setShowAddModal(true)} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-xs font-semibold">
            + 점검 항목 등록
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
        {loading ? (
          <div className="p-6 text-sm text-slate-500">불러오는 중...</div>
        ) : items.length === 0 ? (
          <div className="p-6 text-sm text-slate-500">등록된 운영 점검 항목이 없습니다.</div>
        ) : (
          <table className="w-full text-left text-sm min-w-[820px]">
            <thead className="bg-slate-50 text-xs text-slate-500 uppercase border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 font-semibold min-w-[180px]">운영 점검 항목</th>
                <th className="px-4 py-3 font-semibold">주기</th>
                {Array.from({ length: 12 }, (_, i) => (
                  <th key={i} className="px-2 py-3 text-center font-mono font-semibold">{i + 1}월</th>
                ))}
                <th className="px-4 py-3 font-semibold text-right">작업</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-bold text-slate-800">{row.title}</td>
                  <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">{row.targetMonth}</td>
                  {row.months.map((done, m) => (
                    <td key={m} className="px-2 py-3 text-center">
                      <button onClick={() => toggleMonth(row, m)}>
                        {done ? (
                          <span className="inline-block w-5 h-5 bg-emerald-500 text-white rounded-full text-[10px] font-bold leading-5">✓</span>
                        ) : (
                          <span className="inline-block w-2 h-2 bg-slate-200 rounded-full hover:bg-slate-300"></span>
                        )}
                      </button>
                    </td>
                  ))}
                  <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                    <button onClick={() => openEditModal(row)} className="text-xs text-slate-500 hover:text-blue-600 font-bold">수정</button>
                    <button onClick={() => handleDelete(row)} className="text-xs text-red-500 hover:underline font-bold">삭제</button>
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
            <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">운영 점검 항목 등록 ({year}년 / {type === 'ISMS' ? 'ISMS-P' : '개인정보'})</h3>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">점검 항목명</label>
              <input type="text" required value={newTitle} onChange={e => setNewTitle(e.target.value)} className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">점검 주기</label>
              <input type="text" required value={newTargetMonth} onChange={e => setNewTargetMonth(e.target.value)} placeholder="예: 매월, 분기 1회, 반기 1회, 연 1회" className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowAddModal(false)} className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs px-4 py-2 rounded-lg font-medium">취소</button>
              <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-4 py-2 rounded-lg font-bold">등록</button>
            </div>
          </form>
        </div>
      )}

      {editingItem && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form onSubmit={handleSaveEdit} className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 shadow-2xl p-6 space-y-4">
            <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">운영 점검 항목 수정</h3>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">점검 항목명</label>
              <input type="text" required value={editTitle} onChange={e => setEditTitle(e.target.value)} className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">점검 주기</label>
              <input type="text" required value={editTargetMonth} onChange={e => setEditTargetMonth(e.target.value)} className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditingItem(null)} className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs px-4 py-2 rounded-lg font-medium">취소</button>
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
