import type {
  Vulnerability,
  AssetItem,
  ComplianceControl,
  BoardNotice,
  CommitteeAgenda,
  SecFinding,
  SecReview,
  SecReviewChecklistTemplateItem,
  SecDoc,
  OpStatusItem,
  RiskItem,
  DpiaProject,
  TrainingCourse,
  QuizQuestion,
  PhishingCampaign,
  AdminUser,
  AuditLog,
  PasswordResetRequest,
  ManualSecurityNews,
  SecurityTrendNews,
  UserSettings
} from '../types';

// Static demo dataset for the mock API layer (see mockApi.ts). Mutated in place
// at runtime as the visitor clicks around — resets on page reload since it's
// only ever held in memory, never written to disk.

export const demoUser = {
  id: 'demo-admin',
  email: 'demo@ksecportal.example',
  name: '데모 관리자',
  role: 'admin'
};

export const mockDb = {
  vulnerabilities: [
    {
      id: 'vuln-1',
      cveId: 'CVE-2023-50164',
      cvssScore: 9.8,
      severity: 'CRITICAL',
      asset: 'frontend-lb-01',
      status: 'Open',
      assignee: 'Alex Security',
      dueDate: '2026-08-20',
      isOverdue: false,
      nvdSynced: true,
      description: 'Apache Struts 2의 파일 업로드 로직에서 발생하는 원격 코드 실행 취약점입니다. 인터넷에 노출된 서버는 즉시 패치가 필요합니다.',
      timeline: [
        { id: 'tl-1', type: 'system', author: 'System', text: 'NVD API를 통해 자동 등록되었습니다.', timestamp: '2026-08-06 09:12' }
      ]
    },
    {
      id: 'vuln-2',
      cveId: 'CVE-2024-21626',
      cvssScore: 8.6,
      severity: 'HIGH',
      asset: 'core-api-service',
      status: 'In-Progress',
      assignee: 'Sarah Ops',
      dueDate: '2026-08-18',
      isOverdue: false,
      nvdSynced: true,
      description: 'runc 컨테이너 런타임의 파일 디스크립터 누출로 인한 컨테이너 이스케이프 취약점입니다.',
      timeline: [
        { id: 'tl-2', type: 'assignment', author: 'Alex Security', text: 'Sarah Ops에게 조치 배정됨', timestamp: '2026-08-07 14:30' }
      ]
    },
    {
      id: 'vuln-3',
      cveId: 'CVE-2024-3094',
      cvssScore: 10.0,
      severity: 'CRITICAL',
      asset: 'prod-db-cluster-01',
      status: 'Resolved',
      assignee: 'Mike Dev',
      dueDate: '2026-07-30',
      isOverdue: false,
      nvdSynced: true,
      description: 'XZ Utils 라이브러리에 삽입된 백도어로 인한 SSH 인증 우회 취약점입니다.',
      timeline: [
        { id: 'tl-3', type: 'status_change', author: 'Mike Dev', text: '패치 적용 및 검증 완료', timestamp: '2026-07-29 11:00' }
      ]
    },
    {
      id: 'vuln-4',
      cveId: 'CVE-2023-4863',
      cvssScore: 8.8,
      severity: 'HIGH',
      asset: 'aws-s3-backup-vault',
      status: 'Open',
      assignee: 'Alex Security',
      dueDate: '2026-08-10',
      isOverdue: true,
      nvdSynced: true,
      description: 'libwebp 라이브러리의 힙 버퍼 오버플로우 취약점으로 이미지 처리 시 원격 코드 실행이 가능합니다.',
      timeline: [
        { id: 'tl-4', type: 'warning', author: 'System', text: '조치 기한이 경과되었습니다.', timestamp: '2026-08-11 00:00' }
      ]
    },
    {
      id: 'vuln-5',
      cveId: 'CVE-2024-6387',
      cvssScore: 8.1,
      severity: 'HIGH',
      asset: 'core-api-service',
      status: 'Closed',
      assignee: 'Sarah Ops',
      dueDate: '2026-07-15',
      isOverdue: false,
      nvdSynced: true,
      description: 'OpenSSH의 signal handler race condition으로 인한 원격 코드 실행 취약점 (RegreSSHion).',
      timeline: []
    }
  ] as Vulnerability[],

  assets: [
    { id: 'asset-1', name: 'frontend-lb-01', ipOrDetail: '10.0.4.11', type: 'Server', criticality: 'High', manager: 'Alex Security', status: 'Active', lastCheck: '2026-08-12', environment: 'Production', version: 'nginx 1.25', vendor: 'In-House' },
    { id: 'asset-2', name: 'core-api-service', ipOrDetail: '10.0.4.20', type: 'Server', criticality: 'High', manager: 'Sarah Ops', status: 'Active', lastCheck: '2026-08-12', environment: 'Production', version: 'Node 22', vendor: 'In-House' },
    { id: 'asset-3', name: 'prod-db-cluster-01', ipOrDetail: '10.0.5.5', type: 'Database', criticality: 'High', manager: 'Mike Dev', status: 'Active', lastCheck: '2026-08-11', environment: 'Production', version: 'PostgreSQL 16', vendor: 'AWS RDS' },
    { id: 'asset-4', name: 'aws-s3-backup-vault', ipOrDetail: 'ap-northeast-2', type: 'Cloud', criticality: 'Medium', manager: 'Sarah Ops', status: 'Active', lastCheck: '2026-08-10', environment: 'Production', version: undefined, vendor: 'AWS' },
    { id: 'asset-5', name: 'confluence-wiki', ipOrDetail: '10.0.6.30', type: 'Software', criticality: 'Medium', manager: 'Alex Security', status: 'Maintenance', lastCheck: '2026-08-05', environment: 'Staging', version: '9.2', vendor: 'Atlassian' },
    { id: 'asset-6', name: 'dev-sandbox-01', ipOrDetail: '10.0.9.9', type: 'Server', criticality: 'Low', manager: 'Mike Dev', status: 'Inactive', lastCheck: '2026-07-20', environment: 'Development', version: undefined, vendor: 'In-House' }
  ] as AssetItem[],

  complianceControls: [
    { id: '1.1.1', domainId: '1', domainName: '관리체계', subCategory: '관리체계 수립 및 운영', requirement: '정보보호 조직 구성', description: '조직은 최고정보보호책임자(CISO)를 지정하고 정보보호 전담조직을 구성해야 한다.', status: '준수', evidenceFiles: [{ id: 1, name: 'org_chart_2026.pdf', type: 'pdf', downloadable: false }], lastUpdated: '2026-08-01' },
    { id: '1.2.1', domainId: '1', domainName: '관리체계', subCategory: '위험 관리', requirement: '연 1회 이상 위험평가 수행', description: '조직은 정보자산에 대한 위험을 식별·분석·평가하는 절차를 수립하고 이행해야 한다.', status: '준수', evidenceFiles: [], lastUpdated: '2026-07-28' },
    { id: '2.1.1', domainId: '2', domainName: '보호대책', subCategory: '접근 통제', requirement: '사용자 계정 관리', description: '시스템 접근 권한은 최소한으로 부여하고 정기적으로 검토해야 한다.', status: '준수', evidenceFiles: [], lastUpdated: '2026-08-05' },
    { id: '2.6.1', domainId: '2', domainName: '보호대책', subCategory: '암호화 적용', requirement: '개인정보 및 중요정보 암호화', description: '개인정보 및 중요정보는 저장·전송 시 암호화하여 관리해야 한다.', status: '미준수', evidenceFiles: [], note: '일부 개발 DB 테이블 암호화 미적용', lastUpdated: '2026-08-09' },
    { id: '2.9.1', domainId: '2', domainName: '보호대책', subCategory: '시스템 및 서비스 운영관리', requirement: '취약점 점검 및 조치', description: '정기적으로 시스템 취약점을 점검하고 발견된 사항을 조치해야 한다.', status: '준수', evidenceFiles: [], lastUpdated: '2026-08-10' },
    { id: '2.10.1', domainId: '2', domainName: '보호대책', subCategory: '시스템 및 서비스 보안관리', requirement: '보안시스템 운영', description: '방화벽, IPS 등 보안시스템을 도입하고 정책을 관리해야 한다.', status: '준수', evidenceFiles: [], lastUpdated: '2026-07-22' },
    { id: '3.1.1', domainId: '3', domainName: '개인정보', subCategory: '개인정보 수집·이용', requirement: '개인정보처리방침 공개', description: '개인정보처리방침을 정보주체가 쉽게 확인할 수 있도록 공개해야 한다.', status: '준수', evidenceFiles: [], lastUpdated: '2026-06-30' },
    { id: '3.4.1', domainId: '3', domainName: '개인정보', subCategory: '개인정보 파기', requirement: '보유기간 경과 개인정보 파기', description: '개인정보 보유기간이 경과한 경우 지체 없이 파기해야 한다.', status: '준수', evidenceFiles: [], lastUpdated: '2026-08-03' },
    { id: '3.5.1', domainId: '3', domainName: '개인정보', subCategory: '정보주체 권리보호', requirement: '열람·정정·삭제 요구 대응', description: '정보주체의 개인정보 열람·정정·삭제 요구에 지체 없이 대응해야 한다.', status: '해당없음', evidenceFiles: [], lastUpdated: '2026-05-15' }
  ] as ComplianceControl[],

  cceItems: [
    { id: 'CCE-2026-001', category: 'Server', title: '불필요한 서비스(Telnet, FTP) 비활성화', description: '리눅스 서버에서 텔넷/FTP 등 평문 인증 프로토콜 서비스가 비활성화되어 있어야 한다.', status: '취약', severity: 'HIGH', asset: 'prod-db-cluster-01', assignee: 'Alex Security', checkedDate: '2026-07-20', timeline: [{ id: 'cce-tl-1', type: 'system', author: 'System', text: '점검 항목이 등록되었습니다.', timestamp: '2026-07-20' }] },
    { id: 'CCE-2026-002', category: 'DB', title: 'DBMS 기본 계정 및 기본 비밀번호 변경', description: 'DBMS 설치 시 생성되는 기본 관리자 계정의 비밀번호를 변경해야 한다.', status: '양호', severity: 'CRITICAL', asset: 'prod-db-cluster-01', assignee: 'Sarah Ops', checkedDate: '2026-07-22', timeline: [] },
    { id: 'CCE-2026-003', category: 'Cloud', title: 'S3 버킷 퍼블릭 액세스 차단 설정', description: '클라우드 스토리지 버킷은 계정 차원의 퍼블릭 액세스 차단 설정을 적용해야 한다.', status: '양호', severity: 'HIGH', asset: 'aws-s3-backup-vault', assignee: 'Sarah Ops', checkedDate: '2026-08-01', timeline: [] },
    { id: 'CCE-2026-004', category: 'Network', title: '불필요한 인바운드 포트 개방 여부 점검', description: '보안그룹/방화벽에 0.0.0.0/0으로 개방된 불필요한 인바운드 규칙이 없어야 한다.', status: '미점검', severity: 'MEDIUM', asset: 'frontend-lb-01', assignee: 'Alex Security', timeline: [] },
    { id: 'CCE-2026-005', category: 'OS', title: '패스워드 복잡도 및 계정 잠금 정책 설정', description: 'OS 계정 패스워드는 최소 길이/복잡도 기준을 만족하고, 로그인 실패 시 계정 잠금 정책이 적용되어야 한다.', status: '취약', severity: 'MEDIUM', asset: 'dev-sandbox-01', assignee: 'Mike Dev', checkedDate: '2026-07-18', timeline: [] }
  ] as unknown as import('../types').CceItem[],

  boardNotices: [
    { id: 'NOT-001', title: 'Apache Struts 2 RCE 취약점 긴급 패치 안내', category: '보안공지', author: 'Alex Security', date: '2026-08-07', views: 128, isImportant: true, content: 'CVE-2023-50164 관련하여 전사 인터넷 노출 서버에 대한 긴급 패치를 진행합니다. 대상 시스템 담당자는 8/10까지 조치 바랍니다.' },
    { id: 'NOT-002', title: '2026년 3분기 모의 악성메일 훈련 안내', category: '훈련안내', author: '이보안 팀장', date: '2026-08-01', views: 96, isImportant: false, content: '3분기 스피어피싱 모의훈련이 8/15 전사 대상으로 발송될 예정입니다. 의심 메일 발견 시 신고 절차를 준수해주세요.' },
    { id: 'NOT-003', title: '정보보호 지침 v2.4 개정 안내', category: '정책개정', author: '최정보 과장', date: '2026-07-25', views: 64, isImportant: false, content: '계정 권한 관리 및 비밀번호 정책 관련 조항이 개정되었습니다. 세부 내용은 보안 문서 관리 탭에서 확인 가능합니다.' },
    { id: 'NOT-004', title: 'KRCERT 신규 취약점 정보 - libwebp', category: 'KRCERT', author: 'System', date: '2026-08-11', views: 41, isImportant: true, content: '한국인터넷진흥원(KISA)에서 libwebp 라이브러리 관련 신규 취약점을 공지했습니다. 이미지 처리 로직이 있는 서비스는 확인이 필요합니다.' }
  ] as BoardNotice[],

  committeeAgendas: [
    { id: 'AGD-2026-01', year: '2026', title: '2026년 정보보호 및 개인정보보호 관리체계(ISMS-P) 운영계획(안)', category: '운영계획', presenter: 'Alex Security (CISO)', result: '원안가결', status: '의결완료' },
    { id: 'AGD-2026-02', year: '2026', title: '정보보호 지침 v2.4 개정안 (계정 권한 관리 및 비밀번호 정책)', category: '정책개정', presenter: '이보안 팀장', result: '원안가결', status: '의결완료' },
    { id: 'AGD-2026-03', year: '2026', title: '2026년 상반기 클라우드 인프라 위험평가 결과 보고', category: '위험평가', presenter: '최구축 과장', result: '보고완료', status: '의결완료' },
    { id: 'AGD-2026-04', year: '2026', title: '재해복구(DR) 시나리오 개정 및 BCP 훈련 예산 승인건', category: '예산/BCP', presenter: '박운영 차장', result: '수정가결', status: '의결완료' }
  ] as CommitteeAgenda[],

  secFindings: [
    { id: 'FIND-2026-001', auditType: '내부감사', domain: '2.6 암호화 적용', title: '개발 DB 서버 내 개인정보 암호화 미적용 테이블 존재', risk: 'High', assignee: '김인프 차장', dueDate: '2026-08-25', status: 'IN_PROGRESS' },
    { id: 'FIND-2026-002', auditType: '외부심사', domain: '1.1 최고경영자의 지정', title: '개인정보 처리방침 최신 개정본 서명본 보관 누락', risk: 'Medium', assignee: '최정보 과장', dueDate: '2026-08-15', status: 'RESOLVED' },
    { id: 'FIND-2026-003', auditType: '모의해킹', domain: '2.10 웹 보안', title: '관리자 페이지 BOLA(Broken Object Level Auth) 취약점', risk: 'Critical', assignee: '이개발 팀장', dueDate: '2026-08-20', status: 'IN_PROGRESS' }
  ] as SecFinding[],

  secReviewChecklistTemplate: [
    { id: 'SRCT-1', category: 'Server', item: 'OS 최신 보안 패치 적용 여부', sortOrder: 0 },
    { id: 'SRCT-2', category: 'Server', item: '불필요 포트/서비스 비활성화 여부', sortOrder: 1 },
    { id: 'SRCT-3', category: 'Server', item: 'root/관리자 계정 접근 통제 여부', sortOrder: 2 },
    { id: 'SRCT-4', category: 'DB', item: '기본 계정 비밀번호 변경 여부', sortOrder: 3 },
    { id: 'SRCT-5', category: 'DB', item: '개인정보 컬럼 암호화 여부', sortOrder: 4 },
    { id: 'SRCT-6', category: 'DB', item: '접근 권한 최소화 여부', sortOrder: 5 },
    { id: 'SRCT-7', category: 'Cloud', item: '퍼블릭 접근 차단 설정 여부', sortOrder: 6 },
    { id: 'SRCT-8', category: 'Cloud', item: '저장 데이터 암호화(KMS) 적용 여부', sortOrder: 7 },
    { id: 'SRCT-9', category: 'Cloud', item: 'IAM 권한 최소화 여부', sortOrder: 8 },
    { id: 'SRCT-10', category: '중앙관리', item: '권한 관리 시스템(PAM) 등록 여부', sortOrder: 9 },
    { id: 'SRCT-11', category: '중앙관리', item: '관리자 접속 이력 로깅 여부', sortOrder: 10 },
    { id: 'SRCT-12', category: 'Network', item: '방화벽 정책 최소권한 원칙 적용 여부', sortOrder: 11 },
    { id: 'SRCT-13', category: 'Network', item: 'VPN/전용선 등 안전한 접속 경로 확보 여부', sortOrder: 12 }
  ] as SecReviewChecklistTemplateItem[],

  secReviews: [
    {
      id: 'SR-2026-08', projectName: 'AI 기반 고객 상담 챗봇 서비스 신규 구축', reviewType: '일반', requester: '서비스기획팀', date: '2026-08-05',
      status: 'COMPLETED', decision: '조건부 승인 (API 접근제어 강화)', ipAddress: '10.0.6.40', cloudType: 'Cloud',
      diagram: { name: 'chatbot_architecture.png', downloadable: true },
      checklist: [
        { category: 'Server', item: 'OS 최신 보안 패치 적용 여부', checked: true },
        { category: 'Server', item: '불필요 포트/서비스 비활성화 여부', checked: true },
        { category: 'Cloud', item: 'IAM 권한 최소화 여부', checked: false }
      ],
      reviewComment: 'IAM 권한 최소화가 미흡하여 조건부 승인 처리. 배포 전 최소권한 정책 반영 필요.', reviewedBy: '이보안 팀장', reviewedAt: '2026-08-06T05:10:00.000Z',
      finalResult: 'CONDITIONAL', completedBy: '이보안 팀장', completedAt: '2026-08-07T03:00:00.000Z'
    },
    {
      id: 'SR-2026-09', projectName: 'AWS EBS 볼륨 KMS 커스텀 암호화 키 전환', reviewType: '대외', requester: '클라우드운영팀', date: '2026-08-11',
      status: 'REVIEWING', decision: '검토 의견 작성 완료', ipAddress: 'N/A', cloudType: 'Cloud',
      checklist: [
        { category: 'Cloud', item: '저장 데이터 암호화(KMS) 적용 여부', checked: true },
        { category: 'Cloud', item: '퍼블릭 접근 차단 설정 여부', checked: true }
      ],
      reviewComment: '전반적으로 양호하나 키 순환 주기 정책 확인이 추가로 필요합니다.', reviewedBy: '이보안 팀장', reviewedAt: '2026-08-12T02:30:00.000Z'
    },
    {
      id: 'SR-2026-10', projectName: '사내 네트워크 백본 스위치 이중화 구성 변경', reviewType: '일반', requester: '인프라운영팀', date: '2026-08-13',
      status: 'REQUESTED', decision: '접수 완료 (검토 대기중)', ipAddress: '10.0.1.1', cloudType: 'On-Premise',
      checklist: [
        { category: 'Network', item: '방화벽 정책 최소권한 원칙 적용 여부', checked: true },
        { category: '중앙관리', item: '권한 관리 시스템(PAM) 등록 여부', checked: false }
      ]
    }
  ] as SecReview[],

  secDocs: [
    { id: 'DOC-001', category: '지침서', name: 'KSecPortal 정보보호 관리 지침서', version: 'v2.4', updated: '2026-08-01', author: 'Alex Security', downloadable: true },
    { id: 'DOC-002', category: '가이드라인', name: '클라우드 인프라 시큐어 코딩 및 보안가이드', version: 'v1.8', updated: '2026-07-15', author: '이개발 팀장', downloadable: true },
    { id: 'DOC-003', category: '양식/서식', name: '외주 인력 보안 서약서 및 정보자산 반출입 신청서', version: 'v3.0', updated: '2026-05-10', author: '최정보 과장', downloadable: true }
  ] as SecDoc[],

  opStatusItems: [
    { id: 'OPS-1', year: '2026', type: 'ISMS', title: '정보보호위원회 개최', targetMonth: '매분기', months: [true, false, false, true, false, false, true, false, false, false, false, false] },
    { id: 'OPS-2', year: '2026', type: 'ISMS', title: '전사 취약점 점검 (웹/서버/DB)', targetMonth: '반기 1회', months: [false, false, false, false, false, true, false, false, false, false, false, true] },
    { id: 'OPS-3', year: '2026', type: 'ISMS', title: '악성메일 모의훈련', targetMonth: '분기 1회', months: [false, false, true, false, false, true, false, true, false, false, false, false] },
    { id: 'OPS-4', year: '2026', type: 'ISMS', title: 'ISMS-P 사내 내부감사', targetMonth: '연 1회', months: [false, false, false, false, false, true, false, false, false, false, false, false] },
    { id: 'OPS-5', year: '2026', type: 'PRIVACY', title: '개인정보 접속기록 월간 점검', targetMonth: '매월', months: [true, true, true, true, true, true, true, true, false, false, false, false] }
  ] as OpStatusItem[],

  riskItems: [
    { id: 'RISK-01', title: '외부 인터넷 접점 LB 서버 메모리 힙 오버플로우 위험', likelihood: 4, impact: 5, riskScore: 20, level: 'CRITICAL', asset: 'frontend-lb-01', mitigationPlan: 'libwebp 패치 적용 및 WAF 바운딩 차단 룰 강화', status: 'In Progress', owner: 'Alex Security' },
    { id: 'RISK-02', title: 'Confluence 서버 인가되지 않은 권한 상승 및 관리자 생성 위험', likelihood: 3, impact: 5, riskScore: 15, level: 'HIGH', asset: 'confluence-wiki', mitigationPlan: 'Atlassian emergency patch 적용 완료 및 IP 접근 제한', status: 'Mitigated', owner: 'Sarah Ops' },
    { id: 'RISK-03', title: '클라우드 S3 버킷 PII 스토리지 비암호화 유출 위험', likelihood: 2, impact: 4, riskScore: 8, level: 'MEDIUM', asset: 'aws-s3-backup-vault', mitigationPlan: 'KMS 자동 Server-Side Encryption(SSE-KMS) 강제 적용', status: 'Mitigated', owner: 'Sarah Ops' }
  ] as RiskItem[],

  dpiaProjects: [
    { id: 'DPIA-2026-01', title: '고객 통합 회원 DB 및 AI 추천 엔진 평가', targetCount: 2500000, dataItems: '이름, 이메일, 생년월일, 구매 이력', status: '승인 완료', progress: 100, note: '평가 결과 보고서 (PDF)', date: '2026-07-15' },
    { id: 'DPIA-2026-02', title: '신규 마케팅 마이데이터 연동 서비스', targetCount: 500000, dataItems: '금융 거래 내역, 신용 평점 데이터', status: '평가 진행 중', progress: 60, note: '위험 요소 4건 검토 중' }
  ] as DpiaProject[],

  trainingCourses: [
    { id: 'TRN-2026-01', title: '2026년 상반기 정보보호 및 개인정보보호 법정의무교육', category: '법정필수', description: '전 임직원 대상 연 1회 필수 이수 교육입니다.', dueDate: '2026-06-30', totalAssignees: 320, completedCount: 305, status: '완료' },
    { id: 'TRN-2026-02', title: '시큐어 코딩 실무 교육 (OWASP Top 10)', category: '기술교육', description: '개발조직 대상 시큐어 코딩 실습 워크숍입니다.', dueDate: '2026-09-15', totalAssignees: 85, completedCount: 40, status: '진행중' },
    { id: 'TRN-2026-03', title: '신입사원 정보보호 온보딩 교육', category: '온보딩', description: '신규 입사자 대상 보안 정책 오리엔테이션입니다.', dueDate: '2026-12-31', totalAssignees: 12, completedCount: 0, status: '예정' }
  ] as TrainingCourse[],

  quizQuestions: [
    { id: 'quiz-1', courseId: 'TRN-2026-01', question: '개인정보가 포함된 이메일을 외부로 발송할 때 가장 먼저 해야 할 조치는?', choices: ['즉시 발송', '암호화 및 승인 절차 확인', '참조에 상급자 추가', '제목에 [대외비] 표기'], correctIndex: 1 },
    { id: 'quiz-2', courseId: 'TRN-2026-01', question: '피싱 의심 메일을 수신했을 때 올바른 대응은?', choices: ['링크 클릭 후 확인', '첨부파일 실행', '보안팀에 신고 후 삭제', '동료에게 전달하여 확인 요청'], correctIndex: 2 }
  ] as QuizQuestion[],

  phishingCampaigns: [
    { id: 'PHISH-2026-01', title: '2026년 3분기 전사 스피어피싱 모의훈련', sentDate: '2026-08-01', targetCount: 320, openedCount: 98, clickedCount: 22, reportedCount: 54, status: '완료' },
    { id: 'PHISH-2026-02', title: 'CEO 사칭 긴급 송금 요청 시나리오', sentDate: '2026-05-10', targetCount: 300, openedCount: 140, clickedCount: 31, reportedCount: 80, status: '완료' }
  ] as PhishingCampaign[],

  manualNews: [
    {
      id: 'NEWS-1', title: '2026년 하반기 랜섬웨어 동향 및 대응 가이드 발표', url: 'https://www.krcert.or.kr', content: 'KISA가 2026년 하반기 랜섬웨어 공격 동향 보고서를 발표했습니다. 이중 갈취(Double Extortion) 방식이 증가하고 있어 백업 체계 점검이 필요합니다.', author: '이보안 팀장', createdAt: '2026-08-05T02:00:00.000Z'
    },
    {
      id: 'NEWS-2', title: '전자금융업권 대상 신규 피싱 캠페인 주의보', url: undefined, content: '금융보안원에서 전자금융업권을 대상으로 한 신규 피싱 캠페인에 대한 주의보를 발령했습니다. 임직원 대상 각별한 주의가 필요합니다.', author: '최정보 과장', createdAt: '2026-08-10T06:00:00.000Z'
    }
  ] as ManualSecurityNews[],

  adminUsers: [
    { id: 'demo-admin', email: 'demo@ksecportal.example', name: '데모 관리자', role: 'admin', status: 'approved', createdAt: '2026-01-01T00:00:00.000Z' },
    { id: 'user-2', email: 'sarah.ops@ksecportal.example', name: 'Sarah Ops', role: 'member', status: 'approved', createdAt: '2026-02-14T00:00:00.000Z' },
    { id: 'user-3', email: 'new.hire@ksecportal.example', name: '신규 가입자', role: 'member', status: 'pending', createdAt: '2026-08-10T00:00:00.000Z' }
  ] as AdminUser[],

  auditLogs: [
    { id: 'log-1', userName: '데모 관리자', action: 'LOGIN', entityType: 'user', createdAt: '2026-08-13T00:00:00.000Z', detail: '데모 세션 로그인' },
    { id: 'log-2', userName: 'Sarah Ops', action: 'UPDATE_CCE_STATUS', entityType: 'cce_item', entityId: 'CCE-2026-002', createdAt: '2026-08-01T01:00:00.000Z', detail: "상태 변경: 양호" }
  ] as AuditLog[],

  passwordResets: [] as PasswordResetRequest[],

  settings: { theme: 'slate', density: 'comfortable', lang: 'ko' } as UserSettings
};

