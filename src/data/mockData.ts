import { Vulnerability, AssetItem, ComplianceControl, SecurityNotice, SbomComponent } from '../types';

export const INITIAL_VULNERABILITIES: Vulnerability[] = [
  {
    id: 'vuln-1',
    cveId: 'CVE-2023-4863',
    cvssScore: 9.8,
    severity: 'CRITICAL',
    asset: 'frontend-lb-01',
    status: 'Open',
    assignee: 'Alex Security',
    dueDate: '2023-10-15',
    isOverdue: true,
    nvdSynced: true,
    description: 'Heap buffer overflow in libwebp in Google Chrome prior to 116.0.5845.187 and libwebp 1.3.2 allows a remote attacker to perform an out of bounds memory write via a crafted HTML page. (Chromium security severity: Critical)',
    timeline: [
      {
        id: 'tl-1',
        type: 'comment',
        author: 'Alex Security',
        text: "Patch is being tested in staging. Will deploy to prod during tonight's maintenance window.",
        timestamp: 'Today, 09:12 AM'
      },
      {
        id: 'tl-2',
        type: 'warning',
        author: 'System',
        text: 'Due date breached',
        timestamp: 'Yesterday, 11:59 PM'
      },
      {
        id: 'tl-3',
        type: 'assignment',
        author: 'System',
        text: 'Assigned to Alex Security by System',
        timestamp: 'Oct 12, 14:30 PM'
      },
      {
        id: 'tl-4',
        type: 'system',
        author: 'System',
        text: 'Vulnerability registered via NVD sync',
        timestamp: 'Oct 12, 14:28 PM'
      }
    ]
  },
  {
    id: 'vuln-2',
    cveId: 'CVE-2023-38545',
    cvssScore: 8.1,
    severity: 'HIGH',
    asset: 'core-api-service',
    status: 'In-Progress',
    assignee: 'Dev Team Alpha',
    dueDate: '2023-11-01',
    isOverdue: false,
    nvdSynced: true,
    description: 'SOCKS5 proxy heap buffer overflow in curl and libcurl allows a remote attacker to overflow a heap buffer during handshake protocol negotiation.',
    timeline: [
      {
        id: 'tl-5',
        type: 'comment',
        author: 'Dev Team Alpha',
        text: 'Upgrading cURL version in Docker base image to v8.4.0 in pull request #204.',
        timestamp: 'Yesterday, 15:20 PM'
      }
    ]
  },
  {
    id: 'vuln-3',
    cveId: 'CVE-2023-22515',
    cvssScore: 10.0,
    severity: 'CRITICAL',
    asset: 'confluence-wiki',
    status: 'Resolved',
    assignee: 'IT Ops',
    dueDate: '2023-10-10',
    isOverdue: false,
    nvdSynced: true,
    description: 'Atlassian Confluence Data Center and Server privilege escalation vulnerability allowing unauthenticated attacker to create admin accounts.',
    timeline: [
      {
        id: 'tl-6',
        type: 'status_change',
        author: 'IT Ops',
        text: 'Applied emergency patch v8.5.2. Verified admin access controls.',
        timestamp: 'Oct 10, 18:00 PM'
      }
    ]
  },
  {
    id: 'vuln-4',
    cveId: 'CVE-2022-42889',
    cvssScore: 5.3,
    severity: 'MEDIUM',
    asset: 'legacy-batch-job',
    status: 'Open',
    assignee: 'Unassigned',
    dueDate: '2023-12-31',
    isOverdue: false,
    nvdSynced: true,
    description: 'Apache Commons Text performs variable interpolation that can result in Remote Code Execution when evaluating untrusted strings.',
    timeline: [
      {
        id: 'tl-7',
        type: 'system',
        author: 'System',
        text: 'Vulnerability detected during SAST nightly code scan.',
        timestamp: 'Oct 05, 02:00 AM'
      }
    ]
  },
  {
    id: 'vuln-5',
    cveId: 'CVE-2024-1086',
    cvssScore: 7.8,
    severity: 'HIGH',
    asset: 'gcp-k8s-cluster-dev',
    status: 'In-Progress',
    assignee: 'Mike Dev',
    dueDate: '2024-03-15',
    isOverdue: false,
    nvdSynced: true,
    description: 'Linux kernel netfilter use-after-free vulnerability in nftables allowing local user privilege escalation.',
    timeline: [
      {
        id: 'tl-8',
        type: 'comment',
        author: 'Mike Dev',
        text: 'Scheduling Kubernetes node pool OS image update to kernel 6.1.0-18.',
        timestamp: 'Feb 10, 10:30 AM'
      }
    ]
  }
];

