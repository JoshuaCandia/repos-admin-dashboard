export interface RepoIdentifier {
  owner: string;
  repo: string;
}

export interface RepoInfo extends RepoIdentifier {
  fullName: string;
  description: string | null;
  defaultBranch: string;
  language: string | null;
  stars: number;
  openIssuesCount: number;
  updatedAt: string;
  pushedAt: string;
}

export interface PullRequest {
  number: number;
  title: string;
  body: string | null;
  state: string;
  author: string;
  authorAvatar: string;
  createdAt: string;
  updatedAt: string;
  headBranch: string;
  baseBranch: string;
  additions: number;
  deletions: number;
  changedFiles: number;
  draft: boolean;
  labels: string[];
  url: string;
}

export interface PRFile {
  filename: string;
  status: string;
  additions: number;
  deletions: number;
  patch?: string;
}

export interface Branch {
  name: string;
  lastCommitDate: string;
  lastCommitAuthor: string;
  isDefault: boolean;
}

export interface CommitActivity {
  week: string;
  total: number;
  days: number[];
}

export interface DependabotAlert {
  id: number;
  severity: string;
  packageName: string;
  vulnerableRange: string;
  patchedVersion: string | null;
  summary: string;
  createdAt: string;
}

export interface TreeEntry {
  path: string;
  type: 'blob' | 'tree';
  size?: number;
  sha: string;
}

export interface FileContent {
  path: string;
  content: string;
  size: number;
}
