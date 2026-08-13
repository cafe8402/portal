import React, { useEffect, useState } from 'react';
import { SecDoc } from '../../types';
import { apiFetch, apiUpload, downloadFile } from '../../api/client';
import { API_ENDPOINTS } from '../../api/endpoints';

export const SecDocView: React.FC = () => {
  const [docs, setDocs] = useState<SecDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);

  const [newCategory, setNewCategory] = useState('지침서');
  const [newName, setNewName] = useState('');
  const [newVersion, setNewVersion] = useState('v1.0');
  const [newFile, setNewFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    apiFetch<SecDoc[]>(API_ENDPOINTS.SEC_DOCS.LIST)
      .then(setDocs)
      .finally(() => setLoading(false));
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('category', newCategory);
      formData.append('name', newName);
      formData.append('version', newVersion);
      if (newFile) formData.append('file', newFile);

      const created = await apiUpload<SecDoc>(API_ENDPOINTS.SEC_DOCS.CREATE, formData);
      setDocs((prev) => [created, ...prev]);
      setNewName('');
      setNewVersion('v1.0');
      setNewFile(null);
      setShowAddModal(false);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDownload = (doc: SecDoc) => {
    downloadFile(API_ENDPOINTS.SEC_DOCS.DOWNLOAD(doc.id), doc.name);
  };

  const [editingDoc, setEditingDoc] = useState<SecDoc | null>(null);
  const [editCategory, setEditCategory] = useState('');
  const [editName, setEditName] = useState('');
  const [editVersion, setEditVersion] = useState('');
  const [editFile, setEditFile] = useState<File | null>(null);
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const openEditModal = (doc: SecDoc) => {
    setEditingDoc(doc);
    setEditCategory(doc.category);
    setEditName(doc.name);
    setEditVersion(doc.version);
    setEditFile(null);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDoc) return;
    setIsSavingEdit(true);
    try {
      const formData = new FormData();
      formData.append('category', editCategory);
      formData.append('name', editName);
      formData.append('version', editVersion);
      if (editFile) formData.append('file', editFile);

      const updated = await apiUpload<SecDoc>(API_ENDPOINTS.SEC_DOCS.UPDATE(editingDoc.id), formData, 'PATCH');
      setDocs((prev) => prev.map((item) => (item.id === editingDoc.id ? updated : item)));
      setEditingDoc(null);
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleDelete = async (doc: SecDoc) => {
    if (!confirm(`'${doc.name}' 문서를 삭제하시겠습니까?`)) return;
    await apiFetch(API_ENDPOINTS.SEC_DOCS.DELETE(doc.id), { method: 'DELETE' });
    setDocs((prev) => prev.filter((item) => item.id !== doc.id));
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">보안 문서 관리 (SecDoc)</h1>
          <p className="text-sm text-slate-500 mt-1">사내 정보보호 지침서, 가이드라인, 운영 서식 및 버전 이력 관리 모듈입니다.</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-xs font-semibold"
        >
          + 보안 문서 업로드
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-6 text-sm text-slate-500">불러오는 중...</div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500 uppercase border-b border-slate-200">
              <tr>
                <th className="px-6 py-3 font-semibold">문서 ID</th>
                <th className="px-6 py-3 font-semibold">분류</th>
                <th className="px-6 py-3 font-semibold">문서명</th>
                <th className="px-6 py-3 font-semibold">버전</th>
                <th className="px-6 py-3 font-semibold">최종 개정일</th>
                <th className="px-6 py-3 font-semibold text-right">다운로드</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {docs.map((doc) => (
                <tr key={doc.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 font-mono text-xs font-bold text-blue-600">{doc.id}</td>
                  <td className="px-6 py-4"><span className="bg-slate-100 px-2 py-0.5 rounded text-xs text-slate-700">{doc.category}</span></td>
                  <td className="px-6 py-4 font-medium text-slate-800">{doc.name}</td>
                  <td className="px-6 py-4 font-mono text-xs font-bold text-emerald-600">{doc.version}</td>
                  <td className="px-6 py-4 text-xs font-mono text-slate-500">{doc.updated}</td>
                  <td className="px-6 py-4 text-right space-x-1.5 whitespace-nowrap">
                    <button
                      onClick={() => handleDownload(doc)}
                      disabled={!doc.downloadable}
                      className="bg-slate-100 hover:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700 text-xs px-3 py-1 rounded font-medium inline-flex items-center gap-1"
                    >
                      <span className="material-symbols-outlined text-[14px]">download</span>
                      다운로드
                    </button>
                    <button onClick={() => openEditModal(doc)} className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs px-3 py-1 rounded font-medium">수정</button>
                    <button onClick={() => handleDelete(doc)} className="bg-red-50 hover:bg-red-100 text-red-600 text-xs px-3 py-1 rounded font-medium">삭제</button>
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
            <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">보안 문서 업로드</h3>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">분류</label>
              <select value={newCategory} onChange={e => setNewCategory(e.target.value)} className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none font-medium">
                <option value="지침서">지침서</option>
                <option value="가이드라인">가이드라인</option>
                <option value="양식/서식">양식/서식</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">문서명</label>
              <input type="text" required value={newName} onChange={e => setNewName(e.target.value)} className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">버전</label>
              <input type="text" required value={newVersion} onChange={e => setNewVersion(e.target.value)} className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">파일 (선택)</label>
              <input
                type="file"
                onChange={(e) => setNewFile(e.target.files?.[0] ?? null)}
                className="w-full text-xs file:mr-3 file:px-3 file:py-1.5 file:rounded-lg file:border-0 file:bg-blue-600 file:text-white file:font-bold file:cursor-pointer"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowAddModal(false)} className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs px-4 py-2 rounded-lg font-medium">취소</button>
              <button type="submit" disabled={isUploading} className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs px-4 py-2 rounded-lg font-bold">
                {isUploading ? '업로드 중...' : '등록'}
              </button>
            </div>
          </form>
        </div>
      )}

      {editingDoc && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form onSubmit={handleSaveEdit} className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 shadow-2xl p-6 space-y-4">
            <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">보안 문서 수정 — {editingDoc.id}</h3>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">분류</label>
              <select value={editCategory} onChange={e => setEditCategory(e.target.value)} className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none font-medium">
                <option value="지침서">지침서</option>
                <option value="가이드라인">가이드라인</option>
                <option value="양식/서식">양식/서식</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">문서명</label>
              <input type="text" required value={editName} onChange={e => setEditName(e.target.value)} className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">버전</label>
              <input type="text" required value={editVersion} onChange={e => setEditVersion(e.target.value)} className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">파일 교체 (선택, 미선택 시 기존 파일 유지)</label>
              <input
                type="file"
                onChange={(e) => setEditFile(e.target.files?.[0] ?? null)}
                className="w-full text-xs file:mr-3 file:px-3 file:py-1.5 file:rounded-lg file:border-0 file:bg-blue-600 file:text-white file:font-bold file:cursor-pointer"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditingDoc(null)} className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs px-4 py-2 rounded-lg font-medium">취소</button>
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