export const INITIAL_ASSETS: AssetItem[] = [
  {
    id: 'asset-1',
    name: 'prod-db-cluster-01',
    ipOrDetail: '10.0.4.15',
    type: 'Server',
    criticality: 'High',
    manager: 'Alex Security',
    status: 'Active',
    lastCheck: '2 hours ago',
    environment: 'Production',
    version: 'PostgreSQL 15.3',
    vendor: 'AWS RDS'
  },
  {
    id: 'asset-2',
    name: 'aws-s3-backup-vault',
    ipOrDetail: 'AWS • us-east-1',
    type: 'Cloud',
    criticality: 'High',
    manager: 'Sarah Ops',
    status: 'Active',
    lastCheck: '1 day ago',
    environment: 'Production',
    vendor: 'Amazon Web Services'
  },
  {
    id: 'asset-3',
    name: 'KSecPortal Frontend',
    ipOrDetail: 'v1.33.1',
    type: 'Software',
    criticality: 'Medium',
    manager: 'Dev Team Alpha',
    status: 'Inactive',
    lastCheck: '5 days ago',
    environment: 'Staging',
    version: 'React 19 / Vite 6',
    vendor: 'In-House'
  },
  {
    id: 'asset-4',
    name: 'gcp-k8s-cluster-dev',
    ipOrDetail: 'GCP • asia-northeast1',
    type: 'Cloud',
    criticality: 'Low',
    manager: 'Mike Dev',
    status: 'Active',
    lastCheck: '12 hours ago',
    environment: 'Development',
    vendor: 'Google Cloud Platform'
  },
  {
    id: 'asset-5',
    name: 'frontend-lb-01',
    ipOrDetail: '10.0.1.50',
    type: 'Server',
    criticality: 'High',
    manager: 'Alex Security',
    status: 'Active',
    lastCheck: '30 mins ago',
    environment: 'Production',
    vendor: 'NGINX Plus'
  },
  {
    id: 'asset-6',
    name: 'auth-redis-cache-02',
    ipOrDetail: '10.0.2.88',
    type: 'Server',
    criticality: 'Medium',
    manager: 'Dev Team Alpha',
    status: 'Active',
    lastCheck: '3 hours ago',
    environment: 'Production',
    vendor: 'Redis Enterprise'
  }
];

export const INITIAL_SBOM: SbomComponent[] = [
  {
    id: 'sbom-1',
    name: 'libwebp',
    version: '1.3.1',
    license: 'BSD-3-Clause',
    vulnerabilitiesCount: 1,
    assetName: 'frontend-lb-01',
    riskScore: 'Critical'
  },
  {
    id: 'sbom-2',
    name: 'curl',
    version: '7.88.1',
    license: 'curl',
    vulnerabilitiesCount: 1,
    assetName: 'core-api-service',
    riskScore: 'High'
  },
  {
    id: 'sbom-3',
    name: 'spring-core',
    version: '5.3.20',
    license: 'Apache-2.0',
    vulnerabilitiesCount: 0,
    assetName: 'prod-db-cluster-01',
    riskScore: 'Safe'
  },
  {
    id: 'sbom-4',
    name: 'commons-text',
    version: '1.9',
    license: 'Apache-2.0',
    vulnerabilitiesCount: 1,
    assetName: 'legacy-batch-job',
    riskScore: 'Medium'
  }
];

