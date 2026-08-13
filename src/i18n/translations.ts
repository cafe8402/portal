export type Lang = 'ko' | 'en';

export const translations = {
  // Brand
  brand_name: { ko: 'KSEC PORTAL', en: 'KSEC PORTAL' },

  // Nav sections
  nav_section_main: { ko: '메인', en: 'Main' },
  nav_section_governance: { ko: '거버넌스 & 정책', en: 'Governance & Policy' },
  nav_section_secops: { ko: '보안 운영', en: 'Security Operations' },
  nav_section_asset: { ko: '자산 & 기술', en: 'Assets & Technology' },
  nav_section_training: { ko: '교육 & 훈련', en: 'Training & Awareness' },
  nav_section_compliance: { ko: '컴플라이언스 & 개인정보', en: 'Compliance & Privacy' },
  nav_section_knowledge: { ko: '지식 & 도구', en: 'Knowledge & Tools' },
  nav_section_system: { ko: '시스템', en: 'System' },

  // Nav items
  nav_dashboard: { ko: '대시보드', en: 'Dashboard' },
  nav_notice: { ko: '보안 공지사항', en: 'Security Notices' },
  nav_risk: { ko: '최신 보안 동향', en: 'Latest Security Trends' },
  nav_committee: { ko: '정보보호위원회', en: 'Security Committee' },
  nav_secfinding: { ko: '보안 결함사항', en: 'Security Findings' },
  nav_vulnerabilities: { ko: '취약점 관리 (CVE)', en: 'Vulnerability Mgmt (CVE)' },
  nav_cce: { ko: '보안 설정 점검 (CCE)', en: 'Config Compliance (CCE)' },
  nav_secreview: { ko: '보안성 심의', en: 'Security Review' },
  nav_opstatus: { ko: '연간 운영현황', en: 'Annual Operations' },
  nav_asset: { ko: 'IT 자산 관리', en: 'IT Asset Management' },
  nav_training: { ko: '보안 교육 & 퀴즈', en: 'Security Training & Quiz' },
  nav_phishing: { ko: '모의 악성메일 훈련', en: 'Phishing Simulation' },
  nav_compliance: { ko: 'ISMS-P 증적관리', en: 'ISMS-P Evidence Mgmt' },
  nav_dpia: { ko: '개인정보영향평가', en: 'Privacy Impact Assessment' },
  nav_secdoc: { ko: '보안 문서 관리', en: 'Security Document Mgmt' },
  nav_settings: { ko: 'UI 환경설정', en: 'UI Settings' },
  nav_admin: { ko: '관리자', en: 'Admin' },

  // Header
  header_menu_open: { ko: '메뉴 열기', en: 'Open menu' },
  header_search_placeholder: { ko: 'CVE ID, 자산명, 통제항목, 보안공지 검색...', en: 'Search CVE ID, assets, controls, notices...' },
  header_notifications: { ko: '알림 센터', en: 'Notifications' },
  header_notifications_title: { ko: '실시간 보안 알림', en: 'Real-time Security Alerts' },
  header_notifications_new: { ko: 'NEW', en: 'NEW' },
  header_notifications_view_all: { ko: '모든 알림 확인', en: 'View all notifications' },
  header_profile_settings: { ko: '프로필 설정', en: 'Profile Settings' },
  header_change_password: { ko: '비밀번호 변경', en: 'Change Password' },
  header_logout: { ko: '로그아웃', en: 'Log Out' },

  // Common
  common_save: { ko: '저장', en: 'Save' },
  common_saving: { ko: '저장 중...', en: 'Saving...' },
  common_saved: { ko: '저장되었습니다', en: 'Saved' },
  common_cancel: { ko: '취소', en: 'Cancel' },
  common_edit: { ko: '수정', en: 'Edit' },
  common_delete: { ko: '삭제', en: 'Delete' },
  common_register: { ko: '등록', en: 'Register' },
  common_loading: { ko: '불러오는 중...', en: 'Loading...' },

  // UI Settings view
  settings_title: { ko: 'UI 테마 및 환경설정 (Settings)', en: 'UI Theme & Preferences (Settings)' },
  settings_subtitle: { ko: '테마 선택 시 화면에 바로 적용되며, 사용자별로 저장됩니다.', en: 'Theme changes apply immediately and are saved per user.' },
  settings_theme_palette: { ko: '테마 팔레트', en: 'Theme Palette' },
  settings_theme_slate: { ko: 'Slate & Sapphire (기본)', en: 'Slate & Sapphire (Default)' },
  settings_theme_slate_desc: { ko: '고대비 세련된 네이비/슬레이트 테마', en: 'A refined, high-contrast navy/slate theme' },
  settings_theme_dark: { ko: 'Dark Mode (다크)', en: 'Dark Mode' },
  settings_theme_dark_desc: { ko: '눈이 편안한 다크 모드', en: 'Easy on the eyes dark theme' },
  settings_theme_contrast: { ko: 'High Contrast (고대비)', en: 'High Contrast' },
  settings_theme_contrast_desc: { ko: '명확한 시인성 고대비 테마', en: 'Clear, highly visible contrast theme' },
  settings_lang_title: { ko: '화면 표시 언어', en: 'Display Language' },
  settings_lang_ko: { ko: '한국어 (Korean)', en: '한국어 (Korean)' },
  settings_lang_en: { ko: 'English (영어)', en: 'English' },
  settings_save_button: { ko: '설정 저장', en: 'Save Settings' },

  // Dashboard
  dashboard_title: { ko: 'KSecPortal 대시보드', en: 'KSecPortal Dashboard' },
} as const;

export type TranslationKey = keyof typeof translations;