export const securityTrendsNews: SecurityTrendNews[] = [
  { id: 'CVE-2026-11021', title: 'CVE-2026-11021', summary: 'A critical remote code execution vulnerability was identified in a widely used web application framework, allowing unauthenticated attackers to execute arbitrary code via crafted HTTP requests.', severity: 'CRITICAL', score: 9.8, published: '2026-08-11T00:00:00.000', url: 'https://nvd.nist.gov/vuln/detail/CVE-2026-11021' },
  { id: 'CVE-2026-10998', title: 'CVE-2026-10998', summary: 'An improper access control issue in a popular container orchestration platform could allow privilege escalation from a compromised pod to the host node.', severity: 'HIGH', score: 8.2, published: '2026-08-10T00:00:00.000', url: 'https://nvd.nist.gov/vuln/detail/CVE-2026-10998' },
  { id: 'CVE-2026-10944', title: 'CVE-2026-10944', summary: 'A cross-site scripting vulnerability in a common admin dashboard component allows attackers to inject persistent scripts via the notification settings form.', severity: 'MEDIUM', score: 6.1, published: '2026-08-09T00:00:00.000', url: 'https://nvd.nist.gov/vuln/detail/CVE-2026-10944' },
  { id: 'CVE-2026-10877', title: 'CVE-2026-10877', summary: 'A SQL injection vulnerability was discovered in a widely deployed e-commerce plugin, allowing unauthenticated attackers to extract customer order data.', severity: 'HIGH', score: 7.5, published: '2026-08-08T00:00:00.000', url: 'https://nvd.nist.gov/vuln/detail/CVE-2026-10877' }
];
