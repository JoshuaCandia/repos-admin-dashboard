import type { Finding, Severity } from './common.types';

export interface ReviewFinding extends Finding {
  category: 'logic' | 'security' | 'performance' | 'style' | 'bug';
}

export interface BugFinding extends Finding {
  bugType: string;
  confidence: number;
}

export interface PracticeFinding extends Finding {
  category: 'anti-pattern' | 'code-smell' | 'security' | 'performance';
  pattern: string;
}

export interface DebtItem {
  type: 'todo' | 'fixme' | 'hack' | 'complex-function' | 'large-file';
  file: string;
  line: number;
  description: string;
  severity: Severity;
}

export interface DebtAnalysis {
  score: number;
  items: DebtItem[];
  summary: string;
}

export interface HealthMetrics {
  score: number;
  staleBranches: number;
  oldPRs: number;
  openIssuesCount: number;
  lastCommitDate: string;
  commitFrequency: number[];
}

export interface DependencyAudit {
  totalDeps: number;
  outdated: DependencyInfo[];
  vulnerable: DependencyInfo[];
}

export interface DependencyInfo {
  name: string;
  currentVersion: string;
  latestVersion?: string;
  severity?: Severity;
  advisory?: string;
}

export type ScanStatus = 'idle' | 'scanning' | 'completed' | 'error';

export interface ScanState<T extends Finding> {
  status: ScanStatus;
  findings: T[];
  error?: string;
  progress?: string;
  startedAt?: string;
  completedAt?: string;
}

export interface RepoSummary {
  owner: string;
  repo: string;
  fullName: string;
  description: string | null;
  openPRs: number;
  healthScore: number | null;
  lastScanDate: string | null;
  topSeverity: Severity | null;
  language: string | null;
}

export interface WeeklyReport {
  id: string;
  generatedAt: string;
  repos: RepoReportSection[];
}

export interface RepoReportSection {
  owner: string;
  repo: string;
  openPRs: number;
  mergedPRs: number;
  newIssues: number;
  healthScore: number | null;
  criticalFindings: number;
  highFindings: number;
}
