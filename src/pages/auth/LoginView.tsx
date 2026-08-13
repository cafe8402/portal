import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';

interface LoginViewProps {
  onSwitchToRegister: () => void;
  onSwitchToForgotPassword: () => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onSwitchToRegister, onSwitchToForgotPassword }) => {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await login(email, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : '로그인에 실패했습니다.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F1F5F9] flex items-center justify-center p-6">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-lg border border-slate-200 p-8">
        <div className="flex items-center gap-2 mb-6">
          <span className="material-symbols-outlined text-blue-600 text-[28px]">shield_lock</span>
          <div>
            <h1 className="text-lg font-bold text-slate-800">KSecPortal</h1>
            <p className="text-xs text-slate-500">정보보호 및 ISMS-P 거버넌스 포털</p>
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
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">비밀번호</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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
            {submitting ? '로그인 중...' : '로그인'}
          </button>

          <button
            type="button"
            onClick={onSwitchToForgotPassword}
            className="w-full text-center text-xs text-blue-600 hover:underline font-medium"
          >
            비밀번호를 잊으셨나요?
          </button>
        </form>

        <button
          onClick={onSwitchToRegister}
          className="w-full text-center text-xs text-slate-500 hover:text-slate-700 mt-5 font-medium"
        >
          계정이 없으신가요? 회원가입
        </button>

        <p className="text-[11px] text-slate-400 mt-4 text-center leading-relaxed">
          회원가입 후 관리자 승인이 있어야 로그인할 수 있습니다.
        </p>
      </div>
    </div>
  );
};
