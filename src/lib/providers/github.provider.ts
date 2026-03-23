import { Octokit } from '@octokit/rest';
import type {
  RepoInfo,
  PullRequest,
  PRFile,
  Branch,
  CommitActivity,
  DependabotAlert,
  TreeEntry,
  FileContent,
} from '@/lib/types';

let octokitInstance: Octokit | null = null;

function getOctokit(): Octokit {
  if (!octokitInstance) {
    const token = process.env.GITHUB_TOKEN;
    if (!token) throw new Error('GITHUB_TOKEN is not set');
    octokitInstance = new Octokit({ auth: token });
  }
  return octokitInstance;
}

export function resetOctokit(): void {
  octokitInstance = null;
}

export async function getRepoInfo(owner: string, repo: string): Promise<RepoInfo> {
  const octokit = getOctokit();
  const { data } = await octokit.repos.get({ owner, repo });

  return {
    owner,
    repo,
    fullName: data.full_name,
    description: data.description,
    defaultBranch: data.default_branch,
    language: data.language,
    stars: data.stargazers_count,
    openIssuesCount: data.open_issues_count,
    updatedAt: data.updated_at ?? new Date().toISOString(),
    pushedAt: data.pushed_at ?? new Date().toISOString(),
  };
}

export async function listOpenPRs(owner: string, repo: string): Promise<PullRequest[]> {
  const octokit = getOctokit();
  const { data } = await octokit.pulls.list({
    owner,
    repo,
    state: 'open',
    sort: 'updated',
    direction: 'desc',
    per_page: 50,
  });

  return data.map((pr) => ({
    number: pr.number,
    title: pr.title,
    body: pr.body,
    state: pr.state,
    author: pr.user?.login ?? 'unknown',
    authorAvatar: pr.user?.avatar_url ?? '',
    createdAt: pr.created_at,
    updatedAt: pr.updated_at,
    headBranch: pr.head.ref,
    baseBranch: pr.base.ref,
    additions: 0,
    deletions: 0,
    changedFiles: 0,
    draft: pr.draft ?? false,
    labels: pr.labels.map((l) => (typeof l === 'string' ? l : l.name ?? '')),
    url: pr.html_url,
  }));
}

export async function getPRDetails(
  owner: string,
  repo: string,
  number: number,
): Promise<PullRequest> {
  const octokit = getOctokit();
  const { data: pr } = await octokit.pulls.get({ owner, repo, pull_number: number });

  return {
    number: pr.number,
    title: pr.title,
    body: pr.body,
    state: pr.state,
    author: pr.user?.login ?? 'unknown',
    authorAvatar: pr.user?.avatar_url ?? '',
    createdAt: pr.created_at,
    updatedAt: pr.updated_at,
    headBranch: pr.head.ref,
    baseBranch: pr.base.ref,
    additions: pr.additions,
    deletions: pr.deletions,
    changedFiles: pr.changed_files,
    draft: pr.draft ?? false,
    labels: pr.labels.map((l) => (typeof l === 'string' ? l : l.name ?? '')),
    url: pr.html_url,
  };
}

export async function getPRDiff(
  owner: string,
  repo: string,
  number: number,
): Promise<string> {
  const octokit = getOctokit();
  const { data } = await octokit.pulls.get({
    owner,
    repo,
    pull_number: number,
    mediaType: { format: 'diff' },
  });

  return data as unknown as string;
}

export async function getPRFiles(
  owner: string,
  repo: string,
  number: number,
): Promise<PRFile[]> {
  const octokit = getOctokit();
  const { data } = await octokit.pulls.listFiles({
    owner,
    repo,
    pull_number: number,
    per_page: 100,
  });

  return data.map((f) => ({
    filename: f.filename,
    status: f.status,
    additions: f.additions,
    deletions: f.deletions,
    patch: f.patch,
  }));
}

export async function getRepoTree(
  owner: string,
  repo: string,
  sha: string = 'HEAD',
): Promise<TreeEntry[]> {
  const octokit = getOctokit();
  const { data } = await octokit.git.getTree({
    owner,
    repo,
    tree_sha: sha,
    recursive: 'true',
  });

  return data.tree
    .filter((entry) => entry.type === 'blob' && entry.path)
    .map((entry) => ({
      path: entry.path!,
      type: entry.type as 'blob' | 'tree',
      size: entry.size,
      sha: entry.sha!,
    }));
}

