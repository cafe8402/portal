import React, { useEffect, useState } from 'react';
import { BoardNotice } from '../../types';
import { apiFetch } from '../../api/client';
import { API_ENDPOINTS } from '../../api/endpoints';

export const NoticeView: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedNotice, setSelectedNotice] = useState<BoardNotice | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [notices, setNotices] = useState<BoardNotice[]>([]);
  const [loading, setLoading] = useState(true);

  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('보안공지');
  const [newContent, setNewContent] = useState('');
  const [newIsImportant, setNewIsImportant] = useState(false);

  useEffect(() => {
    apiFetch<BoardNotice[]>(API_ENDPOINTS.BOARD_NOTICES.LIST)
      .then(setNotices)
      .finally(() => setLoading(false));
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const created = await apiFetch<BoardNotice>(API_ENDPOINTS.BOARD_NOTICES.CREATE, {
      method: 'POST',
      body: JSON.stringify({ title: newTitle, category: newCategory, content: newContent, isImportant: newIsImportant })
    });
    setNotices((prev) => [created, ...prev]);
    setNewTitle('');
    setNewContent('');
    setNewIsImportant(false);
    setShowCreateModal(false);
  };

  const [editTitle, setEditTitle] = useState('');
  const [editCategory, setEditCategory] = useState('보안공지');
  const [editContent, setEditContent] = useState('');
  const [editIsImportant, setEditIsImportant] = useState(false);
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const openNotice = (n: BoardNotice) => {
    setSelectedNotice(n);
    setEditTitle(n.title);
    setEditCategory(n.category);
    setEditContent(n.content);
    setEditIsImportant(n.isImportant);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedNotice) return;
    setIsSavingEdit(true);
    try {
      const updated = await apiFetch<BoardNotice>(API_ENDPOINTS.BOARD_NOTICES.UPDATE(selectedNotice.id), {
        method: 'PATCH',
        body: JSON.stringify({ title: editTitle, category: editCategory, content: editContent, isImportant: editIsImportant })
      });
      setNotices((prev) => prev.map((item) => (item.id === selectedNotice.id ? updated : item)));
      setSelectedNotice(null);
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedNotice || !confirm(`'${selectedNotice.title}' 공지사항을 삭제하시겠습니까?`)) return;
    await apiFetch(API_ENDPOINTS.BOARD_NOTICES.DELETE(selectedNotice.id), { method: 'DELETE' });
    setNotices((prev) => prev.filter((item) => item.id !== selectedNotice.id));
    setSelectedNotice(null);
  };

  const filteredNotices = notices.filter(n => {
    const matchesCat = selectedCategory === 'ALL' || n.category === selectedCategory;
    const matchesSearch = n.title.toLowerCase().includes(searchTerm.toLowerCase()) || n.content.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCat && matchesSearch;
  });

  if (loading) {
    return <div className="text-sm text-slate-500">불러오는 중...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">보안 공지사항 (Notice)</h1>
          <p className="text-sm text-slate-500 mt-1">사내 전사 보안 공지 및 KRCERT 취약점 수신 피드 게시판입니다.</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-colors"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          공지사항 작성
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500 font-bold">전체 등록 공지</div>
            <div className="text-2xl font-extrabold text-slate-800 mt-1">{notices.length} 건</div>
          </div>
          <span className="material-symbols-outlined text-3xl text-blue-500 bg-blue-50 p-2 rounded-lg">campaign</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500 font-bold">필독 / 긴급 공지</div>
            <div className="text-2xl font-extrabold text-red-600 mt-1">
              {notices.filter(n => n.isImportant).length} 건
            </div>
          </div>
          <span className="material-symbols-outlined text-3xl text-red-500 bg-red-50 p-2 rounded-lg">priority_high</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500 font-bold">KRCERT 피드 동기화</div>
            <div className="text-2xl font-extrabold text-emerald-600 mt-1">정상 수신중</div>
          </div>
          <span className="material-symbols-outlined text-3xl text-emerald-500 bg-emerald-50 p-2 rounded-lg">rss_feed</span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-sm items-center justify-between">
        <div className="flex gap-2">
          {['ALL', '보안공지', '훈련안내', '정책개정', 'KRCERT'].map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                selectedCategory === cat
                  ? 'bg-slate-800 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat === 'ALL' ? '전체 보기' : cat}
            </button>
          ))}
        </div>
        <input
          type="text"
          placeholder="공지 제목 또는 내용 검색..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="bg-slate-100 px-4 py-2 rounded-lg text-sm border-none focus:ring-2 focus:ring-blue-500 w-64"
        />
      </div>

      {/* Notice Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs text-slate-500 uppercase border-b border-slate-200">
            <tr>
              <th className="px-6 py-3 font-semibold">구분</th>
              <th className="px-6 py-3 font-semibold">제목</th>
              <th className="px-6 py-3 font-semibold">작성자</th>
              <th className="px-6 py-3 font-semibold">등록일</th>
              <th className="px-6 py-3 font-semibold">조회수</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredNotices.map((n) => (
              <tr
                key={n.id}
                onClick={() => openNotice(n)}
                className="hover:bg-slate-50 cursor-pointer transition-colors"
              >
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                    n.isImportant
                      ? 'bg-red-100 text-red-700 border border-red-200'
                      : 'bg-slate-100 text-slate-700'
                  }`}>
                    {n.category}
                  </span>
                </td>
                <td className="px-6 py-4 font-medium text-slate-800 flex items-center gap-2">
                  {n.isImportant && (
                    <span className="material-symbols-outlined text-red-500 text-[18px]">push_pin</span>
                  )}
                  {n.title}
                </td>
                <td className="px-6 py-4 text-xs text-slate-600 whitespace-nowrap">{n.author}</td>
                <td className="px-6 py-4 text-xs text-slate-400 font-mono whitespace-nowrap">{n.date}</td>
                <td className="px-6 py-4 text-xs text-slate-500 font-mono whitespace-nowrap">{n.views}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Detail / Edit Modal */}
      {selectedNotice && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form onSubmit={handleSaveEdit} className="bg-white rounded-2xl max-w-xl w-full border border-slate-200 shadow-2xl p-6 space-y-4">
            <div className="flex justify-between items-start border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900">공지사항 수정 — {selectedNotice.id}</h3>
              <button
                type="button"
                onClick={() => setSelectedNotice(null)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
              >
                ✕
              </button>
            </div>
            <div className="text-xs text-slate-400 font-mono">작성자: {selectedNotice.author} | 등록일: {selectedNotice.date} | 조회수: {selectedNotice.views}</div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">공지 제목</label>
              <input type="text" required value={editTitle} onChange={e => setEditTitle(e.target.value)} className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">카테고리</label>
                <select value={editCategory} onChange={e => setEditCategory(e.target.value)} className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none font-medium">
                  <option value="보안공지">보안공지</option>
                  <option value="훈련안내">훈련안내</option>
                  <option value="정책개정">정책개정</option>
                  <option value="KRCERT">KRCERT</option>
                </select>
              </div>
              <div className="flex items-center pt-5">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                  <input type="checkbox" checked={editIsImportant} onChange={e => setEditIsImportant(e.target.checked)} className="rounded text-blue-600 focus:ring-blue-500" />
                  필독 / 상단 고정
                </label>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">공지 내용</label>
              <textarea rows={5} required value={editContent} onChange={e => setEditContent(e.target.value)} className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div className="flex justify-between items-center pt-2">
              <button type="button" onClick={handleDelete} className="text-xs text-red-600 hover:underline font-bold">삭제</button>
              <div className="flex gap-2">
                <button type="button" onClick={() => setSelectedNotice(null)} className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs px-4 py-2 rounded-lg font-medium">취소</button>
                <button type="submit" disabled={isSavingEdit} className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs px-4 py-2 rounded-lg font-bold">
                  {isSavingEdit ? '저장 중...' : '저장'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form onSubmit={handleCreate} className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 shadow-2xl p-6 space-y-4">
            <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">신규 보안 공지사항 등록</h3>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">공지 제목</label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={e => setNewTitle(e.target.value)}
                placeholder="공지 제목을 입력하세요..."
                className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">카테고리</label>
                <select
                  value={newCategory}
                  onChange={e => setNewCategory(e.target.value)}
                  className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none font-medium"
                >
                  <option value="보안공지">보안공지</option>
                  <option value="훈련안내">훈련안내</option>
                  <option value="정책개정">정책개정</option>
                  <option value="KRCERT">KRCERT</option>
                </select>
              </div>
              <div className="flex items-center pt-5">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newIsImportant}
                    onChange={e => setNewIsImportant(e.target.checked)}
                    className="rounded text-blue-600 focus:ring-blue-500"
                  />
                  필독 / 상단 고정
                </label>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">공지 내용</label>
              <textarea
                rows={4}
                required
                value={newContent}
                onChange={e => setNewContent(e.target.value)}
                placeholder="공지 세부 내용을 작성하세요..."
                className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs px-4 py-2 rounded-lg font-medium"
              >
                취소
              </button>
              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-4 py-2 rounded-lg font-bold"
              >
                게시하기
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
