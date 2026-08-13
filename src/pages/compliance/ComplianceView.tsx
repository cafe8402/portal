import React, { useState } from 'react';
import { ComplianceControl } from '../../types';
import { downloadFile } from '../../api/client';
import { API_ENDPOINTS } from '../../api/endpoints';
import { BulkImportControl } from '../../shared/components/BulkImportControl';

interface ComplianceViewProps {
  controls: ComplianceControl[];
  onAddEvidenceLink: (controlId: string, name: string, url: string) => Promise<void>;
  onUploadEvidence: (controlId: string, file: File) => Promise<void>;
  onAddControl: (control: {
    domainId: '1' | '2' | '3';
    subCategory: string;
    requirement: string;
    description: string;
    note?: string;
  }) => Promise<void>;
  onUpdateStatus: (controlId: string, status: ComplianceControl['status']) => void;
  onUpdateControl: (controlId: string, fields: { subCategory: string; requirement: string; description: string; note?: string }) => Promise<void>;
  onDeleteControl: (controlId: string) => Promise<void>;
  onDeleteEvidence: (controlId: string, evidenceId: number) => Promise<void>;
  onBulkImported: () => void;
}

export const ComplianceView: React.FC<ComplianceViewProps> = ({
  controls,
  onAddEvidenceLink,
  onUploadEvidence,
  onAddControl,
  onUpdateStatus,
  onUpdateControl,
  onDeleteControl,
  onDeleteEvidence,
  onBulkImported
}) => {
  const [activeTab, setActiveTab] = useState<'all' | '1' | '2' | '3'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | '준수' | '미준수'>('all');

  // Evidence Modal State
  const [selectedControl, setSelectedControl] = useState<ComplianceControl | null>(null);
  const [evidenceLinkName, setEvidenceLinkName] = useState('');
  const [evidenceLinkUrl, setEvidenceLinkUrl] = useState('');
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  // New Assessment Modal State
  const [showNewAssessmentModal, setShowNewAssessmentModal] = useState(false);
  const [newDomainId, setNewDomainId] = useState<'1' | '2' | '3'>('1');
  const [newSubCategory, setNewSubCategory] = useState('');
  const [newRequirement, setNewRequirement] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newNote, setNewNote] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const filteredControls = controls.filter((item) => {
    const matchesDomain = activeTab === 'all' || item.domainId === activeTab;
    const matchesSearch =
      item.id.includes(searchQuery) ||
      item.requirement.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;

    return matchesDomain && matchesSearch && matchesStatus;
  });

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedControl) return;

    setIsUploading(true);
    try {
      if (uploadFile) {
        await onUploadEvidence(selectedControl.id, uploadFile);
      } else if (evidenceLinkName.trim() && evidenceLinkUrl.trim()) {
        await onAddEvidenceLink(selectedControl.id, evidenceLinkName.trim(), evidenceLinkUrl.trim());
      } else {
        return;
      }
      setEvidenceLinkName('');
      setEvidenceLinkUrl('');
      setUploadFile(null);
      setSelectedControl(null);
    } finally {
      setIsUploading(false);
    }
  };

  const handleCreateAssessment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubCategory.trim() || !newRequirement.trim() || !newDescription.trim()) return;

    setIsCreating(true);
    try {
      await onAddControl({
        domainId: newDomainId,
        subCategory: newSubCategory.trim(),
        requirement: newRequirement.trim(),
        description: newDescription.trim(),
        note: newNote.trim() || undefined
      });
      setNewSubCategory('');
      setNewRequirement('');
      setNewDescription('');
      setNewNote('');
      setShowNewAssessmentModal(false);
    } finally {
      setIsCreating(false);
    }
  };

  const handleDownload = async (evidence: ComplianceControl['evidenceFiles'][number]) => {
    if (!evidence.id) return;
    await downloadFile(API_ENDPOINTS.COMPLIANCE.DOWNLOAD_EVIDENCE(evidence.id), evidence.name);
  };

  // Edit Control Modal State
  const [editingControl, setEditingControl] = useState<ComplianceControl | null>(null);
  const [editSubCategory, setEditSubCategory] = useState('');
  const [editRequirement, setEditRequirement] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editNote, setEditNote] = useState('');
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const openEditModal = (control: ComplianceControl) => {
    setEditingControl(control);
    setEditSubCategory(control.subCategory);
    setEditRequirement(control.requirement);
    setEditDescription(control.description);
    setEditNote(control.note ?? '');
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingControl) return;
    setIsSavingEdit(true);
    try {
      await onUpdateControl(editingControl.id, {
        subCategory: editSubCategory,
        requirement: editRequirement,
        description: editDescription,
        note: editNote || undefined
      });
      setEditingControl(null);
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleDeleteControl = async (control: ComplianceControl) => {
    if (!confirm(`'${control.requirement}' 평가 항목을 삭제하시겠습니까?`)) return;
    await onDeleteControl(control.id);
  };

  const handleDeleteEvidenceClick = async (e: React.MouseEvent, controlId: string, evidenceId?: number) => {
    e.stopPropagation();
    if (!evidenceId) return;
    if (!confirm('이 증적을 삭제하시겠습니까?')) return;
    await onDeleteEvidence(controlId, evidenceId);
  };

  return (
    <div className="space-y-6 w-full text-left pb-12">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline-page text-2xl text-[#191c1d] font-bold">
            ISMS-P 증적관리
          </h1>
          <p className="font-body-base text-sm text-[#424656] mt-1">
            도메인 기반 통제 항목 요구사항을 추적하고 관리합니다.
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <BulkImportControl
            templateUrl={API_ENDPOINTS.COMPLIANCE.BULK_TEMPLATE}
            uploadUrl={API_ENDPOINTS.COMPLIANCE.BULK_IMPORT}
            templateFilename="compliance_bulk_template.xlsx"
            onImported={onBulkImported}
          />

          <button className="bg-[#d9dff5] text-[#5c6274] hover:bg-[#c0c6db] px-4 py-2 rounded-lg font-body-base text-xs font-bold transition-colors flex items-center gap-2 border border-[#c2c6d8] cursor-pointer">
            <span className="material-symbols-outlined text-[18px]">
              cloud_download
            </span>
            보고서 내보내기
          </button>

          <button
            onClick={() => setShowNewAssessmentModal(true)}
            className="bg-[#004ecb] text-white hover:bg-[#0064ff] px-4 py-2 rounded-lg font-body-base text-xs font-bold transition-colors flex items-center gap-2 shadow-xs cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            새 평가
          </button>
        </div>
      </div>

      {/* Sub Tabs */}
      <div className="flex gap-6 border-b border-[#c2c6d8] overflow-x-auto text-sm font-bold">
        <button
          onClick={() => setActiveTab('all')}
          className={`px-1 py-3 border-b-2 cursor-pointer whitespace-nowrap ${
            activeTab === 'all'
              ? 'text-[#004ecb] border-[#004ecb]'
              : 'text-[#424656] border-transparent hover:text-[#191c1d]'
          }`}
        >
          전체 현황
        </button>
        <button
          onClick={() => setActiveTab('1')}
          className={`px-1 py-3 border-b-2 cursor-pointer whitespace-nowrap ${
            activeTab === '1'
              ? 'text-[#004ecb] border-[#004ecb]'
              : 'text-[#424656] border-transparent hover:text-[#191c1d]'
          }`}
        >
          관리체계 수립 및 운영
        </button>
        <button
          onClick={() => setActiveTab('2')}
          className={`px-1 py-3 border-b-2 cursor-pointer whitespace-nowrap ${
            activeTab === '2'
              ? 'text-[#004ecb] border-[#004ecb]'
              : 'text-[#424656] border-transparent hover:text-[#191c1d]'
          }`}
        >
          보호대책 요구사항
        </button>
        <button
          onClick={() => setActiveTab('3')}
          className={`px-1 py-3 border-b-2 cursor-pointer whitespace-nowrap ${
            activeTab === '3'
              ? 'text-[#004ecb] border-[#004ecb]'
              : 'text-[#424656] border-transparent hover:text-[#191c1d]'
          }`}
        >
          개인정보 처리 단계별 요구사항
        </button>
      </div>

      {/* Main Table Section */}
      <div className="bg-white border border-[#c2c6d8] rounded-xl shadow-xs overflow-hidden flex flex-col">
        {/* Filter Bar */}
        <div className="p-4 border-b border-[#c2c6d8] flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#f8f9fa]">
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="relative w-full sm:w-64">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#424656] text-[18px]">
                search
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="통제항목 검색..."
                className="w-full pl-9 pr-4 py-1.5 bg-white border border-[#c2c6d8] rounded-lg text-xs font-body-base text-[#191c1d] focus:outline-none focus:ring-2 focus:ring-[#004ecb]"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="font-bold text-[#424656]">상태 필터:</span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setStatusFilter('all')}
                className={`px-3 py-1 rounded-full font-bold cursor-pointer transition-colors ${
                  statusFilter === 'all'
                    ? 'bg-[#004ecb] text-white'
                    : 'text-[#424656] hover:bg-[#e1e3e4]'
                }`}
              >
                전체
              </button>
              <button
                onClick={() => setStatusFilter('준수')}
                className={`px-3 py-1 rounded-full font-bold cursor-pointer transition-colors ${
                  statusFilter === '준수'
                    ? 'bg-[#166534] text-white'
                    : 'text-[#424656] hover:bg-[#e1e3e4]'
                }`}
              >
                준수
              </button>
              <button
                onClick={() => setStatusFilter('미준수')}
                className={`px-3 py-1 rounded-full font-bold cursor-pointer transition-colors ${
                  statusFilter === '미준수'
                    ? 'bg-[#ba1a1a] text-white'
                    : 'text-[#424656] hover:bg-[#e1e3e4]'
                }`}
              >
                미준수
              </button>
            </div>
          </div>
        </div>

        {/* Table Content */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[760px]">
            <thead>
              <tr className="bg-[#f3f4f5] border-b border-[#c2c6d8]">
                <th className="py-3 px-4 text-[11px] font-bold text-[#424656] uppercase tracking-wider w-20">
                  ID
                </th>
                <th className="py-3 px-4 text-[11px] font-bold text-[#424656] uppercase tracking-wider w-36">
                  도메인
                </th>
                <th className="py-3 px-4 text-[11px] font-bold text-[#424656] uppercase tracking-wider">
                  요구사항
                </th>
                <th className="py-3 px-4 text-[11px] font-bold text-[#424656] uppercase tracking-wider w-28">
                  상태
                </th>
                <th className="py-3 px-4 text-[11px] font-bold text-[#424656] uppercase tracking-wider w-56">
                  증적 파일 및 링크
                </th>
                <th className="py-3 px-4 text-[11px] font-bold text-[#424656] uppercase tracking-wider w-20 text-right">
                  작업
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#c2c6d8]/40 text-xs">
              {filteredControls.map((control) => (
                <tr key={control.id} className="hover:bg-[#f8f9fa] transition-colors group">
                  <td className="py-4 px-4 align-top font-code-mono font-bold text-[#191c1d]">
                    {control.id}
                  </td>
                  <td className="py-4 px-4 align-top font-bold text-[#191c1d]">
                    {control.domainName}
                  </td>
                  <td className="py-4 px-4 align-top">
                    <div className="font-bold text-[#191c1d] mb-1">
                      {control.requirement}
                    </div>
                    <div className="text-[#424656] leading-relaxed">
                      {control.description}
                    </div>
                    {control.note && (
                      <div className="mt-1 text-[11px] text-[#b45309] font-medium">
                        * {control.note}
                      </div>
                    )}
                  </td>
                  <td className="py-4 px-4 align-top">
                    <select
                      value={control.status}
                      onChange={(e) =>
                        onUpdateStatus(
                          control.id,
                          e.target.value as ComplianceControl['status']
                        )
                      }
                      className={`px-2.5 py-1 rounded-full font-bold text-xs border cursor-pointer ${
                        control.status === '준수'
                          ? 'bg-[#dcfce7] text-[#166534] border-[#166534]/20'
                          : control.status === '미준수'
                          ? 'bg-[#ffdad6] text-[#93000a] border-[#ba1a1a]/20'
                          : 'bg-[#e1e3e4] text-[#424656] border-[#c2c6d8]'
                      }`}
                    >
                      <option value="준수">준수</option>
                      <option value="미준수">미준수</option>
                      <option value="해당없음">해당없음</option>
                    </select>
                  </td>
                  <td className="py-4 px-4 align-top">
                    <div className="flex flex-col gap-1.5">
                      {control.evidenceFiles.map((file, idx) => (
                        <div key={idx} className="flex items-center gap-1.5">
                          <button
                            onClick={() => file.downloadable && handleDownload(file)}
                            disabled={!file.downloadable && file.type !== 'link'}
                            className="flex items-center gap-1.5 text-[#004ecb] hover:underline text-left font-medium disabled:no-underline disabled:cursor-default flex-1 min-w-0"
                          >
                            <span className="material-symbols-outlined text-[16px] shrink-0">
                              {file.type === 'link' ? 'link' : 'description'}
                            </span>
                            {file.type === 'link' && file.url ? (
                              <a href={file.url} target="_blank" rel="noreferrer" className="hover:underline truncate">
                                {file.name}
                              </a>
                            ) : (
                              <span className="truncate">{file.name}</span>
                            )}
                          </button>
                          <button
                            onClick={(e) => handleDeleteEvidenceClick(e, control.id, file.id)}
                            className="text-[#93000a] hover:underline text-[10px] shrink-0"
                          >
                            삭제
                          </button>
                        </div>
                      ))}

                      <button
                        onClick={() => setSelectedControl(control)}
                        className="mt-1 border border-dashed border-[#c2c6d8] rounded p-1.5 text-center text-[#424656] hover:text-[#004ecb] hover:border-[#004ecb] hover:bg-[#f8f9fa] transition-colors flex items-center justify-center gap-1 font-bold cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[16px]">
                          add
                        </span>
                        증적 추가
                      </button>
                    </div>
                  </td>
                  <td className="py-4 px-4 align-top text-right space-y-1.5">
                    <button onClick={() => openEditModal(control)} className="block w-full text-[#424656] hover:text-[#004ecb] font-bold">수정</button>
                    <button onClick={() => handleDeleteControl(control)} className="block w-full text-[#ba1a1a] hover:underline font-bold">삭제</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="p-4 border-t border-[#c2c6d8] flex items-center justify-between bg-[#f8f9fa] mt-auto text-xs text-[#424656]">
          <span>전체 {controls.length}개 통제항목 중 {filteredControls.length}개 표시</span>
          <div className="flex items-center gap-1 font-code-mono">
            <button className="w-7 h-7 rounded bg-[#004ecb] text-white font-bold flex items-center justify-center">
              1
            </button>
          </div>
        </div>
      </div>

      {/* Add Evidence Modal */}
      {selectedControl && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleUploadSubmit}
            className="bg-white rounded-xl shadow-2xl border border-[#c2c6d8] max-w-md w-full p-6 space-y-4"
          >
            <div className="flex justify-between items-center border-b border-[#e1e3e4] pb-3">
              <h3 className="font-headline-page text-sm text-[#191c1d] font-bold">
                증적 추가 (통제항목 {selectedControl.id})
              </h3>
              <button
                type="button"
                onClick={() => setSelectedControl(null)}
                className="text-[#424656] hover:text-[#191c1d]"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-[#191c1d] mb-1">통제 항목</label>
                <div className="p-2.5 bg-[#f8f9fa] rounded-lg text-[#191c1d] font-bold">
                  {selectedControl.requirement}
                </div>
              </div>

              <div>
                <label className="block font-bold text-[#191c1d] mb-1">파일 업로드</label>
                <input
                  type="file"
                  onChange={(e) => setUploadFile(e.target.files?.[0] ?? null)}
                  className="w-full text-xs file:mr-3 file:px-3 file:py-1.5 file:rounded-lg file:border-0 file:bg-[#004ecb] file:text-white file:font-bold file:cursor-pointer"
                />
              </div>

              <div className="flex items-center gap-2 text-[#424656]">
                <div className="flex-1 h-px bg-[#e1e3e4]" />
                또는 링크로 추가
                <div className="flex-1 h-px bg-[#e1e3e4]" />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="증적명"
                  value={evidenceLinkName}
                  onChange={(e) => setEvidenceLinkName(e.target.value)}
                  disabled={!!uploadFile}
                  className="p-2.5 bg-[#f8f9fa] border border-[#c2c6d8] rounded-lg disabled:opacity-50"
                />
                <input
                  type="text"
                  placeholder="https://..."
                  value={evidenceLinkUrl}
                  onChange={(e) => setEvidenceLinkUrl(e.target.value)}
                  disabled={!!uploadFile}
                  className="p-2.5 bg-[#f8f9fa] border border-[#c2c6d8] rounded-lg disabled:opacity-50"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedControl(null)}
                className="px-4 py-2 bg-[#f3f4f5] text-[#191c1d] text-xs rounded-lg font-bold"
              >
                취소
              </button>
              <button
                type="submit"
                disabled={isUploading || (!uploadFile && !(evidenceLinkName.trim() && evidenceLinkUrl.trim()))}
                className="px-4 py-2 bg-[#004ecb] text-white text-xs rounded-lg font-bold hover:bg-[#0064ff] disabled:opacity-50"
              >
                {isUploading ? '업로드 중...' : '추가 완료'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* New Assessment Modal */}
      {showNewAssessmentModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateAssessment}
            className="bg-white rounded-xl shadow-2xl border border-[#c2c6d8] max-w-lg w-full p-6 space-y-4"
          >
            <div className="flex justify-between items-center border-b border-[#e1e3e4] pb-3">
              <h3 className="font-headline-page text-sm text-[#191c1d] font-bold">새 평가 항목 등록</h3>
              <button
                type="button"
                onClick={() => setShowNewAssessmentModal(false)}
                className="text-[#424656] hover:text-[#191c1d]"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-[#191c1d] mb-1">도메인</label>
                <select
                  value={newDomainId}
                  onChange={(e) => setNewDomainId(e.target.value as '1' | '2' | '3')}
                  className="w-full p-2.5 bg-[#f8f9fa] border border-[#c2c6d8] rounded-lg font-medium"
                >
                  <option value="1">1. 관리체계</option>
                  <option value="2">2. 보호대책</option>
                  <option value="3">3. 개인정보</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-[#191c1d] mb-1">세부 분류</label>
                <input
                  type="text"
                  required
                  value={newSubCategory}
                  onChange={(e) => setNewSubCategory(e.target.value)}
                  placeholder="예: 접근 통제"
                  className="w-full p-2.5 bg-[#f8f9fa] border border-[#c2c6d8] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-bold text-[#191c1d] mb-1">요구사항</label>
                <input
                  type="text"
                  required
                  value={newRequirement}
                  onChange={(e) => setNewRequirement(e.target.value)}
                  className="w-full p-2.5 bg-[#f8f9fa] border border-[#c2c6d8] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-bold text-[#191c1d] mb-1">상세 설명</label>
                <textarea
                  required
                  rows={3}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  className="w-full p-2.5 bg-[#f8f9fa] border border-[#c2c6d8] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-bold text-[#191c1d] mb-1">비고 (선택)</label>
                <input
                  type="text"
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  className="w-full p-2.5 bg-[#f8f9fa] border border-[#c2c6d8] rounded-lg"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowNewAssessmentModal(false)}
                className="px-4 py-2 bg-[#f3f4f5] text-[#191c1d] text-xs rounded-lg font-bold"
              >
                취소
              </button>
              <button
                type="submit"
                disabled={isCreating}
                className="px-4 py-2 bg-[#004ecb] text-white text-xs rounded-lg font-bold hover:bg-[#0064ff] disabled:opacity-50"
              >
                {isCreating ? '등록 중...' : '등록'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Control Modal */}
      {editingControl && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveEdit}
            className="bg-white rounded-xl shadow-2xl border border-[#c2c6d8] max-w-lg w-full p-6 space-y-4"
          >
            <div className="flex justify-between items-center border-b border-[#e1e3e4] pb-3">
              <h3 className="font-headline-page text-sm text-[#191c1d] font-bold">평가 항목 수정 — {editingControl.id}</h3>
              <button type="button" onClick={() => setEditingControl(null)} className="text-[#424656] hover:text-[#191c1d]">✕</button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-[#191c1d] mb-1">세부 분류</label>
                <input type="text" required value={editSubCategory} onChange={(e) => setEditSubCategory(e.target.value)} className="w-full p-2.5 bg-[#f8f9fa] border border-[#c2c6d8] rounded-lg" />
              </div>
              <div>
                <label className="block font-bold text-[#191c1d] mb-1">요구사항</label>
                <input type="text" required value={editRequirement} onChange={(e) => setEditRequirement(e.target.value)} className="w-full p-2.5 bg-[#f8f9fa] border border-[#c2c6d8] rounded-lg" />
              </div>
              <div>
                <label className="block font-bold text-[#191c1d] mb-1">상세 설명</label>
                <textarea required rows={3} value={editDescription} onChange={(e) => setEditDescription(e.target.value)} className="w-full p-2.5 bg-[#f8f9fa] border border-[#c2c6d8] rounded-lg" />
              </div>
              <div>
                <label className="block font-bold text-[#191c1d] mb-1">비고 (선택)</label>
                <input type="text" value={editNote} onChange={(e) => setEditNote(e.target.value)} className="w-full p-2.5 bg-[#f8f9fa] border border-[#c2c6d8] rounded-lg" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditingControl(null)} className="px-4 py-2 bg-[#f3f4f5] text-[#191c1d] text-xs rounded-lg font-bold">취소</button>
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
