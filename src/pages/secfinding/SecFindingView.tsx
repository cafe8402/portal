import React, { useEffect, useState } from 'react';
import { SecFinding } from '../../types';
import { apiFetch } from '../../api/client';
import { API_ENDPOINTS } from '../../api/endpoints';

export const SecFindingView: React.FC = () => {
  const [findings, setFindings] = useState<SecFinding[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);

  const [newAuditType, setNewAuditType] = useState('내부감사');
  const [newDomain, setNewDomain] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newRisk, setNewRisk] = useState('Medium');
  const [newAssignee, setNewAssignee] = useState('');
  const [newDueDate, setNewDueDate] = useState('');

  useEffect(() => {
    apiFetch<SecFinding[]>(API_ENDPOINTS.SEC_FINDINGS.LIST)
      .then(setFindings)
      .finally(() => setLoading(false));
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDomain.trim() || !newAssignee.trim() || !newDueDate) return;
    const created = await apiFetch<SecFinding>(API_ENDPOINTS.SEC_FINDINGS.CREATE, {
      method: 'POST',
      body: JSON.stringify({
        auditType: newAuditType,
        domain: newDomain,
        title: newTitle,
        risk: newRisk,
        assignee: newAssignee,
        dueDate: newDueDate
      })
    });
    setFindings((prev) => [created, ...prev]);
    setNewDomain('');
    setNewTitle('');
    setNewAssignee('');
    setNewDueDate('');
    setShowAddModal(false);
  };

  const toggleStatus = async (f: SecFinding) => {
    const nextStatus = f.status === 'RESOLVED' ? 'IN_PROGRESS' : 'RESOLVED';
    const updated = await apiFetch<SecFinding>(API_ENDPOINTS.SEC_FINDINGS.UPDATE_STATUS(f.id), {
      method: 'PATCH',
      body: JSON.stringify({ status: nextStatus })
    });
    setFindings((prev) => prev.map((item) => (item.id === f.id ? updated : item)));
  };

  const [editingFinding, setEditingFinding] = useState<SecFinding | null>(null);
  const [editAuditType, setEditAuditType] = useState('내부감사');
  const [editDomain, setEditDomain] = useState('');
  const [editTitle, setEditTitle] = useState('');
  const [editRisk, setEditRisk] = useState('Medium');
  const [editAssignee, setEditAssignee] = useState('');
  const [editDueDate, setEditDueDate] = useState('');
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const openEditModal = (f: SecFinding) => {
    setEditingFinding(f);
    setEditAuditType(f.auditType);
    setEditDomain(f.domain);
    setEditTitle(f.title);
    setEditRisk(f.risk);
    setEditAssignee(f.assignee);
    setEditDueDate(f.dueDate);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFinding) return;
    setIsSavingEdit(true);
    try {
      const updated = await apiFetch<SecFinding>(API_ENDPOINTS.SEC_FINDINGS.UPDATE(editingFinding.id), {
        method: 'PATCH',
        body: JSON.stringify({ auditType: editAuditType, domain: editDomain, title: editTitle, risk: editRisk, assignee: editAssignee, dueDate: editDueDate })
      });
      setFindings((prev) => prev.map((item) => (item.id === editingFinding.id ? updated : item)));
      setEditingFinding(null);
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleDelete = async (f: SecFinding) => {
    if (!confirm(`'${f.title}' 결함사항을 삭제하시겠습니까?`)) return;
    await apiFetch(API_ENDPOINTS.SEC_FINDINGS.DELETE(f.id), { method: 'DELETE' });
    setFindings((prev) => prev.filter((item) => item.id !== f.id));
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">보안 결함사항 (Findings)</h1>
          <p className="text-sm text-slate-500 mt-1">내부감사, 외부 ISMS-P 심사, 모의해킹에서 지적된 결함 조치 추적 관리 모듈입니다.</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-xs font-semibold"
        >
          + 결함사항 등록
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-500 font-bold">전체 결함 건수</div>
          <div className="text-2xl font-bold text-slate-800 mt-1">{findings.length} 건</div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-500 font-bold">조치 진행 중</div>
          <div className="text-2xl font-bold text-orange-600 mt-1">
            {findings.filter(f => f.status === 'IN_PROGRESS').length} 건
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-500 font-bold">조치 완료 및 검증</div>
          <div className="text-2xl font-bold text-emerald-600 mt-1">
            {findings.filter(f => f.status === 'RESOLVED').length} 건
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-6 text-sm text-slate-500">불러오는 중...</div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500 uppercase border-b border-slate-200">
              <tr>
                <th className="px-6 py-3 font-semibold">결함 ID</th>
                <th className="px-6 py-3 font-semibold">출처</th>
                <th className="px-6 py-3 font-semibold">통제 항목</th>
                <th className="px-6 py-3 font-semibold">결함 내용</th>
                <th className="px-6 py-3 font-semibold">위험도</th>
                <th className="px-6 py-3 font-semibold">담당자</th>
                <th className="px-6 py-3 font-semibold">조치 기한</th>
                <th className="px-6 py-3 font-semibold text-right">상태</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {findings.map((f) => (
                <tr key={f.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 font-mono text-xs font-bold text-blue-600">{f.id}</td>
                  <td className="px-6 py-4"><span className="bg-slate-100 px-2 py-0.5 rounded text-xs text-slate-700">{f.auditType}</span></td>
                  <td className="px-6 py-4 text-xs font-mono font-medium text-slate-600">{f.domain}</td>
                  <td className="px-6 py-4 font-medium text-slate-800">{f.title}</td>
                  <td className="px-6 py-4">
                    <span className={`text-xs px-2 py-0.5 rounded font-bold ${
                      f.risk === 'Critical' ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'
                    }`}>
                      {f.risk}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-xs text-slate-600">{f.assignee}</td>
                  <td className="px-6 py-4 text-xs font-mono text-slate-500">{f.dueDate}</td>
                  <td className="px-6 py-4 text-right space-x-1.5 whitespace-nowrap">
                    <button
                      onClick={() => toggleStatus(f)}
                      className={`text-xs px-2.5 py-0.5 rounded-full font-bold cursor-pointer ${
                        f.status === 'RESOLVED' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                      }`}
                    >
                      {f.status === 'RESOLVED' ? '조치완료' : '조치중'}
                    </button>
                    <button onClick={() => openEditModal(f)} className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-slate-100 text-slate-600 hover:bg-slate-200">수정</button>
                    <button onClick={() => handleDelete(f)} className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-red-50 text-red-600 hover:bg-red-100">삭제</button>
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
            <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">보안 결함사항 등록</h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">출처</label>
                <select value={newAuditType} onChange={e => setNewAuditType(e.target.value)} className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none font-medium">
                  <option value="내부감사">내부감사</option>
                  <option value="외부심사">외부심사</option>
                  <option value="모의해킹">모의해킹</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">위험도</label>
                <select value={newRisk} onChange={e => setNewRisk(e.target.value)} className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none font-medium">
                  <option value="Critical">Critical</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">통제 항목</label>
              <input type="text" required value={newDomain} onChange={e => setNewDomain(e.target.value)} placeholder="예: 2.6 암호화 적용" className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">결함 내용</label>
              <input type="text" required value={newTitle} onChange={e => setNewTitle(e.target.value)} className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">담당자</label>
                <input type="text" required value={newAssignee} onChange={e => setNewAssignee(e.target.value)} className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">조치 기한</label>
                <input type="date" required value={newDueDate} onChange={e => setNewDueDate(e.target.value)} className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none focus:ring-2 focus:ring-blue-500" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowAddModal(false)} className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs px-4 py-2 rounded-lg font-medium">취소</button>
              <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-4 py-2 rounded-lg font-bold">등록</button>
            </div>
          </form>
        </div>
      )}

      {editingFinding && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form onSubmit={handleSaveEdit} className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 shadow-2xl p-6 space-y-4">
            <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">결함사항 수정 — {editingFinding.id}</h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">출처</label>
                <select value={editAuditType} onChange={e => setEditAuditType(e.target.value)} className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none font-medium">
                  <option value="내부감사">내부감사</option>
                  <option value="외부심사">외부심사</option>
                  <option value="모의해킹">모의해킹</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">위험도</label>
                <select value={editRisk} onChange={e => setEditRisk(e.target.value)} className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none font-medium">
                  <option value="Critical">Critical</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">통제 항목</label>
              <input type="text" required value={editDomain} onChange={e => setEditDomain(e.target.value)} className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">결함 내용</label>
              <input type="text" required value={editTitle} onChange={e => setEditTitle(e.target.value)} className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">담당자</label>
                <input type="text" required value={editAssignee} onChange={e => setEditAssignee(e.target.value)} className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">조치 기한</label>
                <input type="date" required value={editDueDate} onChange={e => setEditDueDate(e.target.value)} className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none focus:ring-2 focus:ring-blue-500" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditingFinding(null)} className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs px-4 py-2 rounded-lg font-medium">취소</button>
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
