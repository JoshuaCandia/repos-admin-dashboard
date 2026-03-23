import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from 'fs';
import path from 'path';
import { getConfig } from '@/lib/config/config';
import * as github from '@/lib/providers/github.provider';
import type { WeeklyReport, RepoReportSection } from '@/lib/types';

const REPORTS_DIR = path.join(process.cwd(), 'data', 'reports');

function ensureReportsDir(): void {
  if (!existsSync(REPORTS_DIR)) {
    mkdirSync(REPORTS_DIR, { recursive: true });
  }
}

export async function generateReport(): Promise<WeeklyReport> {
  const config = getConfig();
  const sections: RepoReportSection[] = [];

  for (const repoEntry of config.repos) {
    const { owner, repo } = repoEntry;

    try {
      const [repoInfo, prs] = await Promise.all([
        github.getRepoInfo(owner, repo),
        github.listOpenPRs(owner, repo),
      ]);

      sections.push({
        owner,
        repo,
        openPRs: prs.length,
        mergedPRs: 0,
        newIssues: repoInfo.openIssuesCount,
        healthScore: null,
        criticalFindings: 0,
        highFindings: 0,
      });
    } catch {
      sections.push({
        owner,
        repo,
        openPRs: 0,
        mergedPRs: 0,
        newIssues: 0,
        healthScore: null,
        criticalFindings: 0,
        highFindings: 0,
      });
    }
  }

  const report: WeeklyReport = {
    id: `report-${Date.now()}`,
    generatedAt: new Date().toISOString(),
    repos: sections,
  };

  ensureReportsDir();
  const filename = `${report.id}.json`;
  writeFileSync(path.join(REPORTS_DIR, filename), JSON.stringify(report, null, 2));

  return report;
}

export function listReports(): WeeklyReport[] {
  ensureReportsDir();
  const files = readdirSync(REPORTS_DIR).filter((f) => f.endsWith('.json'));

  return files
    .map((f) => {
      const raw = readFileSync(path.join(REPORTS_DIR, f), 'utf-8');
      return JSON.parse(raw) as WeeklyReport;
    })
    .sort((a, b) => new Date(b.generatedAt).getTime() - new Date(a.generatedAt).getTime());
}
