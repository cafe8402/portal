import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { ChangePasswordModal } from './ChangePasswordModal';

interface HeaderProps {
  onOpenMobileMenu: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onLogout: () => void;
  unreadCount?: number;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenMobileMenu,
  searchQuery,
  onSearchChange,
  onLogout,
  unreadCount = 2
}) => {
  const { user } = useAuth();
  const { t } = useTheme();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);

  const notificationsList = [
    {
      id: 'n1',
      title: '조치 기한 초과 알림',
      msg: 'CVE-2023-4863 패치 기한이 경과되었습니다.',
      time: '10분 전',
      type: 'error'
    },
    {
      id: 'n2',
      title: 'SAST 스캔 완료',
      msg: 'GitHub 저장소 정적 코드 분석이 완료되었습니다. (2건 발견)',
      time: '1시간 전',
      type: 'info'
    },
    {
      id: 'n3',
      title: '증적 검토 요청',
      msg: 'ISMS-P 통제항목 1.1.2 증적이 미제출 상태입니다.',
      time: '3시간 전',
      type: 'warning'
    }
  ];

  return (
    <header className="fixed top-0 left-0 lg:left-[220px] right-0 h-16 bg-white border-b border-slate-200 shadow-xs z-40 flex items-center justify-between px-4 lg:px-8 select-none">
      {/* Left: Mobile Toggle & Global Search */}
      <div className="flex items-center gap-3 flex-1 max-w-xl">
        <button
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
          title={t('header_menu_open')}
        >
          <span className="material-symbols-outlined text-[24px]">menu</span>
        </button>

        <div className="relative flex items-center bg-slate-100 rounded-md w-full max-w-md focus-within:ring-2 focus-within:ring-blue-500 transition-all">
          <span className="material-symbols-outlined text-slate-400 text-[20px] absolute left-3 pointer-events-none">
            search
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-10 pr-8 py-1.5 bg-transparent border-none text-sm text-slate-800 w-full focus:outline-none placeholder:text-slate-400"
            placeholder={t('header_search_placeholder')}
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-3 text-slate-400 hover:text-slate-600 text-xs"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Right: Actions, Notifications, User Profile */}
      <div className="flex items-center space-x-3">
        {/* Notification Bell */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            title={t('header_notifications')}
          >
            <span className="material-symbols-outlined text-[22px]">
              notifications
            </span>
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-600 rounded-full ring-2 ring-white" />
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl shadow-lg border border-slate-200 py-2 z-50">
              <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                <span className="text-sm font-bold text-slate-800">
                  {t('header_notifications_title')}
                </span>
                <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-bold">
                  {unreadCount} {t('header_notifications_new')}
                </span>
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                {notificationsList.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-semibold text-xs text-slate-800">
                        {item.title}
                      </span>
                      <span className="text-[11px] text-slate-400 font-mono">
                        {item.time}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      {item.msg}
                    </p>
                  </div>
                ))}
              </div>
              <div className="px-4 py-2 border-t border-slate-100 text-center bg-slate-50">
                <button
                  onClick={() => setShowNotifications(false)}
                  className="text-xs text-blue-600 font-medium hover:underline"
                >
                  {t('header_notifications_view_all')}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* User Profile Dropdown */}
        <div className="relative pl-3 border-l border-slate-200">
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center space-x-3 hover:opacity-90 transition-opacity text-left"
          >
            <div className="text-right hidden sm:block">
              <div className="text-xs font-bold text-slate-800 leading-none">
                {user?.name ?? 'Guest'}
              </div>
              <div className="text-[10px] text-slate-400 uppercase mt-0.5 font-bold tracking-wider">
                {user?.role ?? ''}
              </div>
            </div>
            <img
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuDZ2AW3WaChElTMmzmO3FnUNXJt8VMyi_k8jOBr-vRDnaejKaaHPGuc1y65gO0vvSf4MyG-TwpTYK2-Woiz5cd2OL0A_ID_NtC1vu6O0d1oHbyN3snaAaPr8P0Tpnb-na4IOwEeSsjWljTS_iog-3COBM_5DKjWvllkavXivJDl6zgOx6ARglCL-_6u_QGLO5f8J-6KTmVZGqvBlroBP29CewwYQyarVBBQZ9dpRgdkrntMEJP-F_gBRw"
              alt="Alex Security Profile"
              className="w-8 h-8 rounded-full object-cover ring-2 ring-slate-200"
            />
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-lg border border-slate-200 py-1.5 z-50">
              <div className="px-4 py-2 border-b border-slate-100">
                <div className="text-xs font-bold text-slate-800">{user?.name ?? 'Guest'}</div>
                <div className="text-[11px] text-slate-400">{user?.email ?? ''}</div>
              </div>
              <button
                onClick={() => setShowProfileMenu(false)}
                className="w-full px-4 py-2 text-left text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-[16px] text-slate-400">account_circle</span>
                {t('header_profile_settings')}
              </button>
              <button
                onClick={() => {
                  setShowProfileMenu(false);
                  setShowChangePassword(true);
                }}
                className="w-full px-4 py-2 text-left text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-[16px] text-slate-400">key</span>
                {t('header_change_password')}
              </button>
              <div className="border-t border-slate-100 my-1" />
              <button
                onClick={() => {
                  setShowProfileMenu(false);
                  onLogout();
                }}
                className="w-full px-4 py-2 text-left text-xs text-red-600 hover:bg-red-50 flex items-center gap-2 font-medium"
              >
                <span className="material-symbols-outlined text-[16px] text-red-500">logout</span>
                {t('header_logout')}
              </button>
            </div>
          )}
        </div>
      </div>

      {showChangePassword && <ChangePasswordModal onClose={() => setShowChangePassword(false)} />}
    </header>
  );
};
