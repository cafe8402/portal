import React, { useEffect, useRef, useState } from 'react';
import { SecReview, ChecklistItem, SecReviewChecklistTemplateItem } from '../../types';
import { apiFetch, apiUpload, downloadFile } from '../../api/client';
import { API_ENDPOINTS } from '../../api/endpoints';

const SYSTEM_TYPES = ['일반', '개인정보', '대외'] as const;
const CLOUD_TYPES = ['Cloud', 'On-Premise', 'Hybrid'] as const;

const STATUS_LABEL: Record<SecReview['status'], string> = {
  REQUESTED: '접수됨',
  REVIEWING: '검토중',
  FOLLOWUP: '후속조치중',
  COMPLETED: '완료'
};

const STATUS_STYLE: Record<SecReview['status'], string> = {
  REQUESTED: 'bg-slate-100 text-slate-700',
  REVIEWING: 'bg-blue-100 text-blue-700',
  FOLLOWUP: 'bg-orange-100 text-orange-700',
  COMPLETED: 'bg-emerald-100 text-emerald-700'
};

const FINAL_RESULT_LABEL: Record<string, string> = {
  APPROVED: '승인',
  CONDITIONAL: '조건부 승인',
  REJECTED: '반려'
};

function groupByCategory<T extends { category: string }>(items: T[]): [string, T[]][] {
  const map = new Map<string, T[]>();
  for (const item of items) {
    if (!map.has(item.category)) map.set(item.category, []);
    map.get(item.category)!.push(item);
  }
  return Array.from(map.entries());
}

// ---------- Request wizard (Stage 1: 사용자 신청) ----------

