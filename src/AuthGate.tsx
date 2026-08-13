import React, { useState } from 'react';
import { useAuth } from './context/AuthContext';
import { LoginView } from './pages/auth/LoginView';
import { RegisterView } from './pages/auth/RegisterView';
import { ForgotPasswordView } from './pages/auth/ForgotPasswordView';

type AuthMode = 'login' | 'register' | 'forgot-password';

export const AuthGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();
  const [mode, setMode] = useState<AuthMode>('login');

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F1F5F9] flex items-center justify-center">
        <span className="material-symbols-outlined text-blue-600 text-[32px] animate-spin">progress_activity</span>
      </div>
    );
  }

  if (!user) {
    if (mode === 'register') return <RegisterView onSwitchToLogin={() => setMode('login')} />;
    if (mode === 'forgot-password') return <ForgotPasswordView onSwitchToLogin={() => setMode('login')} />;
    return (
      <LoginView
        onSwitchToRegister={() => setMode('register')}
        onSwitchToForgotPassword={() => setMode('forgot-password')}
      />
    );
  }

  return <>{children}</>;
};