export const INITIAL_COMPLIANCE_CONTROLS: ComplianceControl[] = [
  {
    id: '1.1.1',
    domainId: '1',
    domainName: '관리체계',
    subCategory: '관리체계 수립 및 운영',
    requirement: '정보보호 조직 구성',
    description: '조직은 최고정보보호책임자(CISO)를 지정하고 정보보호 전담조직을 구성해야 한다.',
    status: '준수',
    evidenceFiles: [
      { name: 'org_chart_2023.pdf', type: 'pdf', url: '#' }
    ],
    lastUpdated: '2023-09-15'
  },
  {
    id: '1.1.2',
    domainId: '1',
    domainName: '관리체계',
    subCategory: '관리체계 수립 및 운영',
    requirement: '예산 및 자원 할당',
    description: '정보보호 관리체계 운영을 위한 적절한 예산과 인력을 할당해야 한다.',
    status: '미준수',
    evidenceFiles: [],
    note: '2024년 정보보호 예산 확정안 증적 제출 필요',
    lastUpdated: '2023-10-01'
  },
  {
    id: '2.3.1',
    domainId: '2',
    domainName: '보호대책',
    subCategory: '보호대책 요구사항',
    requirement: '물리적 접근 통제',
    description: '중요 정보 자산이 있는 통제구역에 대한 접근은 엄격히 통제되고 기록되어야 한다.',
    status: '해당없음',
    evidenceFiles: [],
    note: '물리적 DC 없음(클라우드 전용 인프라 운영)',
    lastUpdated: '2023-08-20'
  },
  {
    id: '3.1.2',
    domainId: '3',
    domainName: '개인정보',
    subCategory: '개인정보 처리 단계별 요구사항',
    requirement: '수집 동의',
    description: '개인정보 수집 전 정보주체로부터 명시적인 동의를 받아야 한다.',
    status: '준수',
    evidenceFiles: [
      { name: 'Privacy Policy v2', type: 'link', url: '#' },
      { name: 'consent_form_template.pdf', type: 'pdf', url: '#' }
    ],
    lastUpdated: '2023-10-05'
  },
  {
    id: '1.2.1',
    domainId: '1',
    domainName: '관리체계',
    subCategory: '위험 관리',
    requirement: '위험 식별 및 평가',
    description: '정보자산 및 개인정보에 대한 위험을 정기적으로 식별하고 평가하여 위험관리계획을 수립해야 한다.',
    status: '준수',
    evidenceFiles: [
      { name: 'risk_assessment_report_2023.pdf', type: 'pdf' }
    ],
    lastUpdated: '2023-09-30'
  },
  {
    id: '2.1.1',
    domainId: '2',
    domainName: '보호대책',
    subCategory: '접근 통제',
    requirement: '사용자 계정 관리',
    description: '시스템 접근 권한은 업무 필요성에 따라 최소한으로 부여하고 계정 생성, 변경, 삭제 절차를 운영해야 한다.',
    status: '준수',
    evidenceFiles: [
      { name: 'account_provisioning_policy.pdf', type: 'pdf' }
    ],
    lastUpdated: '2023-10-10'
  },
  {
    id: '2.6.2',
    domainId: '2',
    domainName: '보호대책',
    subCategory: '암호화 통제',
    requirement: '전송 데이터 암호화',
    description: '네트워크를 통해 전송되는 중요정보 및 개인정보는 SSL/TLS 등 표준 암호화 통신을 적용해야 한다.',
    status: '준수',
    evidenceFiles: [
      { name: 'tls_config_audit.pdf', type: 'pdf' }
    ],
    lastUpdated: '2023-10-12'
  },
  {
    id: '3.2.1',
    domainId: '3',
    domainName: '개인정보',
    subCategory: '개인정보 파기',
    requirement: '개인정보 보유기간 및 파기',
    description: '보유기간이 경과하거나 처리목적이 달성된 개인정보는 복구 불가능한 방법으로 즉시 파기해야 한다.',
    status: '미준수',
    evidenceFiles: [],
    note: '자동 파기 스케줄러 로그 보완 필요',
    lastUpdated: '2023-10-14'
  }
];

export const INITIAL_NOTICES: SecurityNotice[] = [
  {
    id: 'notice-1',
    title: 'Apache Struts 2 RCE Vulnerability (CVE-2023-50164) Update',
    summary: 'A critical remote code execution vulnerability exists in Apache Struts. Immediate patching is advised for all internet-facing servers.',
    fullContent: 'KRCERT/CC에서는 Apache Struts 2에 존재하는 취약점(CVE-2023-50164)을 해결한 보안 업데이트를 발표했습니다. 공격자가 이를 악용할 경우 원격 코드 실행이 가능하므로 모든 관련 서비스 담당자는 보안 패치를 즉시 적용해주시기 바랍니다.\n\n[영향을 받는 버전]\n- Apache Struts 2.0.0 ~ 2.5.32\n- Apache Struts 6.0.0 ~ 6.3.0.1\n\n[조치 방안]\n- 최신 안전한 버전(Struts 2.5.33, 6.3.0.2 이상)으로 업그레이드',
    severityTag: 'High Severity',
    timeAgo: '2h ago',
    date: '2023-12-08',
    source: 'KRCERT/CC',
    cveRef: 'CVE-2023-50164'
  },
  {
    id: 'notice-2',
    title: 'Scheduled Maintenance for ISMS Certification Portal',
    summary: 'The national certification portal will be undergoing scheduled maintenance this weekend. Plan your evidence submissions accordingly.',
    fullContent: 'ISMS-P 인증심사 관리 시스템의 서버 점검 및 보안 패치 작업이 예정되어 있습니다.\n\n- 점검 일시: 2023년 12월 16일(토) 00:00 ~ 06:00 (6시간)\n- 영향: 점검 시간 중 인증 증적 업로드 및 심사 신청 서비스 일시 중단\n- 담당자 분들께서는 미리 필요한 서류 등록을 완료하여 주시기 바랍니다.',
    severityTag: 'Notice',
    timeAgo: '1d ago',
    date: '2023-12-07',
    source: 'KISA',
  },
  {
    id: 'notice-3',
    title: 'New Guidelines for Personal Information Processing in AI Services',
    summary: 'The privacy commission has released updated guidelines for handling PII within LLMs and generative AI tools.',
    fullContent: '개인정보보호위원회에서는 생성형 AI 및 LLM 서비스 개발/운영 시 준수해야 할 개인정보 처리 가이드라인을 발표했습니다.\n\n주요 내용:\n1. AI 학습 데이터 수집 시 정보주체 동의 및 가명처리 기준\n2. 사용자 프롬프트 입력 시 PII 필터링 및 오남용 방지 대책\n3. 생성된 답변에 포함될 수 있는 개인정보 누출 방지 모니터링 체계 수립',
    severityTag: 'Update',
    timeAgo: '3d ago',
    date: '2023-12-05',
    source: '개인정보보호위원회',
  }
];

