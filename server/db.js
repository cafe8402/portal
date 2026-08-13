import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
import { hashPassword } from './auth-utils.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, 'data');
fs.mkdirSync(dataDir, { recursive: true });

export const db = new DatabaseSync(path.join(dataDir, 'ksecportal.db'));

export const MASTER_ADMIN_EMAIL = 'y0220.hong@samsung.com';

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'member',
    status TEXT NOT NULL DEFAULT 'pending',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS vulnerabilities (
    id TEXT PRIMARY KEY,
    cve_id TEXT NOT NULL,
    cvss_score REAL NOT NULL,
    severity TEXT NOT NULL,
    asset TEXT NOT NULL,
    asset_id TEXT,
    status TEXT NOT NULL,
    assignee TEXT NOT NULL,
    due_date TEXT NOT NULL,
    is_overdue INTEGER NOT NULL DEFAULT 0,
    nvd_synced INTEGER NOT NULL DEFAULT 0,
    description TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS vulnerability_timeline (
    id TEXT PRIMARY KEY,
    vuln_id TEXT NOT NULL REFERENCES vulnerabilities(id) ON DELETE CASCADE,
    type TEXT NOT NULL,
    author TEXT NOT NULL,
    text TEXT NOT NULL,
    timestamp TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS assets (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    ip_or_detail TEXT NOT NULL,
    type TEXT NOT NULL,
    criticality TEXT NOT NULL,
    manager TEXT NOT NULL,
    status TEXT NOT NULL,
    last_check TEXT NOT NULL,
    environment TEXT NOT NULL,
    version TEXT,
    vendor TEXT,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS compliance_controls (
    id TEXT PRIMARY KEY,
    domain_id TEXT NOT NULL,
    domain_name TEXT NOT NULL,
    sub_category TEXT NOT NULL,
    requirement TEXT NOT NULL,
    description TEXT NOT NULL,
    status TEXT NOT NULL,
    note TEXT,
    last_updated TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS compliance_evidence (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    control_id TEXT NOT NULL REFERENCES compliance_controls(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    url TEXT,
    file_path TEXT,
    original_name TEXT,
    mime_type TEXT,
    size INTEGER
  );

  CREATE TABLE IF NOT EXISTS manual_security_news (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    url TEXT,
    content TEXT NOT NULL,
    author TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS notices (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    summary TEXT NOT NULL,
    full_content TEXT,
    severity_tag TEXT NOT NULL,
    time_ago TEXT NOT NULL,
    date TEXT NOT NULL,
    source TEXT NOT NULL,
    cve_ref TEXT
  );

  CREATE TABLE IF NOT EXISTS board_notices (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    author TEXT NOT NULL,
    date TEXT NOT NULL,
    views INTEGER NOT NULL DEFAULT 0,
    is_important INTEGER NOT NULL DEFAULT 0,
    content TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS committee_agendas (
    id TEXT PRIMARY KEY,
    year TEXT NOT NULL,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    presenter TEXT NOT NULL,
    result TEXT NOT NULL,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sec_findings (
    id TEXT PRIMARY KEY,
    audit_type TEXT NOT NULL,
    domain TEXT NOT NULL,
    title TEXT NOT NULL,
    risk TEXT NOT NULL,
    assignee TEXT NOT NULL,
    due_date TEXT NOT NULL,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sec_reviews (
    id TEXT PRIMARY KEY,
    project_name TEXT NOT NULL,
    review_type TEXT NOT NULL,
    requester TEXT NOT NULL,
    date TEXT NOT NULL,
    status TEXT NOT NULL,
    decision TEXT NOT NULL,
    ip_address TEXT,
    cloud_type TEXT,
    diagram_file_path TEXT,
    diagram_original_name TEXT,
    diagram_mime_type TEXT,
    diagram_size INTEGER,
    checklist TEXT NOT NULL DEFAULT '[]',
    review_comment TEXT,
    reviewed_by TEXT,
    reviewed_at TEXT,
    followup_note TEXT,
    followup_file_path TEXT,
    followup_original_name TEXT,
    followup_mime_type TEXT,
    followup_size INTEGER,
    followup_by TEXT,
    followup_at TEXT,
    final_result TEXT,
    completed_by TEXT,
    completed_at TEXT,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sec_review_checklist_template (
    id TEXT PRIMARY KEY,
    category TEXT NOT NULL,
    item TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sec_docs (
    id TEXT PRIMARY KEY,
    category TEXT NOT NULL,
    name TEXT NOT NULL,
    version TEXT NOT NULL,
    updated TEXT NOT NULL,
    author TEXT NOT NULL,
    file_path TEXT,
    original_name TEXT,
    mime_type TEXT,
    size INTEGER,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS op_status_items (
    id TEXT PRIMARY KEY,
    year TEXT NOT NULL,
    type TEXT NOT NULL,
    title TEXT NOT NULL,
    target_month TEXT NOT NULL,
    months TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS risk_register (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    likelihood INTEGER NOT NULL,
    impact INTEGER NOT NULL,
    risk_score INTEGER NOT NULL,
    level TEXT NOT NULL,
    asset TEXT NOT NULL,
    mitigation_plan TEXT NOT NULL,
    status TEXT NOT NULL,
    owner TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS dpia_projects (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    target_count INTEGER NOT NULL,
    data_items TEXT NOT NULL,
    status TEXT NOT NULL,
    progress INTEGER NOT NULL DEFAULT 0,
    note TEXT,
    date TEXT,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS training_courses (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT,
    due_date TEXT NOT NULL,
    total_assignees INTEGER NOT NULL DEFAULT 0,
    completed_count INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS training_quiz_questions (
    id TEXT PRIMARY KEY,
    course_id TEXT NOT NULL REFERENCES training_courses(id) ON DELETE CASCADE,
    question TEXT NOT NULL,
    choices TEXT NOT NULL,
    correct_index INTEGER NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS phishing_campaigns (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    sent_date TEXT NOT NULL,
    target_count INTEGER NOT NULL DEFAULT 0,
    opened_count INTEGER NOT NULL DEFAULT 0,
    clicked_count INTEGER NOT NULL DEFAULT 0,
    reported_count INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS user_settings (
    user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    theme TEXT NOT NULL DEFAULT 'slate',
    density TEXT NOT NULL DEFAULT 'comfortable',
    lang TEXT NOT NULL DEFAULT 'ko'
  );

  CREATE TABLE IF NOT EXISTS password_reset_requests (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    created_at TEXT NOT NULL,
    resolved_at TEXT
  );

  CREATE TABLE IF NOT EXISTS audit_logs (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    user_name TEXT NOT NULL,
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id TEXT,
    detail TEXT,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS cce_items (
    id TEXT PRIMARY KEY,
    category TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    status TEXT NOT NULL,
    severity TEXT NOT NULL,
    asset TEXT NOT NULL,
    assignee TEXT NOT NULL,
    checked_date TEXT,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS cce_timeline (
    id TEXT PRIMARY KEY,
    item_id TEXT NOT NULL REFERENCES cce_items(id) ON DELETE CASCADE,
    type TEXT NOT NULL,
    author TEXT NOT NULL,
    text TEXT NOT NULL,
    timestamp TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
`);

function seedIfEmpty() {
  const now = new Date().toISOString();

  const userCount = db.prepare('SELECT COUNT(*) AS n FROM users').get().n;
  if (userCount === 0) {
    const adminPassword = process.env.ADMIN_PASSWORD || 'Ksec#2026Admin!';
    db.prepare(
      'INSERT INTO users (id, email, password_hash, name, role, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).run('user-1', MASTER_ADMIN_EMAIL, hashPassword(adminPassword), '마스터 관리자', 'admin', 'approved', now);
    console.log(`Seeded master admin: ${MASTER_ADMIN_EMAIL} / ${adminPassword}`);
  }

  const vulnCount = db.prepare('SELECT COUNT(*) AS n FROM vulnerabilities').get().n;
  if (vulnCount === 0) {
    const insertVuln = db.prepare(`
      INSERT INTO vulnerabilities (id, cve_id, cvss_score, severity, asset, asset_id, status, assignee, due_date, is_overdue, nvd_synced, description, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertTimeline = db.prepare(`
      INSERT INTO vulnerability_timeline (id, vuln_id, type, author, text, timestamp, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    const seedVulns = [
      {
        id: 'vuln-1', cveId: 'CVE-2023-4863', cvssScore: 9.8, severity: 'CRITICAL', asset: 'frontend-lb-01',
        status: 'Open', assignee: 'Alex Security', dueDate: '2023-10-15', isOverdue: 1, nvdSynced: 1,
        description: 'Heap buffer overflow in libwebp in Google Chrome prior to 116.0.5845.187 and libwebp 1.3.2 allows a remote attacker to perform an out of bounds memory write via a crafted HTML page.',
        timeline: [
          { type: 'comment', author: 'Alex Security', text: "Patch is being tested in staging. Will deploy to prod during tonight's maintenance window.", timestamp: 'Today, 09:12 AM' },
          { type: 'warning', author: 'System', text: 'Due date breached', timestamp: 'Yesterday, 11:59 PM' },
          { type: 'assignment', author: 'System', text: 'Assigned to Alex Security by System', timestamp: 'Oct 12, 14:30 PM' },
          { type: 'system', author: 'System', text: 'Vulnerability registered via NVD sync', timestamp: 'Oct 12, 14:28 PM' }
        ]
      },
      {
        id: 'vuln-2', cveId: 'CVE-2023-38545', cvssScore: 8.1, severity: 'HIGH', asset: 'core-api-service',
        status: 'In-Progress', assignee: 'Dev Team Alpha', dueDate: '2023-11-01', isOverdue: 0, nvdSynced: 1,
        description: 'SOCKS5 proxy heap buffer overflow in curl and libcurl allows a remote attacker to overflow a heap buffer during handshake protocol negotiation.',
        timeline: [
          { type: 'comment', author: 'Dev Team Alpha', text: 'Upgrading cURL version in Docker base image to v8.4.0 in pull request #204.', timestamp: 'Yesterday, 15:20 PM' }
        ]
      },
      {
        id: 'vuln-3', cveId: 'CVE-2023-22515', cvssScore: 10.0, severity: 'CRITICAL', asset: 'confluence-wiki',
        status: 'Resolved', assignee: 'IT Ops', dueDate: '2023-10-10', isOverdue: 0, nvdSynced: 1,
        description: 'Atlassian Confluence Data Center and Server privilege escalation vulnerability allowing unauthenticated attacker to create admin accounts.',
        timeline: [
          { type: 'status_change', author: 'IT Ops', text: 'Applied emergency patch v8.5.2. Verified admin access controls.', timestamp: 'Oct 10, 18:00 PM' }
        ]
      },
      {
        id: 'vuln-4', cveId: 'CVE-2022-42889', cvssScore: 5.3, severity: 'MEDIUM', asset: 'legacy-batch-job',
        status: 'Open', assignee: 'Unassigned', dueDate: '2023-12-31', isOverdue: 0, nvdSynced: 1,
        description: 'Apache Commons Text performs variable interpolation that can result in Remote Code Execution when evaluating untrusted strings.',
        timeline: [
          { type: 'system', author: 'System', text: 'Vulnerability detected during SAST nightly code scan.', timestamp: 'Oct 05, 02:00 AM' }
        ]
      },
      {
        id: 'vuln-5', cveId: 'CVE-2024-1086', cvssScore: 7.8, severity: 'HIGH', asset: 'gcp-k8s-cluster-dev',
        status: 'In-Progress', assignee: 'Mike Dev', dueDate: '2024-03-15', isOverdue: 0, nvdSynced: 1,
        description: 'Linux kernel netfilter use-after-free vulnerability in nftables allowing local user privilege escalation.',
        timeline: [
          { type: 'comment', author: 'Mike Dev', text: 'Scheduling Kubernetes node pool OS image update to kernel 6.1.0-18.', timestamp: 'Feb 10, 10:30 AM' }
        ]
      }
    ];

    let tlCounter = 1;
    for (const v of seedVulns) {
      insertVuln.run(v.id, v.cveId, v.cvssScore, v.severity, v.asset, null, v.status, v.assignee, v.dueDate, v.isOverdue, v.nvdSynced, v.description, now);
      for (const t of v.timeline) {
        insertTimeline.run(`tl-${tlCounter++}`, v.id, t.type, t.author, t.text, t.timestamp, now);
      }
    }
  }

  const assetCount = db.prepare('SELECT COUNT(*) AS n FROM assets').get().n;
  if (assetCount === 0) {
    const insertAsset = db.prepare(`
      INSERT INTO assets (id, name, ip_or_detail, type, criticality, manager, status, last_check, environment, version, vendor, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const seedAssets = [
      ['asset-1', 'prod-db-cluster-01', '10.0.4.15', 'Server', 'High', 'Alex Security', 'Active', '2 hours ago', 'Production', 'PostgreSQL 15.3', 'AWS RDS'],
      ['asset-2', 'aws-s3-backup-vault', 'AWS • us-east-1', 'Cloud', 'High', 'Sarah Ops', 'Active', '1 day ago', 'Production', null, 'Amazon Web Services'],
      ['asset-3', 'KSecPortal Frontend', 'v1.33.1', 'Software', 'Medium', 'Dev Team Alpha', 'Inactive', '5 days ago', 'Staging', 'React 19 / Vite 6', 'In-House'],
      ['asset-4', 'gcp-k8s-cluster-dev', 'GCP • asia-northeast1', 'Cloud', 'Low', 'Mike Dev', 'Active', '12 hours ago', 'Development', null, 'Google Cloud Platform'],
      ['asset-5', 'frontend-lb-01', '10.0.1.50', 'Server', 'High', 'Alex Security', 'Active', '30 mins ago', 'Production', null, 'NGINX Plus'],
      ['asset-6', 'auth-redis-cache-02', '10.0.2.88', 'Server', 'Medium', 'Dev Team Alpha', 'Active', '3 hours ago', 'Production', null, 'Redis Enterprise']
    ];
    for (const a of seedAssets) insertAsset.run(...a, now);
  }

  const complianceCount = db.prepare('SELECT COUNT(*) AS n FROM compliance_controls').get().n;
  if (complianceCount === 0) {
    const insertControl = db.prepare(`
      INSERT INTO compliance_controls (id, domain_id, domain_name, sub_category, requirement, description, status, note, last_updated)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertEvidence = db.prepare(`
      INSERT INTO compliance_evidence (control_id, name, type, url) VALUES (?, ?, ?, ?)
    `);
    const seedControls = [
      { id: '1.1.1', domainId: '1', domainName: '관리체계', subCategory: '관리체계 수립 및 운영', requirement: '정보보호 조직 구성', description: '조직은 최고정보보호책임자(CISO)를 지정하고 정보보호 전담조직을 구성해야 한다.', status: '준수', note: null, lastUpdated: '2023-09-15', evidence: [{ name: 'org_chart_2023.pdf', type: 'pdf', url: '#' }] },
      { id: '1.1.2', domainId: '1', domainName: '관리체계', subCategory: '관리체계 수립 및 운영', requirement: '예산 및 자원 할당', description: '정보보호 관리체계 운영을 위한 적절한 예산과 인력을 할당해야 한다.', status: '미준수', note: '2024년 정보보호 예산 확정안 증적 제출 필요', lastUpdated: '2023-10-01', evidence: [] },
      { id: '2.3.1', domainId: '2', domainName: '보호대책', subCategory: '보호대책 요구사항', requirement: '물리적 접근 통제', description: '중요 정보 자산이 있는 통제구역에 대한 접근은 엄격히 통제되고 기록되어야 한다.', status: '해당없음', note: '물리적 DC 없음(클라우드 전용 인프라 운영)', lastUpdated: '2023-08-20', evidence: [] },
      { id: '3.1.2', domainId: '3', domainName: '개인정보', subCategory: '개인정보 처리 단계별 요구사항', requirement: '수집 동의', description: '개인정보 수집 전 정보주체로부터 명시적인 동의를 받아야 한다.', status: '준수', note: null, lastUpdated: '2023-10-05', evidence: [{ name: 'Privacy Policy v2', type: 'link', url: '#' }, { name: 'consent_form_template.pdf', type: 'pdf', url: '#' }] },
      { id: '1.2.1', domainId: '1', domainName: '관리체계', subCategory: '위험 관리', requirement: '위험 식별 및 평가', description: '정보자산 및 개인정보에 대한 위험을 정기적으로 식별하고 평가하여 위험관리계획을 수립해야 한다.', status: '준수', note: null, lastUpdated: '2023-09-30', evidence: [{ name: 'risk_assessment_report_2023.pdf', type: 'pdf', url: null }] },
      { id: '2.1.1', domainId: '2', domainName: '보호대책', subCategory: '접근 통제', requirement: '사용자 계정 관리', description: '시스템 접근 권한은 업무 필요성에 따라 최소한으로 부여하고 계정 생성, 변경, 삭제 절차를 운영해야 한다.', status: '준수', note: null, lastUpdated: '2023-10-10', evidence: [{ name: 'account_provisioning_policy.pdf', type: 'pdf', url: null }] },
      { id: '2.6.2', domainId: '2', domainName: '보호대책', subCategory: '암호화 통제', requirement: '전송 데이터 암호화', description: '네트워크를 통해 전송되는 중요정보 및 개인정보는 SSL/TLS 등 표준 암호화 통신을 적용해야 한다.', status: '준수', note: null, lastUpdated: '2023-10-12', evidence: [{ name: 'tls_config_audit.pdf', type: 'pdf', url: null }] },
      { id: '3.2.1', domainId: '3', domainName: '개인정보', subCategory: '개인정보 파기', requirement: '개인정보 보유기간 및 파기', description: '보유기간이 경과하거나 처리목적이 달성된 개인정보는 복구 불가능한 방법으로 즉시 파기해야 한다.', status: '미준수', note: '자동 파기 스케줄러 로그 보완 필요', lastUpdated: '2023-10-14', evidence: [] }
    ];
    for (const c of seedControls) {
      insertControl.run(c.id, c.domainId, c.domainName, c.subCategory, c.requirement, c.description, c.status, c.note, c.lastUpdated);
      for (const e of c.evidence) insertEvidence.run(c.id, e.name, e.type, e.url);
    }
  }

  const noticeCount = db.prepare('SELECT COUNT(*) AS n FROM notices').get().n;
  if (noticeCount === 0) {
    const insertNotice = db.prepare(`
      INSERT INTO notices (id, title, summary, full_content, severity_tag, time_ago, date, source, cve_ref)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertNotice.run('notice-1', 'Apache Struts 2 RCE Vulnerability (CVE-2023-50164) Update', 'A critical remote code execution vulnerability exists in Apache Struts. Immediate patching is advised for all internet-facing servers.', 'KRCERT/CC에서는 Apache Struts 2에 존재하는 취약점(CVE-2023-50164)을 해결한 보안 업데이트를 발표했습니다.', 'High Severity', '2h ago', '2023-12-08', 'KRCERT/CC', 'CVE-2023-50164');
    insertNotice.run('notice-2', 'Scheduled Maintenance for ISMS Certification Portal', 'The national certification portal will be undergoing scheduled maintenance this weekend. Plan your evidence submissions accordingly.', 'ISMS-P 인증심사 관리 시스템의 서버 점검 및 보안 패치 작업이 예정되어 있습니다.', 'Notice', '1d ago', '2023-12-07', 'KISA', null);
    insertNotice.run('notice-3', 'New Guidelines for Personal Information Processing in AI Services', 'The privacy commission has released updated guidelines for handling PII within LLMs and generative AI tools.', '개인정보보호위원회에서는 생성형 AI 및 LLM 서비스 개발/운영 시 준수해야 할 개인정보 처리 가이드라인을 발표했습니다.', 'Update', '3d ago', '2023-12-05', '개인정보보호위원회', null);
  }

  const boardNoticeCount = db.prepare('SELECT COUNT(*) AS n FROM board_notices').get().n;
  if (boardNoticeCount === 0) {
    const insert = db.prepare(`
      INSERT INTO board_notices (id, title, category, author, date, views, is_important, content, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insert.run('bn-1', '[긴급] Apache Log4j 2.x 보안 업데이트 권고 (CVE-2021-44228)', '보안공지', '보안운영팀 (CISO)', '2026-08-10', 342, 1, 'KRCERT 보안공지에 따라 사내 모든 Java 기반 마이크로서비스 인프라의 Log4j 패치 버전을 점검하여 주시기 바랍니다.', now);
    insert.run('bn-2', '2026년 3분기 전사 악성메일 모의훈련 실시 안내', '훈련안내', '정보보호담당자', '2026-08-01', 512, 1, '금주 수요일부터 전 임직원 대상 악성 메일 모의 훈련이 시작됩니다. 의심스러운 첨부파일이나 외부 링크 클릭 시 즉시 보안팀에 신고 바랍니다.', now);
    insert.run('bn-3', '정보보호 지침 v2.4 개정안 공시 및 적용 안내', '정책개정', '준법지원팀', '2026-07-28', 289, 0, '정보보호위원회 의결에 따른 패스워드 최소 길이 변경(10자 -> 12자) 및 2차 인증 필수 적용 규칙이 시행됩니다.', now);
    insert.run('bn-4', 'KISA KRCERT 주간 보안 위협 동향 리포트 (8월 1주차)', 'KRCERT', '보안관제센터', '2026-08-04', 198, 0, '최근 릴리즈된 오픈소스 라이브러리 공급망 공격 유형 및 대응책 요약본을 공유합니다.', now);
  }

  const committeeCount = db.prepare('SELECT COUNT(*) AS n FROM committee_agendas').get().n;
  if (committeeCount === 0) {
    const insert = db.prepare(`
      INSERT INTO committee_agendas (id, year, title, category, presenter, result, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insert.run('AGD-2026-01', '2026', '2026년 정보보호 및 개인정보보호 관리체계(ISMS-P) 운영계획(안)', '운영계획', 'Alex Security (CISO)', '원안가결', '의결완료', now);
    insert.run('AGD-2026-02', '2026', '정보보호 지침 v2.4 개정안 (계정 권한 관리 및 비밀번호 정책)', '정책개정', '이보안 팀장', '원안가결', '의결완료', now);
    insert.run('AGD-2026-03', '2026', '2026년 상반기 클라우드 인프라 위험평가 결과 보고', '위험평가', '최구축 과장', '보고완료', '의결완료', now);
    insert.run('AGD-2026-04', '2026', '재해복구(DR) 시나리오 개정 및 BCP 훈련 예산 승인건', '예산/BCP', '박운영 차장', '수정가결', '의결완료', now);
  }

  const findingCount = db.prepare('SELECT COUNT(*) AS n FROM sec_findings').get().n;
  if (findingCount === 0) {
    const insert = db.prepare(`
      INSERT INTO sec_findings (id, audit_type, domain, title, risk, assignee, due_date, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insert.run('FIND-2026-001', '내부감사', '2.6 암호화 적용', '개발 DB 서버 내 개인정보 암호화 미적용 테이블 존재', 'High', '김인프 차장', '2026-08-25', 'IN_PROGRESS', now);
    insert.run('FIND-2026-002', '외부심사', '1.1 최고경영자의 지정', '개인정보 처리방침 최신 개정본 서명본 보관 누락', 'Medium', '최정보 과장', '2026-08-15', 'RESOLVED', now);
    insert.run('FIND-2026-003', '모의해킹', '2.10 웹 보안', '관리자 페이지 BOLA (Broken Object Level Auth) 취약점', 'Critical', '이개발 팀장', '2026-08-20', 'IN_PROGRESS', now);
  }

  const checklistTemplateCount = db.prepare('SELECT COUNT(*) AS n FROM sec_review_checklist_template').get().n;
  if (checklistTemplateCount === 0) {
    const insert = db.prepare(`
      INSERT INTO sec_review_checklist_template (id, category, item, sort_order, created_at)
      VALUES (?, ?, ?, ?, ?)
    `);
    const items = [
      ['Server', 'OS 최신 보안 패치 적용 여부'],
      ['Server', '불필요 포트/서비스 비활성화 여부'],
      ['Server', 'root/관리자 계정 접근 통제 여부'],
      ['DB', '기본 계정 비밀번호 변경 여부'],
      ['DB', '개인정보 컬럼 암호화 여부'],
      ['DB', '접근 권한 최소화 여부'],
      ['Cloud', '퍼블릭 접근 차단 설정 여부'],
      ['Cloud', '저장 데이터 암호화(KMS) 적용 여부'],
      ['Cloud', 'IAM 권한 최소화 여부'],
      ['중앙관리', '권한 관리 시스템(PAM) 등록 여부'],
      ['중앙관리', '관리자 접속 이력 로깅 여부'],
      ['Network', '방화벽 정책 최소권한 원칙 적용 여부'],
      ['Network', 'VPN/전용선 등 안전한 접속 경로 확보 여부']
    ];
    items.forEach(([category, item], idx) => {
      insert.run(`SRCT-${idx + 1}`, category, item, idx, now);
    });
  }

  const reviewCount = db.prepare('SELECT COUNT(*) AS n FROM sec_reviews').get().n;
  if (reviewCount === 0) {
    const insert = db.prepare(`
      INSERT INTO sec_reviews (
        id, project_name, review_type, requester, date, status, decision, ip_address, cloud_type, checklist,
        review_comment, reviewed_by, reviewed_at, followup_note, followup_by, followup_at,
        final_result, completed_by, completed_at, created_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const checklist1 = [
      { category: 'Server', item: 'OS 최신 보안 패치 적용 여부', checked: true },
      { category: 'Server', item: '불필요 포트/서비스 비활성화 여부', checked: true },
      { category: 'Cloud', item: 'IAM 권한 최소화 여부', checked: false }
    ];
    const checklist2 = [
      { category: 'Cloud', item: '저장 데이터 암호화(KMS) 적용 여부', checked: true },
      { category: 'Cloud', item: '퍼블릭 접근 차단 설정 여부', checked: true }
    ];
    const checklist3 = [
      { category: 'Network', item: '방화벽 정책 최소권한 원칙 적용 여부', checked: true },
      { category: '중앙관리', item: '권한 관리 시스템(PAM) 등록 여부', checked: false }
    ];

    insert.run(
      'SR-2026-08', 'AI 기반 고객 상담 챗봇 서비스 신규 구축', '일반', '서비스기획팀', '2026-08-05', 'COMPLETED', '조건부 승인 (API 접근제어 강화)',
      '10.0.6.40', 'Cloud', JSON.stringify(checklist1),
      'IAM 권한 최소화가 미흡하여 조건부 승인 처리. 배포 전 최소권한 정책 반영 필요.', '이보안 팀장', '2026-08-06',
      null, null, null,
      'CONDITIONAL', '이보안 팀장', '2026-08-07', now
    );
    insert.run(
      'SR-2026-09', 'AWS EBS 볼륨 KMS 커스텀 암호화 키 전환', '대외', '클라우드운영팀', '2026-08-11', 'REVIEWING', '검토 의견 작성 완료',
      'N/A', 'Cloud', JSON.stringify(checklist2),
      '전반적으로 양호하나 키 순환 주기 정책 확인이 추가로 필요합니다.', '이보안 팀장', '2026-08-12',
      null, null, null,
      null, null, null, now
    );
    insert.run(
      'SR-2026-10', '사내 네트워크 백본 스위치 이중화 구성 변경', '일반', '인프라운영팀', '2026-08-13', 'REQUESTED', '접수 완료 (검토 대기중)',
      '10.0.1.1', 'On-Premise', JSON.stringify(checklist3),
      null, null, null,
      null, null, null,
      null, null, null, now
    );
  }

  const docCount = db.prepare('SELECT COUNT(*) AS n FROM sec_docs').get().n;
  if (docCount === 0) {
    const insert = db.prepare(`
      INSERT INTO sec_docs (id, category, name, version, updated, author, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    insert.run('DOC-001', '지침서', 'KSecPortal 정보보호 관리 지침서', 'v2.4', '2026-08-01', 'Alex Security', now);
    insert.run('DOC-002', '가이드라인', '클라우드 인프라 시큐어 코딩 및 보안가이드', 'v1.8', '2026-07-15', '이개발 팀장', now);
    insert.run('DOC-003', '양식/서식', '외주 인력 보안 서약서 및 정보자산 반출입 신청서', 'v3.0', '2026-05-10', '최정보 과장', now);
  }

  const opStatusCount = db.prepare('SELECT COUNT(*) AS n FROM op_status_items').get().n;
  if (opStatusCount === 0) {
    const insert = db.prepare(`
      INSERT INTO op_status_items (id, year, type, title, target_month, months, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const rows = [
      ['정보보호위원회 개최', '매분기', [true, false, false, true, false, false, true, false, false, false, false, false]],
      ['전사 취약점 점검 (웹/서버/DB)', '반기 1회', [false, false, false, false, false, true, false, false, false, false, false, true]],
      ['악성메일 모의훈련', '분기 1회', [false, false, true, false, false, true, false, true, false, false, false, false]],
      ['ISMS-P 사내 내부감사', '연 1회', [false, false, false, false, false, true, false, false, false, false, false, false]],
      ['개인정보 접속기록 월간 점검', '매월', [true, true, true, true, true, true, true, true, false, false, false, false]]
    ];
    rows.forEach((row, i) => {
      insert.run(`OPS-2026-${i + 1}`, '2026', 'ISMS', row[0], row[1], JSON.stringify(row[2]), now);
    });
  }

  const riskCount = db.prepare('SELECT COUNT(*) AS n FROM risk_register').get().n;
  if (riskCount === 0) {
    const insert = db.prepare(`
      INSERT INTO risk_register (id, title, likelihood, impact, risk_score, level, asset, mitigation_plan, status, owner, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insert.run('RISK-01', '외부 인터넷 접점 LB 서버 메모리 힙 오버플로우 위험', 4, 5, 20, 'CRITICAL', 'frontend-lb-01', 'libwebp 패치 적용 및 WAF 바운딩 차단 룰 강화', 'In Progress', 'Alex Security', now);
    insert.run('RISK-02', 'Confluence 서버 인가되지 않은 권한 상승 및 관리자 생성 위험', 3, 5, 15, 'HIGH', 'confluence-wiki', 'Atlassian emergency patch 적용 완료 및 IP 접근 제한', 'Mitigated', 'IT Ops', now);
    insert.run('RISK-03', '클라우드 S3 버킷 PII 스토리지 비암호화 유출 위험', 2, 4, 8, 'MEDIUM', 'aws-s3-backup-vault', 'KMS 자동 Server-Side Encryption (SSE-KMS) 강제 적용', 'Mitigated', 'Sarah Ops', now);
  }

  const dpiaCount = db.prepare('SELECT COUNT(*) AS n FROM dpia_projects').get().n;
  if (dpiaCount === 0) {
    const insert = db.prepare(`
      INSERT INTO dpia_projects (id, title, target_count, data_items, status, progress, note, date, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insert.run('DPIA-2026-01', '고객 통합 회원 DB 및 AI 추천 엔진 평가', 2500000, '이름, 이메일, 생년월일, 구매 이력', '승인 완료', 100, '평가 결과 보고서 (PDF)', '2026-07-15', now);
    insert.run('DPIA-2026-02', '신규 마케팅 마이데이터 연동 서비스', 500000, '금융 거래 내역, 신용 평점 데이터', '평가 진행 중', 60, '위험 요소 4건 검토 중', null, now);
  }

  const trainingCount = db.prepare('SELECT COUNT(*) AS n FROM training_courses').get().n;
  if (trainingCount === 0) {
    const insert = db.prepare(`
      INSERT INTO training_courses (id, title, category, description, due_date, total_assignees, completed_count, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insert.run('TRN-2026-01', '2026년 상반기 정보보호 및 개인정보보호 법정의무교육', '법정필수', '개인정보보호법, 정보통신망법에 따른 연 1회 법정 의무 교육입니다.', '2026-06-30', 320, 305, '완료', now);
    insert.run('TRN-2026-02', '시큐어 코딩 실무 교육 (OWASP Top 10)', '기술교육', 'OWASP Top 10 취약점 유형과 시큐어 코딩 실습을 다루는 개발자 대상 교육입니다.', '2026-09-15', 85, 40, '진행중', now);
    insert.run('TRN-2026-03', '신입사원 정보보호 온보딩 교육', '온보딩', '신규 입사자 대상 사내 보안 정책 및 정보보호 기본 소양 교육입니다.', '2026-12-31', 12, 0, '예정', now);
  }

  const phishingCount = db.prepare('SELECT COUNT(*) AS n FROM phishing_campaigns').get().n;
  if (phishingCount === 0) {
    const insert = db.prepare(`
      INSERT INTO phishing_campaigns (id, title, sent_date, target_count, opened_count, clicked_count, reported_count, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insert.run('PHISH-2026-01', '2026년 3분기 전사 스피어피싱 모의훈련', '2026-08-01', 320, 98, 22, 54, '완료', now);
    insert.run('PHISH-2026-02', '경영진 대상 타겟형 APT 모의훈련', '2026-09-10', 15, 0, 0, 0, '예정', now);
  }

  const cceCount = db.prepare('SELECT COUNT(*) AS n FROM cce_items').get().n;
  if (cceCount === 0) {
    const insertItem = db.prepare(`
      INSERT INTO cce_items (id, category, title, description, status, severity, asset, assignee, checked_date, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertTimeline = db.prepare(`
      INSERT INTO cce_timeline (id, item_id, type, author, text, timestamp, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    const seedItems = [
      {
        id: 'CCE-2026-001', category: 'Server', title: '불필요한 서비스(Telnet, FTP) 비활성화', description: '리눅스 서버에서 텔넷/FTP 등 평문 인증 프로토콜 서비스가 비활성화되어 있어야 한다.',
        status: '취약', severity: 'HIGH', asset: 'prod-db-cluster-01', assignee: 'Alex Security', checkedDate: '2026-07-20'
      },
      {
        id: 'CCE-2026-002', category: 'DB', title: 'DBMS 기본 계정 및 기본 비밀번호 변경', description: 'DBMS 설치 시 생성되는 기본 관리자 계정의 비밀번호를 변경해야 한다.',
        status: '양호', severity: 'CRITICAL', asset: 'prod-db-cluster-01', assignee: 'Sarah Ops', checkedDate: '2026-07-22'
      },
      {
        id: 'CCE-2026-003', category: 'Cloud', title: 'S3 버킷 퍼블릭 액세스 차단 설정', description: '클라우드 스토리지 버킷은 계정 차원의 퍼블릭 액세스 차단(Block Public Access) 설정을 적용해야 한다.',
        status: '양호', severity: 'HIGH', asset: 'aws-s3-backup-vault', assignee: 'Sarah Ops', checkedDate: '2026-08-01'
      },
      {
        id: 'CCE-2026-004', category: 'Network', title: '불필요한 인바운드 포트 개방 여부 점검', description: '보안그룹/방화벽에 0.0.0.0/0으로 개방된 불필요한 인바운드 규칙이 없어야 한다.',
        status: '미점검', severity: 'MEDIUM', asset: 'frontend-lb-01', assignee: 'Alex Security', checkedDate: null
      },
      {
        id: 'CCE-2026-005', category: 'OS', title: '패스워드 복잡도 및 계정 잠금 정책 설정', description: 'OS 계정 패스워드는 최소 길이/복잡도 기준을 만족하고, 로그인 실패 시 계정 잠금 정책이 적용되어야 한다.',
        status: '취약', severity: 'MEDIUM', asset: 'gcp-k8s-cluster-dev', assignee: 'Mike Dev', checkedDate: '2026-07-18'
      }
    ];

    const now = new Date().toISOString();
    let tlCounter = 1;
    for (const item of seedItems) {
      insertItem.run(item.id, item.category, item.title, item.description, item.status, item.severity, item.asset, item.assignee, item.checkedDate, now);
      insertTimeline.run(`cce-tl-${tlCounter++}`, item.id, 'system', 'System', `점검 항목이 등록되었습니다. (상태: ${item.status})`, item.checkedDate ? `${item.checkedDate} 점검` : '미점검', now);
    }
  }
}

seedIfEmpty();
