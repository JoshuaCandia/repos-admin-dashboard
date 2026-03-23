import { NextResponse } from 'next/server';
import { getConfig, addRepo, removeRepo } from '@/lib/config/config';
import * as github from '@/lib/providers/github.provider';
import type { RepoSummary } from '@/lib/types';

export async function GET() {
  const config = getConfig();
  const summaries: RepoSummary[] = [];

  for (const entry of config.repos) {
    try {
      const info = await github.getRepoInfo(entry.owner, entry.repo);
      const prs = await github.listOpenPRs(entry.owner, entry.repo);

      summaries.push({
        owner: entry.owner,
        repo: entry.repo,
        fullName: info.fullName,
        description: info.description,
        openPRs: prs.length,
        healthScore: null,
        lastScanDate: null,
        topSeverity: null,
        language: info.language,
      });
    } catch {
      summaries.push({
        owner: entry.owner,
        repo: entry.repo,
        fullName: `${entry.owner}/${entry.repo}`,
        description: null,
        openPRs: 0,
        healthScore: null,
        lastScanDate: null,
        topSeverity: null,
        language: null,
      });
    }
  }

  return NextResponse.json(summaries);
}

export async function POST(request: Request) {
  const body = await request.json();
  const { owner, repo } = body;

  if (!owner || !repo) {
    return NextResponse.json(
      { error: 'owner and repo are required' },
      { status: 400 },
    );
  }

  try {
    await github.getRepoInfo(owner, repo);
  } catch {
    return NextResponse.json(
      { error: `Repository ${owner}/${repo} not found or not accessible` },
      { status: 404 },
    );
  }

  addRepo(owner, repo);
  return NextResponse.json({ success: true, owner, repo });
}

export async function DELETE(request: Request) {
  const body = await request.json();
  const { owner, repo } = body;

  if (!owner || !repo) {
    return NextResponse.json(
      { error: 'owner and repo are required' },
      { status: 400 },
    );
  }

  removeRepo(owner, repo);
  return NextResponse.json({ success: true });
}
