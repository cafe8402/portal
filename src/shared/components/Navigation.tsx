import React from 'react';
import { NavPath } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

interface NavigationProps {
  currentPath: NavPath;
  onNavigate: (path: NavPath) => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

interface NavItem {
  path: NavPath;
  label: string;
  icon: string;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

export const Navigation: React.FC<NavigationProps> = ({
  currentPath,
  onNavigate,
  isOpenMobile,
  onCloseMobile
}) => {
  const { user } = useAuth();
  const { t } = useTheme();

  const sections: NavSection[] = [
    {
      title: t('nav_section_main'),
      items: [
        { path: 'dashboard', label: t('nav_dashboard'), icon: 'dashboard' },
        { path: 'notice', label: t('nav_notice'), icon: 'campaign' }
      ]
    },
    {
      title: t('nav_section_governance'),
      items: [
        { path: 'risk-management', label: t('nav_risk'), icon: 'gavel' },
        { path: 'committee', label: t('nav_committee'), icon: 'groups' }
      ]
    },
    {
      title: t('nav_section_secops'),
      items: [
        { path: 'vulnerabilities', label: t('nav_vulnerabilities'), icon: 'security_update_warning' },
        { path: 'cce', label: t('nav_cce'), icon: 'checklist' },
        { path: 'secfinding', label: t('nav_secfinding'), icon: 'find_in_page' },
        { path: 'secreview', label: t('nav_secreview'), icon: 'rate_review' },
        { path: 'opstatus', label: t('nav_opstatus'), icon: 'analytics' }
      ]
    },
    {
      title: t('nav_section_asset'),
      items: [{ path: 'asset-inventory', label: t('nav_asset'), icon: 'inventory' }]
    },
    {
      title: t('nav_section_training'),
      items: [
        { path: 'training', label: t('nav_training'), icon: 'school' },
        { path: 'phishing', label: t('nav_phishing'), icon: 'mark_email_unread' }
      ]
    },
    {
      title: t('nav_section_compliance'),
      items: [
        { path: 'compliance', label: t('nav_compliance'), icon: 'verified_user' },
        { path: 'dpia', label: t('nav_dpia'), icon: 'privacy_tip' }
      ]
    },
    {
      title: t('nav_section_knowledge'),
      items: [{ path: 'secdoc', label: t('nav_secdoc'), icon: 'folder_shared' }]
    },
    {
      title: t('nav_section_system'),
      items: [
        { path: 'settings', label: t('nav_settings'), icon: 'tune' },
        { path: 'admin-settings', label: t('nav_admin'), icon: 'settings' }
      ]
    }
  ];

  const handleSelect = (path: NavPath) => {
    onNavigate(path);
    onCloseMobile();
  };

  const navContent = (
    <div className="flex flex-col h-full bg-[#0F172A] text-white select-none">
      {/* Brand Header */}
      <button
        onClick={() => handleSelect('dashboard')}
        className="h-16 flex items-center px-6 space-x-3 border-b border-slate-800 shrink-0 text-left"
      >
        <div className="w-8 h-8 bg-blue-500 rounded flex items-center justify-center text-white font-bold text-base shadow-sm">
          K
        </div>
        <span className="text-white font-bold text-lg tracking-tight">
          {t('brand_name')}
        </span>
      </button>

      {/* Navigation List */}
      <nav className="flex-1 px-4 py-4 space-y-4 overflow-y-auto">
        {sections.map((section, idx) => (
          <div key={idx}>
            <div className="px-3 pb-2 text-[11px] font-bold text-slate-500 tracking-wider uppercase">
              {section.title}
            </div>
            <div className="space-y-1">
              {section.items.map((item) => {
                const isActive = currentPath === item.path;
                return (
                  <button
                    key={item.path}
                    onClick={() => handleSelect(item.path)}
                    className={`w-full flex items-center justify-start text-left space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-blue-600/20 text-blue-400 font-semibold'
                        : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[20px] opacity-80 shrink-0">
                      {item.icon}
                    </span>
                    <span className="text-left flex-1 truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* User / Profile Footer */}
      <div className="p-4 border-t border-slate-800 shrink-0">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-full bg-blue-600/30 flex items-center justify-center text-blue-300 font-bold text-sm ring-2 ring-slate-700 shrink-0">
            {(user?.name ?? '?').slice(0, 1)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{user?.name ?? 'Guest'}</p>
            <p className="text-xs text-slate-500 truncate">{user?.email ?? ''}</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block fixed left-0 top-0 h-screen w-[220px] z-50 shadow-lg">
        {navContent}
      </aside>

      {/* Mobile Backdrop & Drawer */}
      {isOpenMobile && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <div className="relative w-[240px] max-w-full h-full shadow-2xl z-10">
            {navContent}
          </div>
        </div>
      )}
    </>
  );
};
