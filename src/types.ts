export type NavPath =
  | 'dashboard'
  | 'notice'
  | 'risk-management'
  | 'committee'
  | 'secfinding'
  | 'vulnerabilities'
  | 'cce'
  | 'secreview'
  | 'opstatus'
  | 'asset-inventory'
  | 'training'
  | 'phishing'
  | 'compliance'
  | 'dpia'
  | 'secdoc'
  | 'settings'
  | 'admin-settings';

export type SeverityLevel = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

export interface TimelineEvent {
  id: string;
  type: 'comment' | 'warning' | 'assignment' | 'system' | 'status_change';
  author: string;
  text: string;
  timestamp: string;
}

export interface Vulnerability {
  id: string;
  cveId: string;
  cvssScore: number;
  severity: SeverityLevel;
  asset: string;
  assetId?: string;
  status: 'Open' | 'In-Progress' | 'Resolved' | 'Closed';
  assignee: string;
  dueDate: string;
  isOverdue?: boolean;
  nvdSynced: boolean;
  description: string;
  timeline: TimelineEvent[];
}

export interface AssetItem {
  id: string;
  name: string;
  ipOrDetail: string;
  type: 'Server' | 'Cloud' | 'Software' | 'Database';
  criticality: 'High' | 'Medium' | 'Low';
  manager: string;
  status: 'Active' | 'Inactive' | 'Maintenance';
  lastCheck: string;
  environment: 'Production' | 'Staging' | 'Development';
  version?: string;
  vendor?: string;
}

export interface SbomComponent {
  id: string;
  name: string;
  version: string;
  license: string;
  vulnerabilitiesCount: number;
  assetName: string;
  riskScore: string;
}

export interface ComplianceControl {
  id: string;
  domainId: '1' | '2' | '3';
  domainName: '관리체계' | '보호대책' | '개인정보';
  subCategory: string;
  requirement: string;
  description: string;
  status: '준수' | '미준수' | '해당없음';
  evidenceFiles: Array<{ id?: number; name: string; type: 'pdf' | 'link' | 'image' | 'doc'; url?: string; downloadable?: boolean }>;
  note?: string;
  lastUpdated: string;
}

export interface SecurityNotice {
  id: string;
  title: string;
  summary: string;
  fullContent?: string;
  severityTag: 'High Severity' | 'Notice' | 'Update' | 'Critical';
  timeAgo: string;
  date: string;
  source: string;
  cveRef?: string;
}

export interface BoardNotice {
  id: string;
  title: string;
  category: string;
  author: string;
  date: string;
  views: number;
  isImportant: boolean;
  content: string;
}

export interface CommitteeAgenda {
  id: string;
  year: string;
  title: string;
  category: string;
  presenter: string;
  result: string;
  status: string;
}

export interface SecFinding {
  id: string;
  auditType: string;
  domain: string;
  title: string;
  risk: string;
  assignee: string;
  dueDate: string;
  status: 'IN_PROGRESS' | 'RESOLVED';
}

export interface ChecklistItem {
  category: string;
  item: string;
  checked: boolean;
}

export interface SecReviewChecklistTemplateItem {
  id: string;
  category: string;
  item: string;
  sortOrder: number;
}

export interface SecReviewFileRef {
  name: string;
  downloadable: boolean;
}

export interface SecReview {
  id: string;
  projectName: string;
  reviewType: string;
  requester: string;
  date: string;
  status: 'REQUESTED' | 'REVIEWING' | 'FOLLOWUP' | 'COMPLETED';
  decision: string;
  ipAddress?: string;
  cloudType?: 'Cloud' | 'On-Premise' | 'Hybrid';
  diagram?: SecReviewFileRef;
  checklist: ChecklistItem[];
  reviewComment?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  followupNote?: string;
  followupFile?: SecReviewFileRef;
  followupBy?: string;
  followupAt?: string;
  finalResult?: 'APPROVED' | 'CONDITIONAL' | 'REJECTED';
  completedBy?: string;
  completedAt?: string;
}

export interface SecDoc {
  id: string;
  category: string;
  name: string;
  version: string;
  updated: string;
  author: string;
  downloadable?: boolean;
}

export interface OpStatusItem {
  id: string;
  year: string;
  type: string;
  title: string;
  targetMonth: string;
  months: boolean[];
}

export interface RiskItem {
  id: string;
  title: string;
  likelihood: number;
  impact: number;
  riskScore: number;
  level: string;
  asset: string;
  mitigationPlan: string;
  status: string;
  owner: string;
}

export interface DpiaProject {
  id: string;
  title: string;
  targetCount: number;
  dataItems: string;
  status: string;
  progress: number;
  note?: string;
  date?: string;
}

export interface TrainingCourse {
  id: string;
  title: string;
  category: string;
  description?: string;
  dueDate: string;
  totalAssignees: number;
  completedCount: number;
  status: '예정' | '진행중' | '완료';
}

export interface QuizQuestion {
  id: string;
  courseId: string;
  question: string;
  choices: string[];
  correctIndex: number;
}

export interface PhishingCampaign {
  id: string;
  title: string;
  sentDate: string;
  targetCount: number;
  openedCount: number;
  clickedCount: number;
  reportedCount: number;
  status: string;
}

export interface UserSettings {
  theme: string;
  density: string;
  lang: string;
}

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'member';
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface CceItem {
  id: string;
  category: string;
  title: string;
  description: string;
  status: '양호' | '취약' | '미점검';
  severity: SeverityLevel;
  asset: string;
  assignee: string;
  checkedDate?: string;
  timeline: TimelineEvent[];
}

export interface AuditLog {
  id: string;
  userId?: string;
  userName: string;
  action: string;
  entityType: string;
  entityId?: string;
  detail?: string;
  createdAt: string;
}

export interface PasswordResetRequest {
  id: string;
  userId: string;
  userName: string;
  email: string;
  status: 'pending' | 'resolved';
  createdAt: string;
  resolvedAt?: string;
}

export interface DashboardSummary {
  riskLevel: 'High' | 'Medium' | 'Low';
  openVulnCount: number;
  vulnBySeverity: Record<SeverityLevel, number>;
  cceWeakCount: number;
  cceTotalCount: number;
  cceByStatus: Record<'양호' | '취약' | '미점검', number>;
  complianceScore: number;
  complianceByDomain: Record<'1' | '2' | '3', number>;
  moduleCounts: {
    riskTotal: number;
    committeeTotal: number;
    secFindingOpen: number;
    secReviewPending: number;
    assetTotal: number;
    secDocTotal: number;
    trainingAvgCompletion: number;
    phishingLatestClickRate: number;
    dpiaInProgress: number;
    opStatusCompletionRate: number;
  };
}

export interface SecurityTrendNews {
  id: string;
  title: string;
  summary: string;
  severity: string;
  score: number | null;
  published: string;
  url: string;
}

export interface ManualSecurityNews {
  id: string;
  title: string;
  url?: string;
  content: string;
  author: string;
  createdAt: string;
}

