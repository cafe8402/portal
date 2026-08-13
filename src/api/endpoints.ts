// KSecPortal API Route Specifications & Client Helper
export const API_ENDPOINTS = {
  // 인증 (Auth)
  AUTH: {
    LOGIN: '/api/auth/login',
    REGISTER: '/api/auth/register',
    ME: '/api/auth/me',
    FORGOT_PASSWORD: '/api/auth/forgot-password',
    CHANGE_PASSWORD: '/api/auth/me/password',
  },

  // 관리자 (사용자 승인 / 비밀번호 관리 / 감사로그)
  ADMIN: {
    USERS: '/api/admin/users',
    CREATE_USER: '/api/admin/users',
    UPDATE_USER: (id: string) => `/api/admin/users/${id}`,
    DELETE_USER: (id: string) => `/api/admin/users/${id}`,
    APPROVE_USER: (id: string) => `/api/admin/users/${id}/approve`,
    REJECT_USER: (id: string) => `/api/admin/users/${id}/reject`,
    RESET_USER_PASSWORD: (id: string) => `/api/admin/users/${id}/reset-password`,
    PASSWORD_RESETS: '/api/admin/password-resets',
    RESOLVE_PASSWORD_RESET: (id: string) => `/api/admin/password-resets/${id}/resolve`,
    AUDIT_LOGS: '/api/admin/audit-logs',
  },

  // 취약점 (Vulnerabilities)
  VULNERABILITIES: {
    LIST: '/api/vulnerabilities',
    STATS: '/api/vulnerabilities/stats',
    CREATE: '/api/vulnerabilities',
    BY_ID: (id: string | number) => `/api/vulnerabilities/${id}`,
    UPDATE: (id: string | number) => `/api/vulnerabilities/${id}`,
    DELETE: (id: string | number) => `/api/vulnerabilities/${id}`,
    COMMENTS: (id: string | number) => `/api/vulnerabilities/${id}/comments`,
  },

  // 자산 관리 (Assets)
  ASSETS: {
    LIST: '/api/assets',
    CREATE: '/api/assets',
    BY_ID: (id: string | number) => `/api/assets/${id}`,
    UPDATE: (id: string | number) => `/api/assets/${id}`,
    DELETE: (id: string | number) => `/api/assets/${id}`,
    TYPE_STATS: '/api/assets/types/stats',
    BULK_TEMPLATE: '/api/assets/bulk/template',
    BULK_IMPORT: '/api/assets/bulk',
  },

  // ISMS-P 증적관리 (Compliance Controls)
  COMPLIANCE: {
    CONTROLS: '/api/compliance/controls',
    CREATE_CONTROL: '/api/compliance/controls',
    UPDATE_CONTROL: (id: string | number) => `/api/compliance/controls/${id}`,
    DELETE_CONTROL: (id: string | number) => `/api/compliance/controls/${id}`,
    SUMMARY: '/api/compliance/summary',
    UPDATE_STATUS: (id: string | number) => `/api/compliance/controls/${id}/status`,
    ADD_EVIDENCE: (id: string | number) => `/api/compliance/controls/${id}/evidence`,
    UPLOAD_EVIDENCE: (id: string | number) => `/api/compliance/controls/${id}/evidence/upload`,
    DOWNLOAD_EVIDENCE: (evidenceId: string | number) => `/api/compliance/evidence/${evidenceId}/download`,
    DELETE_EVIDENCE: (evidenceId: string | number) => `/api/compliance/evidence/${evidenceId}`,
    BULK_TEMPLATE: '/api/compliance/controls/bulk/template',
    BULK_IMPORT: '/api/compliance/controls/bulk',
  },

  // 보안 설정 점검 (CCE)
  CCE: {
    LIST: '/api/cce',
    STATS: '/api/cce/stats',
    CREATE: '/api/cce',
    BY_ID: (id: string) => `/api/cce/${id}`,
    UPDATE: (id: string) => `/api/cce/${id}`,
    DELETE: (id: string) => `/api/cce/${id}`,
    COMMENTS: (id: string) => `/api/cce/${id}/comments`,
    BULK_TEMPLATE: '/api/cce/bulk/template',
    BULK_IMPORT: '/api/cce/bulk',
  },

  // 대시보드 실시간 집계
  DASHBOARD: {
    SUMMARY: '/api/dashboard/summary',
  },

  // KRCERT 보안 공지 피드 (대시보드)
  NOTICES: '/api/notices',

  // 사내 보안 공지사항 게시판
  BOARD_NOTICES: {
    LIST: '/api/board-notices',
    CREATE: '/api/board-notices',
    UPDATE: (id: string) => `/api/board-notices/${id}`,
    DELETE: (id: string) => `/api/board-notices/${id}`,
  },

  // 정보보호위원회
  COMMITTEE: {
    LIST: '/api/committee',
    CREATE: '/api/committee',
    UPDATE: (id: string) => `/api/committee/${id}`,
    DELETE: (id: string) => `/api/committee/${id}`,
  },

  // 보안 결함사항
  SEC_FINDINGS: {
    LIST: '/api/sec-findings',
    CREATE: '/api/sec-findings',
    UPDATE: (id: string) => `/api/sec-findings/${id}`,
    UPDATE_STATUS: (id: string) => `/api/sec-findings/${id}/status`,
    DELETE: (id: string) => `/api/sec-findings/${id}`,
  },

  // 보안성 심의
  SEC_REVIEWS: {
    LIST: '/api/sec-reviews',
    CREATE: '/api/sec-reviews',
    BY_ID: (id: string) => `/api/sec-reviews/${id}`,
    UPDATE_CHECKLIST: (id: string) => `/api/sec-reviews/${id}/checklist`,
    SUBMIT_REVIEW: (id: string) => `/api/sec-reviews/${id}/review`,
    SUBMIT_FOLLOWUP: (id: string) => `/api/sec-reviews/${id}/followup`,
    SUBMIT_RESULT: (id: string) => `/api/sec-reviews/${id}/result`,
    DOWNLOAD_DIAGRAM: (id: string) => `/api/sec-reviews/${id}/diagram/download`,
    DOWNLOAD_FOLLOWUP: (id: string) => `/api/sec-reviews/${id}/followup/download`,
    DELETE: (id: string) => `/api/sec-reviews/${id}`,
    CHECKLIST_TEMPLATE: '/api/sec-reviews/checklist-template',
    CREATE_TEMPLATE_ITEM: '/api/sec-reviews/checklist-template',
    UPDATE_TEMPLATE_ITEM: (id: string) => `/api/sec-reviews/checklist-template/${id}`,
    DELETE_TEMPLATE_ITEM: (id: string) => `/api/sec-reviews/checklist-template/${id}`,
  },

  // 최신 보안 동향 (외부 CVE 뉴스 피드 + 직접 등록 뉴스)
  SECURITY_TRENDS: {
    NEWS: '/api/security-trends/news',
    MANUAL_LIST: '/api/security-trends/manual',
    MANUAL_CREATE: '/api/security-trends/manual',
    MANUAL_UPDATE: (id: string) => `/api/security-trends/manual/${id}`,
    MANUAL_DELETE: (id: string) => `/api/security-trends/manual/${id}`,
  },

  // 보안 문서 관리
  SEC_DOCS: {
    LIST: '/api/sec-docs',
    CREATE: '/api/sec-docs',
    UPDATE: (id: string) => `/api/sec-docs/${id}`,
    DELETE: (id: string) => `/api/sec-docs/${id}`,
    DOWNLOAD: (id: string) => `/api/sec-docs/${id}/download`,
  },

  // 연간 운영현황
  OP_STATUS: {
    LIST: '/api/op-status',
    CREATE: '/api/op-status',
    UPDATE: (id: string) => `/api/op-status/${id}`,
    TOGGLE_MONTH: (id: string) => `/api/op-status/${id}/month`,
    DELETE: (id: string) => `/api/op-status/${id}`,
  },

  // 위험평가 & 처리계획
  RISK: {
    LIST: '/api/risk',
    CREATE: '/api/risk',
    UPDATE: (id: string) => `/api/risk/${id}`,
    UPDATE_STATUS: (id: string) => `/api/risk/${id}/status`,
    DELETE: (id: string) => `/api/risk/${id}`,
  },

  // 개인정보영향평가 (DPIA)
  DPIA: {
    LIST: '/api/dpia',
    CREATE: '/api/dpia',
    UPDATE: (id: string) => `/api/dpia/${id}`,
    DELETE: (id: string) => `/api/dpia/${id}`,
  },

  // 보안 교육 & 퀴즈
  TRAINING: {
    LIST: '/api/training',
    CREATE: '/api/training',
    UPDATE: (id: string) => `/api/training/${id}`,
    UPDATE_PROGRESS: (id: string) => `/api/training/${id}/progress`,
    DELETE: (id: string) => `/api/training/${id}`,
    QUIZ_LIST: (id: string) => `/api/training/${id}/quiz`,
    QUIZ_CREATE: (id: string) => `/api/training/${id}/quiz`,
    QUIZ_DELETE: (questionId: string) => `/api/training/quiz/${questionId}`,
  },

  // 모의 악성메일 훈련
  PHISHING: {
    LIST: '/api/phishing',
    CREATE: '/api/phishing',
    UPDATE: (id: string) => `/api/phishing/${id}`,
    UPDATE_RESULTS: (id: string) => `/api/phishing/${id}/results`,
    DELETE: (id: string) => `/api/phishing/${id}`,
  },

  // UI 환경설정
  SETTINGS: {
    GET: '/api/settings',
    UPDATE: '/api/settings',
  },
};
