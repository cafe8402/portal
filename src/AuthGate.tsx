import React from 'react';

// Login is intentionally disabled for public demo hosting (GitHub → Vercel) —
// visitors land directly in the app without an account. Re-enable the
// user/loading check + LoginView/RegisterView/ForgotPasswordView rendering
// below before this is used anywhere real auth is required.
export const AuthGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return <>{children}</>;
};
