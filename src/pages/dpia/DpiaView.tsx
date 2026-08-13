import React, { useEffect, useState } from 'react';
import { DpiaProject } from '../../types';
import { apiFetch } from '../../api/client';
import { API_ENDPOINTS } from '../../api/endpoints';

export const DpiaView: React.FC = () => {
  const [projects, setProjects] = useState<DpiaProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newTargetCount, setNewTargetCount] = useState(1000);
  const [newDataItems, setNewDataItems] = useState('');

  useEffect(() => {
    apiFetch<DpiaProject[]>(API_ENDPOINTS.DPIA.LIST)
      .then(setProjects)
      .finally(() => setLoading(false));
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDataItems.trim()) return;
    const created = await apiFetch<DpiaProject>(API_ENDPOINTS.DPIA.CREATE, {
      method: 'POST',
      body: JSON.stringify({ title: newTitle, targetCount: newTargetCount, dataItems: newDataItems })
    });
    setProjects((prev) => [created, ...prev]);
    setNewTitle('');
    setNewTargetCount(1000);
    setNewDataItems('');
    setShowAddModal(false);
  };

  const advanceProgress = async (p: DpiaProject) => {
    const nextProgress = Math.min(p.progress + 20, 100);
    const nextStatus = nextProgress >= 100 ? '승인 완료' : '평가 진행 중';
    const updated = await apiFetch<DpiaProject>(API_ENDPOINTS.DPIA.UPDATE(p.id), {
      method: 'PATCH',
      body: JSON.stringify({ progress: nextProgress, status: nextStatus })
    });
    setProjects((prev) => prev.map((item) => (item.id === p.id ? updated : item)));
  };

  const [editingProject, setEditingProject] = useState<DpiaProject | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editTargetCount, setEditTargetCount] = useState(0);
  const [editDataItems, setEditDataItems] = useState('');
  const [editStatus, setEditStatus] = useState('');
  const [editProgress, setEditProgress] = useState(0);
  const [editNote, setEditNote] = useState('');
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const openEditModal = (p: DpiaProject) => {
    setEditingProject(p);
    setEditTitle(p.title);
    setEditTargetCount(p.targetCount);
    setEditDataItems(p.dataItems);
    setEditStatus(p.status);
    setEditProgress(p.progress);
    setEditNote(p.note ?? '');
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject) return;
    setIsSavingEdit(true);
    try {
      const updated = await apiFetch<DpiaProject>(API_ENDPOINTS.DPIA.UPDATE(editingProject.id), {
        method: 'PATCH',
        body: JSON.stringify({
          title: editTitle,
          targetCount: editTargetCount,
          dataItems: editDataItems,
          status: editStatus,
          progress: editProgress,
          note: editNote
        })
      });
      setProjects((prev) => prev.map((item) => (item.id === editingProject.id ? updated : item)));
      setEditingProject(null);
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleDelete = async (p: DpiaProject) => {
    if (!confirm(`'${p.title}' 프로젝트를 삭제하시겠습니까?`)) return;
    await apiFetch(API_ENDPOINTS.DPIA.DELETE(p.id), { method: 'DELETE' });
    setProjects((prev) => prev.filter((item) => item.id !== p.id));
  };

  return (
    <div className="space-y-6 w-full text-left pb-12">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl text-[#191c1d] font-bold font-headline-page">개인정보 영향평가 (DPIA)</h1>
          <p className="text-sm text-[#424656] mt-1 font-body-base">
            대규모 개인정보 처리 시스템의 영향평가 수행 현황, 침해 위험 요소 분석 및 보호조치 계획
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-[#004ecb] text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-[#0064ff]"
        >
          + 새 영향평가 프로젝트 생성
        </button>
      </div>

      {loading ? (
        <div className="text-xs text-[#424656]">불러오는 중...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {projects.map((p) => (
            <div key={p.id} className="bg-white border border-[#c2c6d8] rounded-xl p-5 shadow-xs space-y-3">
              <div className="flex justify-between items-center">
                <span className="font-code-mono font-bold text-xs text-[#004ecb]">{p.id}</span>
                <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${
                  p.status === '승인 완료' ? 'bg-[#dcfce7] text-[#166534]' : 'bg-[#fef3c7] text-[#b45309]'
                }`}>
                  {p.status}
                </span>
              </div>
              <h3 className="text-base font-bold text-[#191c1d]">{p.title}</h3>
              <p className="text-xs text-[#424656]">대상 인원: {p.targetCount.toLocaleString()}명 | 개인정보 항목: {p.dataItems}</p>
              <div className="w-full bg-[#e1e3e4] h-1.5 rounded-full overflow-hidden">
                <div className="bg-[#004ecb] h-full rounded-full" style={{ width: `${p.progress}%` }} />
              </div>
              <div className="pt-2 flex justify-between items-center text-xs text-[#004ecb] font-bold border-t border-[#e1e3e4]">
                <span>{p.note ?? '진행 상황 없음'}</span>
                {p.progress < 100 ? (
                  <button onClick={() => advanceProgress(p)} className="hover:underline">진행률 {p.progress}% (+20%)</button>
                ) : (
                  <span>{p.date} 완료</span>
                )}
              </div>
              <div className="flex justify-end gap-3 text-xs pt-1">
                <button onClick={() => openEditModal(p)} className="text-[#424656] hover:text-[#004ecb] font-bold">수정</button>
                <button onClick={() => handleDelete(p)} className="text-red-600 hover:underline font-bold">삭제</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <form onSubmit={handleAdd} className="bg-white rounded-xl shadow-2xl border border-[#c2c6d8] max-w-lg w-full p-6 space-y-4">
            <h3 className="font-headline-page text-sm text-[#191c1d] font-bold border-b border-[#e1e3e4] pb-3">새 영향평가 프로젝트</h3>
            <div>
              <label className="block text-xs font-bold text-[#191c1d] mb-1">프로젝트명</label>
              <input type="text" required value={newTitle} onChange={e => setNewTitle(e.target.value)} className="w-full p-2.5 bg-[#f8f9fa] border border-[#c2c6d8] rounded-lg text-xs" />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#191c1d] mb-1">대상 인원</label>
              <input type="number" min={1} required value={newTargetCount} onChange={e => setNewTargetCount(Number(e.target.value))} className="w-full p-2.5 bg-[#f8f9fa] border border-[#c2c6d8] rounded-lg text-xs" />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#191c1d] mb-1">개인정보 항목</label>
              <input type="text" required placeholder="예: 이름, 이메일, 결제 정보" value={newDataItems} onChange={e => setNewDataItems(e.target.value)} className="w-full p-2.5 bg-[#f8f9fa] border border-[#c2c6d8] rounded-lg text-xs" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 bg-[#f3f4f5] text-[#191c1d] text-xs rounded-lg font-bold">취소</button>
              <button type="submit" className="px-4 py-2 bg-[#004ecb] text-white text-xs rounded-lg font-bold hover:bg-[#0064ff]">생성</button>
            </div>
          </form>
        </div>
      )}

      {editingProject && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <form onSubmit={handleSaveEdit} className="bg-white rounded-xl shadow-2xl border border-[#c2c6d8] max-w-lg w-full p-6 space-y-4">
            <h3 className="font-headline-page text-sm text-[#191c1d] font-bold border-b border-[#e1e3e4] pb-3">영향평가 프로젝트 수정 — {editingProject.id}</h3>
            <div>
              <label className="block text-xs font-bold text-[#191c1d] mb-1">프로젝트명</label>
              <input type="text" required value={editTitle} onChange={e => setEditTitle(e.target.value)} className="w-full p-2.5 bg-[#f8f9fa] border border-[#c2c6d8] rounded-lg text-xs" />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#191c1d] mb-1">대상 인원</label>
              <input type="number" min={1} required value={editTargetCount} onChange={e => setEditTargetCount(Number(e.target.value))} className="w-full p-2.5 bg-[#f8f9fa] border border-[#c2c6d8] rounded-lg text-xs" />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#191c1d] mb-1">개인정보 항목</label>
              <input type="text" required value={editDataItems} onChange={e => setEditDataItems(e.target.value)} className="w-full p-2.5 bg-[#f8f9fa] border border-[#c2c6d8] rounded-lg text-xs" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#191c1d] mb-1">상태</label>
                <select value={editStatus} onChange={e => setEditStatus(e.target.value)} className="w-full p-2.5 bg-[#f8f9fa] border border-[#c2c6d8] rounded-lg text-xs">
                  <option value="평가 진행 중">평가 진행 중</option>
                  <option value="승인 완료">승인 완료</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#191c1d] mb-1">진행률 (%)</label>
                <input type="number" min={0} max={100} value={editProgress} onChange={e => setEditProgress(Number(e.target.value))} className="w-full p-2.5 bg-[#f8f9fa] border border-[#c2c6d8] rounded-lg text-xs" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#191c1d] mb-1">비고</label>
              <input type="text" value={editNote} onChange={e => setEditNote(e.target.value)} className="w-full p-2.5 bg-[#f8f9fa] border border-[#c2c6d8] rounded-lg text-xs" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditingProject(null)} className="px-4 py-2 bg-[#f3f4f5] text-[#191c1d] text-xs rounded-lg font-bold">취소</button>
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
