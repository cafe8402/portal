import React, { useState } from 'react';
import { apiFetch } from '../../api/client';
import { API_ENDPOINTS } from '../../api/endpoints';

export const ForgotPasswordView: React.FC<{ onSwitchToLogin: () => void }> = ({ onSwitchToLogin }) => {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const result = await apiFetch<{ message: string }>(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, {
        method: 'POST',
        body: JSON.stringify({ email })
      });
      setMessage(result.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : '요청에 실패했습니다.');
    } finally {
      setSubmitting(false);
    }
  };

  if (message) {
    return (
      <div className="min-h-screen bg-[#F1F5F9] flex items-center justify-center p-6">
        <div className="w-full max-w-sm bg-white rounded-2xl shadow-lg border border-slate-200 p-8 text-center space-y-4">
          <span className="material-symbols-outlined text-blue-600 text-[40px]">mark_email_read</span>
          <h1 className="text-base font-bold text-slate-800">요청 접수 완료</h1>
          <p className="text-sm text-slate-600">{message}</p>
          <button
            onClick={onSwitchToLogin}
            className="w-full bg-slate-800 hover:bg-slate-900 text-white text-sm font-bold py-2.5 rounded-lg transition-colors"
          >
            로그인 화면으로
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F1F5F9] flex items-center justify-center p-6">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-lg border border-slate-200 p-8">
        <div className="flex items-center gap-2 mb-6">
          <span className="material-symbols-outlined text-blue-600 text-[28px]">lock_reset</span>
          <div>
            <h1 className="text-lg font-bold text-slate-800">비밀번호 찾기</h1>
            <p className="text-xs text-slate-500">가입한 이메일로 재설정을 요청합니다</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">이메일</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 bg-slate-100 rounded-lg text-sm border border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {error && (
            <div className="text-xs text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-bold py-2.5 rounded-lg transition-colors"
          >
            {submitting ? '요청 중...' : '재설정 요청'}
          </button>
        </form>

        <p className="text-[11px] text-slate-400 mt-4 text-center leading-relaxed">
          이메일 발송 대신, 관리자가 승인하면 임시 비밀번호가 발급됩니다.
        </p>

        <button
          onClick={onSwitchToLogin}
          className="w-full text-center text-xs text-slate-500 hover:text-slate-700 mt-4 font-medium"
        >
          로그인 화면으로 돌아가기
        </button>
      </div>
    </div>
  );
};