export async function getFileContent(
  owner: string,
  repo: string,
  path: string,
  ref?: string,
): Promise<FileContent> {
  const octokit = getOctokit();
  const { data } = await octokit.repos.getContent({
    owner,
    repo,
    path,
    ref,
  });

  if (Array.isArray(data) || data.type !== 'file') {
    throw new Error(`Path ${path} is not a file`);
  }

  const content = Buffer.from(data.content, 'base64').toString('utf-8');
  return {
    path,
    content,
    size: data.size,
  };
}

export async function getMultipleFileContents(
  owner: string,
  repo: string,
  paths: string[],
  ref?: string,
): Promise<FileContent[]> {
  const results: FileContent[] = [];

  // Process in batches of 10 to avoid rate limits
  const batchSize = 10;
  for (let i = 0; i < paths.length; i += batchSize) {
    const batch = paths.slice(i, i + batchSize);
    const batchResults = await Promise.allSettled(
      batch.map((p) => getFileContent(owner, repo, p, ref)),
    );

    for (const result of batchResults) {
      if (result.status === 'fulfilled') {
        results.push(result.value);
      }
    }
  }

  return results;
}

export async function getBranches(owner: string, repo: string): Promise<Branch[]> {
  const octokit = getOctokit();
  const { data } = await octokit.repos.listBranches({
    owner,
    repo,
    per_page: 100,
  });

  const repoInfo = await getRepoInfo(owner, repo);

  const branches: Branch[] = [];
  for (const branch of data) {
    const { data: commit } = await octokit.repos.getCommit({
      owner,
      repo,
      ref: branch.commit.sha,
    });

    branches.push({
      name: branch.name,
      lastCommitDate: commit.commit.committer?.date ?? new Date().toISOString(),
      lastCommitAuthor: commit.commit.author?.name ?? 'unknown',
      isDefault: branch.name === repoInfo.defaultBranch,
    });
  }

  return branches;
}

export async function getCommitActivity(
  owner: string,
  repo: string,
): Promise<CommitActivity[]> {
  const octokit = getOctokit();

  try {
    const { data } = await octokit.repos.getCommitActivityStats({ owner, repo });
    if (!Array.isArray(data)) return [];

    return data.map((week) => ({
      week: new Date(week.week * 1000).toISOString(),
      total: week.total,
      days: week.days,
    }));
  } catch {
    return [];
  }
}

export async function getDependabotAlerts(
  owner: string,
  repo: string,
): Promise<DependabotAlert[]> {
  const octokit = getOctokit();

  try {
    const { data } = await octokit.dependabot.listAlertsForRepo({
      owner,
      repo,
      state: 'open',
      per_page: 50,
    });

    return data.map((alert) => ({
      id: alert.number,
      severity: alert.security_vulnerability?.severity ?? 'unknown',
      packageName: alert.security_vulnerability?.package?.name ?? 'unknown',
      vulnerableRange: alert.security_vulnerability?.vulnerable_version_range ?? '',
      patchedVersion: alert.security_vulnerability?.first_patched_version?.identifier ?? null,
      summary: alert.security_advisory?.summary ?? '',
      createdAt: alert.created_at,
    }));
  } catch {
    return [];
  }
}

export async function getLatestCommitSha(
  owner: string,
  repo: string,
): Promise<string> {
  const octokit = getOctokit();
  const { data } = await octokit.repos.listCommits({
    owner,
    repo,
    per_page: 1,
  });

  return data[0]?.sha ?? '';
}

export async function validateRepo(owner: string, repo: string): Promise<boolean> {
  try {
    await getRepoInfo(owner, repo);
    return true;
  } catch {
    return false;
  }
}

export async function listUserRepos(): Promise<RepoInfo[]> {
  const octokit = getOctokit();
  const repos: RepoInfo[] = [];

  for await (const response of octokit.paginate.iterator(
    octokit.repos.listForAuthenticatedUser,
    { per_page: 100, sort: 'pushed', direction: 'desc' },
  )) {
    for (const r of response.data) {
      repos.push({
        owner: r.owner.login,
        repo: r.name,
        fullName: r.full_name,
        description: r.description,
        defaultBranch: r.default_branch,
        language: r.language,
        stars: r.stargazers_count,
        openIssuesCount: r.open_issues_count,
        updatedAt: r.updated_at ?? new Date().toISOString(),
        pushedAt: r.pushed_at ?? new Date().toISOString(),
      });
    }
  }

  return repos;
}
