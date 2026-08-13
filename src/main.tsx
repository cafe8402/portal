import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { AuthGate } from './AuthGate';
import { setToken } from './api/client';
import { installMockApi } from './mock/mockApi';
import './index.css';

// Public demo hosting (GitHub → Vercel) has no live backend, so requests are
// served from an in-memory mock instead. Toggle via VITE_MOCK_API — set in
// .env.production so `vite build` defaults to mock mode while local
// `npm run dev` keeps talking to the real Express server.
if (import.meta.env.VITE_MOCK_API === 'true') {
  installMockApi();
  setToken('demo-mock-token');
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <ThemeProvider>
        <AuthGate>
          <App />
        </AuthGate>
      </ThemeProvider>
    </AuthProvider>
  </StrictMode>,
);
