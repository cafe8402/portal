import React, { useEffect, useState } from 'react';
import { CceItem, SeverityLevel } from '../../types';
import { apiFetch } from '../../api/client';
import { API_ENDPOINTS } from '../../api/endpoints';
import { BulkImportControl } from '../../shared/components/BulkImportControl';

const CATEGORY_PRESETS = ['Server', 'DB', 'Cloud', 'Network', 'OS', 'Application'];

export const CceView: React.FC = () => {
  const [items, setItems] = useState<CceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [commentText, setCommentText] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  const [newCategory, setNewCategory] = useState('Server');
  const [newCategoryCustom, setNewCategoryCustom] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newSeverity, setNewSeverity] = useState<SeverityLevel>('MEDIUM');
  const [newAsset, setNewAsset] = useState('');
  const [newAssignee, setNewAssignee] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const reload = () => {
    apiFetch<CceItem[]>(API_ENDPOINTS.CCE.LIST).then((data) => {
      setItems(data);
      if (data.length > 0 && !selectedId) setSelectedId(data[0].id);
    });
  };

  useEffect(() => {
    apiFetch<CceItem[]>(API_ENDPOINTS.CCE.LIST)
      .then((data) => {
        setItems(data);
        if (data.length > 0) setSelectedId(data[0].id);
      })
      .finally(() => setLoading(false));
  }, []);

  const categories = Array.from(new Set(items.map((i) => i.category)));
  const selected = items.find((i) => i.id === selectedId) ?? null;

  const filtered = items.filter((i) => {
    const matchesSearch =
      i.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      i.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      i.asset.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'ALL' || i.category === categoryFilter;
    const matchesStatus = statusFilter === 'ALL' || i.status === statusFilter;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const handleUpdateStatus = async (status: CceItem['status']) => {
    if (!selected) return;
    const updated = await apiFetch<CceItem>(API_ENDPOINTS.CCE.UPDATE(selected.id), {
      method: 'PATCH',
      body: JSON.stringify({ status })
    });
    setItems((prev) => prev.map((i) => (i.id === selected.id ? updated : i)));
  };

  const [isEditingDetail, setIsEditingDetail] = useState(false);
  const [editCategory, setEditCategory] = useState('');
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editSeverity, setEditSeverity] = useState<SeverityLevel>('MEDIUM');
  const [editAsset, setEditAsset] = useState('');
  const [editAssignee, setEditAssignee] = useState('');
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const startEditing = () => {
    if (!selected) return;
    setEditCategory(selected.category);
    setEditTitle(selected.title);
    setEditDescription(selected.description);
    setEditSeverity(selected.severity);
    setEditAsset(selected.asset);
    setEditAssignee(selected.assignee);
    setIsEditingDetail(true);
  };

  const handleSaveDetailEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setIsSavingEdit(true);
    try {
      const updated = await apiFetch<CceItem>(API_ENDPOINTS.CCE.UPDATE(selected.id), {
        method: 'PATCH',
        body: JSON.stringify({
          category: editCategory,
          title: editTitle,
          description: editDescription,
          severity: editSeverity,
          asset: editAsset,
          assignee: editAssignee
        })
      });
      setItems((prev) => prev.map((i) => (i.id === selected.id ? updated : i)));
      setIsEditingDetail(false);
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleDeleteItem = async () => {
    if (!selected || !confirm(`'${selected.title}' 점검 항목을 삭제하시겠습니까?`)) return;
    await apiFetch(API_ENDPOINTS.CCE.DELETE(selected.id), { method: 'DELETE' });
    setItems((prev) => prev.filter((i) => i.id !== selected.id));
    setSelectedId(null);
  };

  const handleSendComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || !commentText.trim()) return;
    const updated = await apiFetch<CceItem>(API_ENDPOINTS.CCE.COMMENTS(selected.id), {
      method: 'POST',
      body: JSON.stringify({ text: commentText.trim() })
    });
    setItems((prev) => prev.map((i) => (i.id === selected.id ? updated : i)));
    setCommentText('');
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const category = newCategory === '직접입력' ? newCategoryCustom.trim() : newCategory;
    if (!category || !newTitle.trim() || !newDescription.trim() || !newAsset.trim() || !newAssignee.trim()) return;

    setIsCreating(true);
    try {
      const created = await apiFetch<CceItem>(API_ENDPOINTS.CCE.CREATE, {
        method: 'POST',
        body: JSON.stringify({
          category,
          title: newTitle.trim(),
          description: newDescription.trim(),
          severity: newSeverity,
          asset: newAsset.trim(),
          assignee: newAssignee.trim()
        })
      });
      setItems((prev) => [created, ...prev]);
      setSelectedId(created.id);
      setNewCategory('Server');
      setNewCategoryCustom('');
      setNewTitle('');
      setNewDescription('');
      setNewAsset('');
      setNewAssignee('');
      setShowAddModal(false);
    } finally {
      setIsCreating(false);
    }
  };

  const statusBadge = (status: CceItem['status']) => {
    if (status === '양호') return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#dcfce7] text-[#166534]">양호</span>;
    if (status === '취약') return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#ffdad6] text-[#93000a]">취약</span>;
    return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#e1e3e4] text-[#424656]">미점검</span>;
  };

  const severityBadge = (severity: SeverityLevel) => {
    const color =
      severity === 'CRITICAL' ? 'text-[#ba1a1a]' :
      severity === 'HIGH' ? 'text-[#b45309]' :
      severity === 'MEDIUM' ? 'text-[#575e70]' : 'text-[#424656]';
    return <span className={`font-code-mono text-xs font-bold ${color}`}>{severity}</span>;
  };

  if (loading) {
    return <div className="text-sm text-[#424656] px-4 lg:px-8 pt-4">불러오는 중...</div>;
  }

  return (
    <div className="flex flex-col w-full h-full max-w-[1600px] mx-auto pb-8">
      {/* Header / Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 px-4 lg:px-8 pt-4 pb-4">
        <div>
          <h1 className="font-headline-page text-2xl text-[#191c1d] font-bold">보안 설정 점검 (CCE)</h1>
          <p className="font-body-base text-sm text-[#424656]">
            서버, DB, 클라우드 등 사내 보안 체크리스트 항목을 자유롭게 등록하고 점검합니다.
          </p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto flex-wrap">
          <div className="relative w-full sm:w-56">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-[#424656]">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="점검 항목 검색..."
              className="w-full pl-9 pr-4 py-1.5 bg-[#f3f4f5] border border-[#c2c6d8] rounded-lg text-sm text-[#191c1d] focus:outline-none focus:ring-2 focus:ring-[#004ecb]"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-9 px-3 bg-white border border-[#c2c6d8] rounded-lg text-xs font-code-mono text-[#191c1d] focus:outline-none"
          >
            <option value="ALL">전체 카테고리</option>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 px-3 bg-white border border-[#c2c6d8] rounded-lg text-xs font-code-mono text-[#191c1d] focus:outline-none"
          >
            <option value="ALL">전체 상태</option>
            <option value="양호">양호</option>
            <option value="취약">취약</option>
            <option value="미점검">미점검</option>
          </select>

          <BulkImportControl
            templateUrl={API_ENDPOINTS.CCE.BULK_TEMPLATE}
            uploadUrl={API_ENDPOINTS.CCE.BULK_IMPORT}
            templateFilename="cce_bulk_template.xlsx"
            onImported={reload}
          />

          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center justify-center h-9 px-4 bg-[#004ecb] text-white rounded-lg hover:bg-[#0064ff] transition-colors shadow-xs whitespace-nowrap gap-1.5 font-bold text-xs cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            점검 항목 등록
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 px-4 lg:px-8 flex-1 min-h-0">
        {/* Left: Table Section */}
        <div className="flex-1 bg-white rounded-xl shadow-xs border border-[#c2c6d8] flex flex-col min-w-0 overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b border-[#c2c6d8]/60 bg-[#f8f9fa]">
            <h2 className="font-section-title text-sm text-[#191c1d] font-bold">점검 항목 목록</h2>
            <span className="font-code-mono text-xs text-[#424656] bg-[#e1e3e4] px-2.5 py-0.5 rounded font-bold">
              총: {filtered.length}
            </span>
          </div>

          <div className="flex-1 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[#f8f9fa] border-b border-[#c2c6d8]">
                <tr>
                  <th className="px-4 py-3 font-label-caps text-[11px] text-[#424656]">ID</th>
                  <th className="px-4 py-3 font-label-caps text-[11px] text-[#424656]">카테고리</th>
                  <th className="px-4 py-3 font-label-caps text-[11px] text-[#424656]">점검 항목</th>
                  <th className="px-4 py-3 font-label-caps text-[11px] text-[#424656]">위험도</th>
                  <th className="px-4 py-3 font-label-caps text-[11px] text-[#424656]">상태</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#c2c6d8]/30">
                {filtered.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => setSelectedId(item.id)}
                    className={`hover:bg-[#f3f4f5] transition-colors cursor-pointer ${
                      selectedId === item.id ? 'bg-[#0064ff]/10 font-medium' : ''
                    }`}
                  >
                    <td className="px-4 py-3 font-code-mono text-xs text-[#004ecb] font-bold">{item.id}</td>
                    <td className="px-4 py-3">
                      <span className="bg-[#e1e3e4] px-2 py-0.5 rounded text-xs text-[#424656] font-medium">{item.category}</span>
                    </td>
                    <td className="px-4 py-3 font-body-base text-xs text-[#191c1d] truncate max-w-[220px]">{item.title}</td>
                    <td className="px-4 py-3">{severityBadge(item.severity)}</td>
                    <td className="px-4 py-3">{statusBadge(item.status)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Detail Panel */}
        {selected && !isEditingDetail && (
          <div className="w-full lg:w-[420px] xl:w-[460px] bg-white rounded-xl shadow-md border border-[#c2c6d8] flex flex-col shrink-0 min-h-[580px]">
            <div className="p-5 border-b border-[#c2c6d8] bg-[#f8f9fa]">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-headline-page text-lg text-[#191c1d] font-bold">{selected.id}</h3>
                <div className="flex items-center gap-1.5">
                  <select
                    value={selected.status}
                    onChange={(e) => handleUpdateStatus(e.target.value as CceItem['status'])}
                    className="text-xs bg-white border border-[#c2c6d8] rounded-md px-2 py-1 font-bold text-[#191c1d]"
                  >
                    <option value="미점검">미점검</option>
                    <option value="양호">양호</option>
                    <option value="취약">취약</option>
                  </select>
                  <button onClick={startEditing} className="text-xs text-[#424656] hover:text-[#004ecb] font-bold px-1.5">수정</button>
                  <button onClick={handleDeleteItem} className="text-xs text-[#ba1a1a] hover:underline font-bold px-1.5">삭제</button>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mb-3">
                <span className="bg-[#e1e3e4] px-2.5 py-0.5 rounded text-xs text-[#424656] font-bold">{selected.category}</span>
                {severityBadge(selected.severity)}
              </div>

              <p className="font-body-base text-xs text-[#424656] leading-relaxed bg-white p-3 rounded-lg border border-[#e1e3e4]">
                {selected.description}
              </p>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-xs">
                <div>
                  <div className="font-label-caps text-[#424656] mb-0.5">대상 자산</div>
                  <div className="font-body-base text-[#191c1d] font-bold">{selected.asset}</div>
                </div>
                <div>
                  <div className="font-label-caps text-[#424656] mb-0.5">담당자</div>
                  <div className="font-body-base text-[#191c1d] font-medium">{selected.assignee}</div>
                </div>
                <div>
                  <div className="font-label-caps text-[#424656] mb-0.5">최근 점검일</div>
                  <div className="font-code-mono text-[#191c1d]">{selected.checkedDate ?? '미점검'}</div>
                </div>
              </div>

              <hr className="border-[#e1e3e4]" />

              <div>
                <h4 className="font-section-title text-xs text-[#191c1d] mb-3 font-bold uppercase tracking-wider">
                  점검 이력 및 활동
                </h4>
                <div className="space-y-4 pl-4 border-l-2 border-[#e1e3e4]">
                  {selected.timeline.map((item) => (
                    <div key={item.id} className="relative">
                      <div className="bg-[#f8f9fa] p-3 rounded-lg border border-[#e1e3e4]">
                        <div className="flex justify-between items-start mb-1">
                          <span className="font-body-base text-[#191c1d] font-bold text-xs">{item.author}</span>
                          <span className="font-code-mono text-[10px] text-[#424656]">{item.timestamp}</span>
                        </div>
                        <p className="font-body-base text-xs text-[#424656]">{item.text}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <form onSubmit={handleSendComment} className="p-3 border-t border-[#c2c6d8] bg-[#f8f9fa] mt-auto">
              <div className="flex items-end gap-2">
                <textarea
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  rows={2}
                  placeholder="점검 메모 추가..."
                  className="w-full bg-white border border-[#c2c6d8] rounded-lg p-2.5 text-xs text-[#191c1d] focus:ring-2 focus:ring-[#004ecb] focus:outline-none resize-none"
                />
                <button
                  type="submit"
                  className="flex items-center justify-center h-9 w-9 bg-[#004ecb] text-white rounded-lg hover:bg-[#0064ff] transition-transform active:scale-95 shrink-0 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">send</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {selected && isEditingDetail && (
          <form
            onSubmit={handleSaveDetailEdit}
            className="w-full lg:w-[420px] xl:w-[460px] bg-white rounded-xl shadow-md border border-[#c2c6d8] flex flex-col shrink-0 min-h-[580px] p-5 space-y-3"
          >
            <div className="flex justify-between items-center border-b border-[#e1e3e4] pb-3">
              <h3 className="font-headline-page text-base text-[#191c1d] font-bold">점검 항목 수정 — {selected.id}</h3>
              <button type="button" onClick={() => setIsEditingDetail(false)} className="text-[#424656] hover:text-[#191c1d]">✕</button>
            </div>
            <div className="space-y-3 text-xs overflow-y-auto flex-1">
              <div>
                <label className="block font-bold text-[#191c1d] mb-1">카테고리</label>
                <input type="text" required value={editCategory} onChange={(e) => setEditCategory(e.target.value)} className="w-full p-2 bg-[#f8f9fa] border border-[#c2c6d8] rounded-lg" />
              </div>
              <div>
                <label className="block font-bold text-[#191c1d] mb-1">점검 항목명</label>
                <input type="text" required value={editTitle} onChange={(e) => setEditTitle(e.target.value)} className="w-full p-2 bg-[#f8f9fa] border border-[#c2c6d8] rounded-lg" />
              </div>
              <div>
                <label className="block font-bold text-[#191c1d] mb-1">점검 기준 설명</label>
                <textarea required rows={3} value={editDescription} onChange={(e) => setEditDescription(e.target.value)} className="w-full p-2 bg-[#f8f9fa] border border-[#c2c6d8] rounded-lg" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#191c1d] mb-1">위험도</label>
                  <select value={editSeverity} onChange={(e) => setEditSeverity(e.target.value as SeverityLevel)} className="w-full p-2 bg-white border border-[#c2c6d8] rounded-lg font-bold">
                    <option value="CRITICAL">CRITICAL</option>
                    <option value="HIGH">HIGH</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="LOW">LOW</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-[#191c1d] mb-1">대상 자산</label>
                  <input type="text" required value={editAsset} onChange={(e) => setEditAsset(e.target.value)} className="w-full p-2 bg-[#f8f9fa] border border-[#c2c6d8] rounded-lg" />
                </div>
              </div>
              <div>
                <label className="block font-bold text-[#191c1d] mb-1">담당자</label>
                <input type="text" required value={editAssignee} onChange={(e) => setEditAssignee(e.target.value)} className="w-full p-2 bg-[#f8f9fa] border border-[#c2c6d8] rounded-lg" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-[#e1e3e4]">
              <button type="button" onClick={() => setIsEditingDetail(false)} className="px-4 py-2 bg-[#f3f4f5] text-[#191c1d] text-xs rounded-lg font-bold">취소</button>
              <button type="submit" disabled={isSavingEdit} className="px-4 py-2 bg-[#004ecb] text-white text-xs rounded-lg font-bold hover:bg-[#0064ff] disabled:opacity-50">
                {isSavingEdit ? '저장 중...' : '저장'}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Add Item Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreate}
            className="bg-white rounded-xl shadow-2xl border border-[#c2c6d8] max-w-lg w-full p-6 space-y-4"
          >
            <div className="flex justify-between items-center border-b border-[#e1e3e4] pb-3">
              <h3 className="font-headline-page text-base text-[#191c1d] font-bold">신규 점검 항목 등록</h3>
              <button type="button" onClick={() => setShowAddModal(false)} className="text-[#424656] hover:text-[#191c1d]">✕</button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-[#191c1d] mb-1">카테고리</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full p-2 bg-white border border-[#c2c6d8] rounded-lg font-bold"
                >
                  {CATEGORY_PRESETS.map((c) => <option key={c} value={c}>{c}</option>)}
                  <option value="직접입력">직접입력...</option>
                </select>
                {newCategory === '직접입력' && (
                  <input
                    type="text"
                    required
                    placeholder="카테고리명 입력"
                    value={newCategoryCustom}
                    onChange={(e) => setNewCategoryCustom(e.target.value)}
                    className="w-full mt-2 p-2 bg-[#f8f9fa] border border-[#c2c6d8] rounded-lg"
                  />
                )}
              </div>

              <div>
                <label className="block font-bold text-[#191c1d] mb-1">점검 항목명</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full p-2 bg-[#f8f9fa] border border-[#c2c6d8] rounded-lg"
                />
              </div>

              <div>
                <label className="block font-bold text-[#191c1d] mb-1">점검 기준 설명</label>
                <textarea
                  required
                  rows={3}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  className="w-full p-2 bg-[#f8f9fa] border border-[#c2c6d8] rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#191c1d] mb-1">위험도</label>
                  <select
                    value={newSeverity}
                    onChange={(e) => setNewSeverity(e.target.value as SeverityLevel)}
                    className="w-full p-2 bg-white border border-[#c2c6d8] rounded-lg font-bold"
                  >
                    <option value="CRITICAL">CRITICAL</option>
                    <option value="HIGH">HIGH</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="LOW">LOW</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-[#191c1d] mb-1">대상 자산</label>
                  <input
                    type="text"
                    required
                    value={newAsset}
                    onChange={(e) => setNewAsset(e.target.value)}
                    className="w-full p-2 bg-[#f8f9fa] border border-[#c2c6d8] rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-[#191c1d] mb-1">담당자</label>
                <input
                  type="text"
                  required
                  value={newAssignee}
                  onChange={(e) => setNewAssignee(e.target.value)}
                  className="w-full p-2 bg-[#f8f9fa] border border-[#c2c6d8] rounded-lg"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 bg-[#f3f4f5] text-[#191c1d] text-xs rounded-lg font-bold">
                취소
              </button>
              <button type="submit" disabled={isCreating} className="px-4 py-2 bg-[#004ecb] text-white text-xs rounded-lg font-bold hover:bg-[#0064ff] disabled:opacity-50">
                {isCreating ? '등록 중...' : '등록'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
