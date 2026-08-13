import React, { useRef, useState } from 'react';
import { apiUpload, downloadFile } from '../../api/client';

interface BulkImportResult {
  created: number;
  failed: Array<{ row: number; reason: string }>;
}

export const BulkImportControl: React.FC<{
  templateUrl: string;
  uploadUrl: string;
  templateFilename: string;
  onImported: () => void;
}> = ({ templateUrl, uploadUrl, templateFilename, onImported }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [result, setResult] = useState<BulkImportResult | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    setResult(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await apiUpload<BulkImportResult>(uploadUrl, formData);
      setResult(res);
      if (res.created > 0) onImported();
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => downloadFile(templateUrl, templateFilename)}
        className="bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5"
      >
        <span className="material-symbols-outlined text-[16px]">description</span>
        엑셀 템플릿
      </button>
      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        disabled={isUploading}
        className="bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 disabled:opacity-50"
      >
        <span className="material-symbols-outlined text-[16px]">upload_file</span>
        {isUploading ? '업로드 중...' : '엑셀 업로드'}
      </button>
      <input ref={fileInputRef} type="file" accept=".xlsx" className="hidden" onChange={handleFileChange} />

      {result && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 max-w-md w-full p-6 space-y-3">
            <h3 className="text-base font-bold text-slate-900">엑셀 일괄 등록 결과</h3>
            <div className="text-sm text-slate-700">
              성공: <span className="font-bold text-emerald-600">{result.created}건</span> / 실패: <span className="font-bold text-red-600">{result.failed.length}건</span>
            </div>
            {result.failed.length > 0 && (
              <div className="max-h-48 overflow-y-auto space-y-1 text-xs bg-slate-50 border border-slate-100 rounded-lg p-3">
                {result.failed.map((f, idx) => (
                  <div key={idx} className="text-red-600">{f.row}행: {f.reason}</div>
                ))}
              </div>
            )}
            <div className="flex justify-end pt-2">
              <button onClick={() => setResult(null)} className="bg-slate-800 hover:bg-slate-900 text-white text-xs px-4 py-2 rounded-lg font-bold">
                확인
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