const RequestWizard: React.FC<{ onCreated: (review: SecReview) => void; onClose: () => void }> = ({ onCreated, onClose }) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [systemType, setSystemType] = useState<typeof SYSTEM_TYPES[number]>('일반');
  const [systemName, setSystemName] = useState('');
  const [ip, setIp] = useState('');
  const [cloudType, setCloudType] = useState<typeof CLOUD_TYPES[number]>('Cloud');
  const [requester, setRequester] = useState('');
  const [diagramFile, setDiagramFile] = useState<File | null>(null);
  const diagramInputRef = useRef<HTMLInputElement>(null);

  const [templateItems, setTemplateItems] = useState<SecReviewChecklistTemplateItem[]>([]);
  const [checklist, setChecklist] = useState<ChecklistItem[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const goToStep2 = async (e: React.FormEvent) => {
    e.preventDefault();
    const template = await apiFetch<SecReviewChecklistTemplateItem[]>(API_ENDPOINTS.SEC_REVIEWS.CHECKLIST_TEMPLATE);
    setTemplateItems(template);
    setChecklist(template.map((t) => ({ category: t.category, item: t.item, checked: false })));
    setStep(2);
  };

  const toggleChecklistItem = (idx: number) => {
    setChecklist((prev) => prev.map((item, i) => (i === idx ? { ...item, checked: !item.checked } : item)));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('systemType', systemType);
      formData.append('systemName', systemName.trim());
      formData.append('ip', ip.trim());
      formData.append('cloudType', cloudType);
      formData.append('requester', requester.trim());
      formData.append('checklist', JSON.stringify(checklist));
      if (diagramFile) formData.append('diagram', diagramFile);

      const created = await apiUpload<SecReview>(API_ENDPOINTS.SEC_REVIEWS.CREATE, formData);
      onCreated(created);
    } finally {
      setIsSubmitting(false);
    }
  };

  const checklistDone = checklist.filter((c) => c.checked).length;

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-xl w-full border border-slate-200 shadow-2xl p-6 space-y-5">
        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
          <h3 className="text-lg font-bold text-slate-900">보안성 심의 신청 ({step}/2)</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-lg font-bold">✕</button>
        </div>

        <div className="flex gap-2">
          {[1, 2].map((s) => (
            <div key={s} className={`flex-1 h-1.5 rounded-full ${s <= step ? 'bg-blue-600' : 'bg-slate-200'}`} />
          ))}
        </div>

        {step === 1 && (
          <form onSubmit={goToStep2} className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">시스템 구분</label>
              <div className="grid grid-cols-3 gap-2">
                {SYSTEM_TYPES.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setSystemType(t)}
                    className={`p-2.5 rounded-lg border text-xs font-bold transition-colors ${
                      systemType === t ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">시스템명</label>
              <input type="text" required value={systemName} onChange={(e) => setSystemName(e.target.value)} className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">IP 주소</label>
                <input type="text" placeholder="예: 10.0.6.40" value={ip} onChange={(e) => setIp(e.target.value)} className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none focus:ring-2 focus:ring-blue-500 font-mono" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">클라우드/온프렘 여부</label>
                <select value={cloudType} onChange={(e) => setCloudType(e.target.value as typeof CLOUD_TYPES[number])} className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none focus:ring-2 focus:ring-blue-500">
                  {CLOUD_TYPES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">신청자 / 요청 부서</label>
              <input type="text" required value={requester} onChange={(e) => setRequester(e.target.value)} className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">시스템 구성도 (선택)</label>
              <button
                type="button"
                onClick={() => diagramInputRef.current?.click()}
                className="w-full flex items-center justify-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 px-3 py-2 rounded-lg text-xs font-bold"
              >
                <span className="material-symbols-outlined text-[16px]">upload_file</span>
                {diagramFile ? diagramFile.name : '파일 선택'}
              </button>
              <input
                ref={diagramInputRef}
                type="file"
                className="hidden"
                onChange={(e) => setDiagramFile(e.target.files?.[0] ?? null)}
              />
            </div>
            <div className="flex justify-end pt-2">
              <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-4 py-2 rounded-lg font-bold">다음</button>
            </div>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleSubmit} className="space-y-3">
            <p className="text-sm font-bold text-slate-700">체크리스트를 점검하세요. ({checklistDone}/{checklist.length})</p>
            {templateItems.length === 0 ? (
              <div className="text-xs text-slate-500 bg-slate-50 border border-slate-100 rounded-lg p-4">
                등록된 체크리스트 항목이 없습니다. 관리 탭에서 먼저 항목을 등록해주세요.
              </div>
            ) : (
              <div className="max-h-72 overflow-y-auto space-y-3 pr-1">
                {groupByCategory(templateItems).map(([category]) => (
                  <div key={category}>
                    <div className="text-[11px] font-bold text-slate-500 uppercase mb-1">{category}</div>
                    <div className="space-y-1.5">
                      {checklist.map((item, idx) => item.category === category && (
                        <label key={idx} className="flex items-center gap-2 text-xs bg-slate-50 border border-slate-100 rounded-lg px-3 py-2 cursor-pointer">
                          <input type="checkbox" checked={item.checked} onChange={() => toggleChecklistItem(idx)} className="rounded text-blue-600 focus:ring-blue-500" />
                          <span className={item.checked ? 'text-slate-800' : 'text-slate-500'}>{item.item}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="flex justify-between pt-2">
              <button type="button" onClick={() => setStep(1)} className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs px-4 py-2 rounded-lg font-medium">이전</button>
              <button type="submit" disabled={isSubmitting} className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs px-4 py-2 rounded-lg font-bold">
                {isSubmitting ? '제출 중...' : '신청 제출'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

// ---------- Detail / stage workflow modal ----------

const DetailModal: React.FC<{
  review: SecReview;
  onClose: () => void;
  onUpdated: (review: SecReview) => void;
  onDeleted: () => void;
}> = ({ review, onClose, onUpdated, onDeleted }) => {
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const [followupNote, setFollowupNote] = useState('');
  const [followupFile, setFollowupFile] = useState<File | null>(null);
  const followupInputRef = useRef<HTMLInputElement>(null);
  const [submittingFollowup, setSubmittingFollowup] = useState(false);

  const [finalResult, setFinalResult] = useState<'APPROVED' | 'CONDITIONAL' | 'REJECTED'>('APPROVED');
  const [resultNote, setResultNote] = useState('');
  const [submittingResult, setSubmittingResult] = useState(false);

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;
    setSubmittingReview(true);
    try {
      const updated = await apiFetch<SecReview>(API_ENDPOINTS.SEC_REVIEWS.SUBMIT_REVIEW(review.id), {
        method: 'PATCH',
        body: JSON.stringify({ reviewComment: reviewComment.trim() })
      });
      onUpdated(updated);
    } finally {
      setSubmittingReview(false);
    }
  };

  const submitFollowup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!followupNote.trim()) return;
    setSubmittingFollowup(true);
    try {
      const formData = new FormData();
      formData.append('followupNote', followupNote.trim());
      if (followupFile) formData.append('file', followupFile);
      const updated = await apiUpload<SecReview>(API_ENDPOINTS.SEC_REVIEWS.SUBMIT_FOLLOWUP(review.id), formData, 'PATCH');
      onUpdated(updated);
    } finally {
      setSubmittingFollowup(false);
    }
  };

  const submitResult = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingResult(true);
    try {
      const updated = await apiFetch<SecReview>(API_ENDPOINTS.SEC_REVIEWS.SUBMIT_RESULT(review.id), {
        method: 'PATCH',
        body: JSON.stringify({ finalResult, note: resultNote.trim() || undefined })
      });
      onUpdated(updated);
    } finally {
      setSubmittingResult(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm(`'${review.projectName}' 심의 건을 삭제하시겠습니까?`)) return;
    await apiFetch(API_ENDPOINTS.SEC_REVIEWS.DELETE(review.id), { method: 'DELETE' });
    onDeleted();
  };

  const canAddFollowup = review.status === 'REVIEWING';
  const canEnterResult = review.status === 'REVIEWING' || review.status === 'FOLLOWUP';

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-xl w-full border border-slate-200 shadow-2xl p-6 space-y-5 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-lg font-bold text-slate-900">{review.projectName}</h3>
            <span className="font-mono text-xs text-slate-400">{review.id}</span>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-lg font-bold">✕</button>
        </div>

        {/* Stage stepper */}
        <div className="flex items-center gap-1">
          {(['REQUESTED', 'REVIEWING', 'FOLLOWUP', 'COMPLETED'] as const).map((s, idx) => {
            const order = ['REQUESTED', 'REVIEWING', 'FOLLOWUP', 'COMPLETED'];
            const reached = order.indexOf(review.status) >= idx || (s === 'FOLLOWUP' && !!review.followupNote) || (s !== 'FOLLOWUP' && order.indexOf(review.status) >= idx);
            return (
              <React.Fragment key={s}>
                {idx > 0 && <div className={`flex-1 h-0.5 ${reached ? 'bg-blue-600' : 'bg-slate-200'}`} />}
                <div className={`text-[10px] font-bold px-2 py-1 rounded-full whitespace-nowrap ${review.status === s ? 'bg-blue-600 text-white' : reached ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-400'}`}>
                  {STATUS_LABEL[s]}
                </div>
              </React.Fragment>
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div><span className="text-slate-500 font-bold">시스템 구분: </span>{review.reviewType}</div>
          <div><span className="text-slate-500 font-bold">클라우드/온프렘: </span>{review.cloudType || '-'}</div>
          <div><span className="text-slate-500 font-bold">IP 주소: </span><span className="font-mono">{review.ipAddress || '-'}</span></div>
          <div><span className="text-slate-500 font-bold">신청자: </span>{review.requester}</div>
          <div><span className="text-slate-500 font-bold">접수일: </span>{review.date}</div>
          <div>
            <span className="text-slate-500 font-bold">시스템 구성도: </span>
            {review.diagram ? (
              <button onClick={() => downloadFile(API_ENDPOINTS.SEC_REVIEWS.DOWNLOAD_DIAGRAM(review.id), review.diagram!.name)} className="text-blue-600 hover:underline font-bold">
                {review.diagram.name}
              </button>
            ) : '-'}
          </div>
        </div>

        <div>
          <div className="text-xs font-bold text-slate-700 mb-2">
            체크리스트 ({review.checklist.filter((c) => c.checked).length}/{review.checklist.length})
          </div>
          <div className="space-y-1.5 max-h-40 overflow-y-auto">
            {review.checklist.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2 text-xs bg-slate-50 border border-slate-100 rounded-lg px-3 py-2">
                <span className={`material-symbols-outlined text-[16px] ${item.checked ? 'text-emerald-600' : 'text-slate-300'}`}>
                  {item.checked ? 'check_circle' : 'radio_button_unchecked'}
                </span>
                <span className="text-slate-400 text-[10px] font-bold">[{item.category}]</span>
                <span className={item.checked ? 'text-slate-800' : 'text-slate-400'}>{item.item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Stage 2: 검토 의견 */}
        <div className="border-t border-slate-100 pt-4">
          <div className="text-xs font-bold text-slate-700 mb-2">담당자 검토 의견</div>
          {review.reviewComment ? (
            <div className="bg-slate-50 border border-slate-100 rounded-lg p-3 text-xs text-slate-700">
              <p className="whitespace-pre-line">{review.reviewComment}</p>
              <div className="text-slate-400 mt-1.5">{review.reviewedBy} • {review.reviewedAt?.replace('T', ' ').slice(0, 16)}</div>
            </div>
          ) : review.status === 'REQUESTED' ? (
            <form onSubmit={submitReview} className="space-y-2">
              <textarea
                required
                rows={3}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="검토 결과에 대한 의견을 입력하세요."
                className="w-full bg-slate-100 px-3 py-2 rounded-lg text-xs border-none focus:ring-2 focus:ring-blue-500"
              />
              <div className="flex justify-end">
                <button type="submit" disabled={submittingReview} className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs px-4 py-2 rounded-lg font-bold">
                  {submittingReview ? '저장 중...' : '검토 완료'}
                </button>
              </div>
            </form>
          ) : (
            <p className="text-xs text-slate-400">대기중</p>
          )}
        </div>

        {/* Stage 3: 후속조치 (optional) */}
        <div className="border-t border-slate-100 pt-4">
          <div className="text-xs font-bold text-slate-700 mb-2">후속조치 (선택)</div>
          {review.followupNote ? (
            <div className="bg-slate-50 border border-slate-100 rounded-lg p-3 text-xs text-slate-700">
              <p className="whitespace-pre-line">{review.followupNote}</p>
              {review.followupFile && (
                <button onClick={() => downloadFile(API_ENDPOINTS.SEC_REVIEWS.DOWNLOAD_FOLLOWUP(review.id), review.followupFile!.name)} className="text-blue-600 hover:underline font-bold mt-1.5 block">
                  {review.followupFile.name}
                </button>
              )}
              <div className="text-slate-400 mt-1.5">{review.followupBy} • {review.followupAt?.replace('T', ' ').slice(0, 16)}</div>
            </div>
          ) : canAddFollowup ? (
            <form onSubmit={submitFollowup} className="space-y-2">
              <textarea
                required
                rows={2}
                value={followupNote}
                onChange={(e) => setFollowupNote(e.target.value)}
                placeholder="후속조치 내용을 입력하세요 (필요 시)."
                className="w-full bg-slate-100 px-3 py-2 rounded-lg text-xs border-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="button"
                onClick={() => followupInputRef.current?.click()}
                className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 px-3 py-1.5 rounded-lg text-[11px] font-bold"
              >
                <span className="material-symbols-outlined text-[14px]">upload_file</span>
                {followupFile ? followupFile.name : '증빙 파일 첨부 (선택)'}
              </button>
              <input ref={followupInputRef} type="file" className="hidden" onChange={(e) => setFollowupFile(e.target.files?.[0] ?? null)} />
              <div className="flex justify-end">
                <button type="submit" disabled={submittingFollowup} className="bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white text-xs px-4 py-2 rounded-lg font-bold">
                  {submittingFollowup ? '저장 중...' : '후속조치 등록'}
                </button>
              </div>
            </form>
          ) : (
            <p className="text-xs text-slate-400">{review.status === 'REQUESTED' ? '검토 완료 후 등록할 수 있습니다.' : '해당 없음'}</p>
          )}
        </div>

        {/* Stage 4: 결과 입력 */}
        <div className="border-t border-slate-100 pt-4">
          <div className="text-xs font-bold text-slate-700 mb-2">최종 결과</div>
          {review.finalResult ? (
            <div className="bg-slate-50 border border-slate-100 rounded-lg p-3 text-xs text-slate-700">
              <span className={`inline-block px-2.5 py-0.5 rounded-full font-bold mb-1.5 ${
                review.finalResult === 'APPROVED' ? 'bg-emerald-100 text-emerald-700' :
                review.finalResult === 'CONDITIONAL' ? 'bg-orange-100 text-orange-700' : 'bg-red-100 text-red-700'
              }`}>
                {FINAL_RESULT_LABEL[review.finalResult]}
              </span>
              <p>{review.decision}</p>
              <div className="text-slate-400 mt-1.5">{review.completedBy} • {review.completedAt?.replace('T', ' ').slice(0, 16)}</div>
            </div>
          ) : canEnterResult ? (
            <form onSubmit={submitResult} className="space-y-2">
              <select value={finalResult} onChange={(e) => setFinalResult(e.target.value as typeof finalResult)} className="w-full bg-slate-100 px-3 py-2 rounded-lg text-xs border-none focus:ring-2 focus:ring-blue-500 font-bold">
                <option value="APPROVED">승인</option>
                <option value="CONDITIONAL">조건부 승인</option>
                <option value="REJECTED">반려</option>
              </select>
              <textarea
                rows={2}
                value={resultNote}
                onChange={(e) => setResultNote(e.target.value)}
                placeholder="결정 사유 (선택)"
                className="w-full bg-slate-100 px-3 py-2 rounded-lg text-xs border-none focus:ring-2 focus:ring-blue-500"
              />
              <div className="flex justify-end">
                <button type="submit" disabled={submittingResult} className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs px-4 py-2 rounded-lg font-bold">
                  {submittingResult ? '저장 중...' : '결과 확정'}
                </button>
              </div>
            </form>
          ) : (
            <p className="text-xs text-slate-400">검토 완료 후 입력할 수 있습니다.</p>
          )}
        </div>

        <div className="flex justify-between items-center pt-2 border-t border-slate-100">
          <button onClick={handleDelete} className="text-xs text-red-600 hover:underline font-bold">삭제</button>
        </div>
      </div>
    </div>
  );
};

// ---------- 관리 탭: 체크리스트 템플릿 관리 ----------

const ChecklistTemplateManager: React.FC = () => {
  const [items, setItems] = useState<SecReviewChecklistTemplateItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [newCategory, setNewCategory] = useState('');
  const [newItem, setNewItem] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editCategory, setEditCategory] = useState('');
  const [editItem, setEditItem] = useState('');

  const load = () => {
    setLoading(true);
    apiFetch<SecReviewChecklistTemplateItem[]>(API_ENDPOINTS.SEC_REVIEWS.CHECKLIST_TEMPLATE)
      .then(setItems)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategory.trim() || !newItem.trim()) return;
    const created = await apiFetch<SecReviewChecklistTemplateItem>(API_ENDPOINTS.SEC_REVIEWS.CREATE_TEMPLATE_ITEM, {
      method: 'POST',
      body: JSON.stringify({ category: newCategory.trim(), item: newItem.trim() })
    });
    setItems((prev) => [...prev, created]);
    setNewCategory('');
    setNewItem('');
  };

  const startEdit = (item: SecReviewChecklistTemplateItem) => {
    setEditingId(item.id);
    setEditCategory(item.category);
    setEditItem(item.item);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId) return;
    const updated = await apiFetch<SecReviewChecklistTemplateItem>(API_ENDPOINTS.SEC_REVIEWS.UPDATE_TEMPLATE_ITEM(editingId), {
      method: 'PATCH',
      body: JSON.stringify({ category: editCategory.trim(), item: editItem.trim() })
    });
    setItems((prev) => prev.map((i) => (i.id === editingId ? updated : i)));
    setEditingId(null);
  };

  const handleDelete = async (item: SecReviewChecklistTemplateItem) => {
    if (!confirm(`'${item.item}' 항목을 삭제하시겠습니까?`)) return;
    await apiFetch(API_ENDPOINTS.SEC_REVIEWS.DELETE_TEMPLATE_ITEM(item.id), { method: 'DELETE' });
    setItems((prev) => prev.filter((i) => i.id !== item.id));
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
        <h3 className="text-sm font-bold text-slate-800 mb-3">체크리스트 항목 추가</h3>
        <form onSubmit={handleAdd} className="flex flex-wrap gap-2 items-end">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">카테고리</label>
            <input
              type="text"
              required
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder="예: Server, DB, Cloud, 중앙관리, Network"
              className="px-3 py-2 bg-slate-100 rounded-lg text-xs border-none focus:ring-2 focus:ring-blue-500 w-48"
            />
          </div>
          <div className="flex-1 min-w-[220px]">
            <label className="block text-[11px] font-bold text-slate-600 mb-1">체크리스트 항목</label>
            <input
              type="text"
              required
              value={newItem}
              onChange={(e) => setNewItem(e.target.value)}
              className="w-full px-3 py-2 bg-slate-100 rounded-lg text-xs border-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-4 py-2 rounded-lg font-bold">추가</button>
        </form>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-6 text-xs text-slate-500">불러오는 중...</div>
        ) : items.length === 0 ? (
          <div className="p-6 text-xs text-slate-500">등록된 체크리스트 항목이 없습니다.</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {groupByCategory<SecReviewChecklistTemplateItem>(items).map(([category, categoryItems]) => (
              <div key={category} className="p-4">
                <div className="text-[11px] font-bold text-slate-500 uppercase mb-2">{category}</div>
                <div className="space-y-1.5">
                  {categoryItems.map((item) =>
                    editingId === item.id ? (
                      <form key={item.id} onSubmit={handleSaveEdit} className="flex flex-wrap gap-2 items-center bg-blue-50 border border-blue-100 rounded-lg p-2">
                        <input type="text" required value={editCategory} onChange={(e) => setEditCategory(e.target.value)} className="px-2 py-1 bg-white rounded border border-slate-200 text-xs w-32" />
                        <input type="text" required value={editItem} onChange={(e) => setEditItem(e.target.value)} className="flex-1 min-w-[160px] px-2 py-1 bg-white rounded border border-slate-200 text-xs" />
                        <button type="submit" className="text-xs font-bold text-blue-600 hover:underline">저장</button>
                        <button type="button" onClick={() => setEditingId(null)} className="text-xs font-bold text-slate-500 hover:underline">취소</button>
                      </form>
                    ) : (
                      <div key={item.id} className="flex items-center justify-between text-xs bg-slate-50 border border-slate-100 rounded-lg px-3 py-2">
                        <span className="text-slate-700">{item.item}</span>
                        <div className="flex gap-2.5 shrink-0 font-bold">
                          <button onClick={() => startEdit(item)} className="text-slate-500 hover:text-blue-600">수정</button>
                          <button onClick={() => handleDelete(item)} className="text-red-600 hover:underline">삭제</button>
                        </div>
                      </div>
                    )
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// ---------- Main view ----------

export const SecReviewView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'requests' | 'manage'>('requests');
  const [reviews, setReviews] = useState<SecReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [selectedReview, setSelectedReview] = useState<SecReview | null>(null);

  useEffect(() => {
    apiFetch<SecReview[]>(API_ENDPOINTS.SEC_REVIEWS.LIST)
      .then(setReviews)
      .finally(() => setLoading(false));
  }, []);

  const requestedCount = reviews.filter((r) => r.status === 'REQUESTED').length;
  const reviewingCount = reviews.filter((r) => r.status === 'REVIEWING').length;
  const followupCount = reviews.filter((r) => r.status === 'FOLLOWUP').length;
  const completedCount = reviews.filter((r) => r.status === 'COMPLETED').length;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">보안성 심의 (Security Review)</h1>
          <p className="text-sm text-slate-500 mt-1">신규 시스템 도입, 외부 아웃소싱 및 서비스 오픈 전 보안 아키텍처 심의 모듈입니다.</p>
        </div>
        {activeTab === 'requests' && (
          <button
            onClick={() => setShowRequestModal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-xs font-semibold"
          >
            + 보안성 심의 신청
          </button>
        )}
      </div>

      <div className="border-b border-slate-200 flex gap-6 text-sm font-bold">
        <button
          onClick={() => setActiveTab('requests')}
          className={`pb-2.5 border-b-2 ${activeTab === 'requests' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
        >
          심의 신청 현황
        </button>
        <button
          onClick={() => setActiveTab('manage')}
          className={`pb-2.5 border-b-2 ${activeTab === 'manage' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
        >
          관리 (체크리스트 템플릿)
        </button>
      </div>

      {activeTab === 'manage' && <ChecklistTemplateManager />}

      {activeTab === 'requests' && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <div className="text-xs text-slate-500 font-bold">접수됨</div>
              <div className="text-2xl font-bold text-slate-800 mt-1">{requestedCount} 건</div>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <div className="text-xs text-slate-500 font-bold">검토중</div>
              <div className="text-2xl font-bold text-blue-600 mt-1">{reviewingCount} 건</div>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <div className="text-xs text-slate-500 font-bold">후속조치중</div>
              <div className="text-2xl font-bold text-orange-600 mt-1">{followupCount} 건</div>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <div className="text-xs text-slate-500 font-bold">완료</div>
              <div className="text-2xl font-bold text-emerald-600 mt-1">{completedCount} 건</div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            {loading ? (
              <div className="p-6 text-sm text-slate-500">불러오는 중...</div>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs text-slate-500 uppercase border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3 font-semibold">심의 ID</th>
                    <th className="px-6 py-3 font-semibold">구분</th>
                    <th className="px-6 py-3 font-semibold">시스템명</th>
                    <th className="px-6 py-3 font-semibold">요청 부서</th>
                    <th className="px-6 py-3 font-semibold">접수일</th>
                    <th className="px-6 py-3 font-semibold">진행 상태</th>
                    <th className="px-6 py-3 font-semibold text-right">상세보기</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {reviews.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50">
                      <td className="px-6 py-4 font-mono text-xs font-bold text-blue-600">{r.id}</td>
                      <td className="px-6 py-4"><span className="bg-slate-100 px-2 py-0.5 rounded text-xs text-slate-700">{r.reviewType}</span></td>
                      <td className="px-6 py-4 font-medium text-slate-800">{r.projectName}</td>
                      <td className="px-6 py-4 text-xs text-slate-600">{r.requester}</td>
                      <td className="px-6 py-4 text-xs font-mono text-slate-500">{r.date}</td>
                      <td className="px-6 py-4">
                        <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${STATUS_STYLE[r.status]}`}>
                          {STATUS_LABEL[r.status]}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button onClick={() => setSelectedReview(r)} className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs px-3 py-1 rounded font-medium">상세보기</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}

      {showRequestModal && (
        <RequestWizard
          onCreated={(created) => {
            setReviews((prev) => [created, ...prev]);
            setShowRequestModal(false);
          }}
          onClose={() => setShowRequestModal(false)}
        />
      )}

      {selectedReview && (
        <DetailModal
          review={selectedReview}
          onClose={() => setSelectedReview(null)}
          onUpdated={(updated) => {
            setReviews((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
            setSelectedReview(updated);
          }}
          onDeleted={() => {
            setReviews((prev) => prev.filter((r) => r.id !== selectedReview.id));
            setSelectedReview(null);
          }}
        />
      )}
    </div>
  );
};
