import * as github from '@/lib/providers/github.provider';
import type { HealthMetrics } from '@/lib/types';
import { tryCatch } from '@/lib/utils/result';
import type { Result } from '@/lib/types';

const STALE_BRANCH_DAYS = 30;
const OLD_PR_DAYS = 7;

export async function getHealthMetrics(
  owner: string,
  repo: string,
): Promise<Result<HealthMetrics>> {
  return tryCatch(async () => {
    const [repoInfo, branches, prs, activity] = await Promise.all([
      github.getRepoInfo(owner, repo),
      github.getBranches(owner, repo),
      github.listOpenPRs(owner, repo),
      github.getCommitActivity(owner, repo),
    ]);

    const now = Date.now();
    const staleBranchCount = branches.filter((b) => {
      if (b.isDefault) return false;
      const age = now - new Date(b.lastCommitDate).getTime();
      return age > STALE_BRANCH_DAYS * 24 * 60 * 60 * 1000;
    }).length;

    const oldPRCount = prs.filter((pr) => {
      const age = now - new Date(pr.createdAt).getTime();
      return age > OLD_PR_DAYS * 24 * 60 * 60 * 1000;
    }).length;

    const commitFrequency = activity
      .slice(-12)
      .map((w) => w.total);

    const score = calculateHealthScore({
      staleBranches: staleBranchCount,
      totalBranches: branches.length,
      oldPRs: oldPRCount,
      totalPRs: prs.length,
      openIssues: repoInfo.openIssuesCount,
      daysSinceLastCommit: Math.floor(
        (now - new Date(repoInfo.pushedAt).getTime()) / (24 * 60 * 60 * 1000),
      ),
      recentCommits: commitFrequency.reduce((a, b) => a + b, 0),
    });

    return {
      score,
      staleBranches: staleBranchCount,
      oldPRs: oldPRCount,
      openIssuesCount: repoInfo.openIssuesCount,
      lastCommitDate: repoInfo.pushedAt,
      commitFrequency,
    };
  }, 'HEALTH_METRICS_ERROR');
}

function calculateHealthScore(params: {
  staleBranches: number;
  totalBranches: number;
  oldPRs: number;
  totalPRs: number;
  openIssues: number;
  daysSinceLastCommit: number;
  recentCommits: number;
}): number {
  let score = 100;

  // Stale branches penalty: -2 per stale branch, max -20
  score -= Math.min(params.staleBranches * 2, 20);

  // Old PRs penalty: -5 per old PR, max -25
  score -= Math.min(params.oldPRs * 5, 25);

  // Open issues penalty: -1 per 5 issues, max -15
  score -= Math.min(Math.floor(params.openIssues / 5), 15);

  // Inactivity penalty: -5 per week since last commit, max -20
  const weeksSinceCommit = Math.floor(params.daysSinceLastCommit / 7);
  score -= Math.min(weeksSinceCommit * 5, 20);

  // Low activity penalty: if less than 5 commits in last 12 weeks, -10
  if (params.recentCommits < 5) {
    score -= 10;
  }

  return Math.max(0, Math.min(100, score));
}
