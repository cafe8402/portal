import React, { useState } from 'react';
import { useTheme } from '../../context/ThemeContext';

export const UiSettingsView: React.FC = () => {
  const { settings, loading, updateSettings, t } = useTheme();
  const [saving, setSaving] = useState(false);
  const [savedMessage, setSavedMessage] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    setSavedMessage(false);
    await updateSettings(settings);
    setSaving(false);
    setSavedMessage(true);
    setTimeout(() => setSavedMessage(false), 2000);
  };

  if (loading) {
    return <div className="text-sm text-slate-500">{t('common_loading')}</div>;
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-2xl font-bold text-slate-800">{t('settings_title')}</h1>
        <p className="text-sm text-slate-500 mt-1">{t('settings_subtitle')}</p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-6">
        <div>
          <h3 className="font-bold text-slate-800 text-sm mb-3">{t('settings_theme_palette')}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { id: 'slate', name: t('settings_theme_slate'), desc: t('settings_theme_slate_desc') },
              { id: 'dark', name: t('settings_theme_dark'), desc: t('settings_theme_dark_desc') },
              { id: 'high-contrast', name: t('settings_theme_contrast'), desc: t('settings_theme_contrast_desc') },
            ].map((th) => (
              <div
                key={th.id}
                onClick={() => updateSettings({ theme: th.id })}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  settings.theme === th.id ? 'border-blue-600 bg-blue-50/50 shadow-sm' : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="font-bold text-sm text-slate-800">{th.name}</div>
                <div className="text-xs text-slate-500 mt-1">{th.desc}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-slate-100 pt-5">
          <h3 className="font-bold text-slate-800 text-sm mb-3">{t('settings_lang_title')}</h3>
          <div className="flex gap-4">
            <label className="flex items-center gap-2 text-sm text-slate-700 font-medium cursor-pointer">
              <input type="radio" name="lang" value="ko" checked={settings.lang === 'ko'} onChange={() => updateSettings({ lang: 'ko' })} className="text-blue-600" />
              {t('settings_lang_ko')}
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-700 font-medium cursor-pointer">
              <input type="radio" name="lang" value="en" checked={settings.lang === 'en'} onChange={() => updateSettings({ lang: 'en' })} className="text-blue-600" />
              {t('settings_lang_en')}
            </label>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-5 flex justify-end items-center gap-3">
          {savedMessage && <span className="text-xs text-emerald-600 font-bold">{t('common_saved')}</span>}
          <button
            onClick={handleSave}
            disabled={saving}
            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold text-xs px-5 py-2.5 rounded-lg shadow-sm"
          >
            {saving ? t('common_saving') : t('settings_save_button')}
          </button>
        </div>
      </div>
    </div>
  );
};
