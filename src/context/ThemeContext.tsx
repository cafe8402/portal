import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { UserSettings } from '../types';
import { apiFetch } from '../api/client';
import { API_ENDPOINTS } from '../api/endpoints';
import { useAuth } from './AuthContext';
import { translations, TranslationKey } from '../i18n/translations';

const DEFAULT_SETTINGS: UserSettings = { theme: 'slate', density: 'comfortable', lang: 'ko' };

interface ThemeContextValue {
  settings: UserSettings;
  loading: boolean;
  updateSettings: (next: Partial<UserSettings>) => Promise<void>;
  t: (key: TranslationKey) => string;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setSettings(DEFAULT_SETTINGS);
      setLoading(false);
      return;
    }
    setLoading(true);
    apiFetch<UserSettings>(API_ENDPOINTS.SETTINGS.GET)
      .then(setSettings)
      .finally(() => setLoading(false));
  }, [user]);

  const updateSettings = useCallback(
    async (next: Partial<UserSettings>) => {
      const merged = { ...settings, ...next };
      setSettings(merged);
      await apiFetch<UserSettings>(API_ENDPOINTS.SETTINGS.UPDATE, {
        method: 'PUT',
        body: JSON.stringify(merged)
      });
    },
    [settings]
  );

  const t = useCallback(
    (key: TranslationKey) => translations[key][settings.lang === 'en' ? 'en' : 'ko'],
    [settings.lang]
  );

  return <ThemeContext.Provider value={{ settings, loading, updateSettings, t }}>{children}</ThemeContext.Provider>;
};

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}

export function themeFilterStyle(theme: string): React.CSSProperties {
  if (theme === 'dark') return { filter: 'invert(0.92) hue-rotate(180deg)' };
  if (theme === 'high-contrast') return { filter: 'contrast(1.5) saturate(1.3)' };
  return {};
}
