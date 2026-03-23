import { NextResponse } from 'next/server';
import * as github from '@/lib/providers/github.provider';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ owner: string; repo: string }> },
) {
  const { owner, repo } = await params;

  try {
    const prs = await github.listOpenPRs(owner, repo);
    return NextResponse.json(prs);
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'Failed to fetch PRs' },
      { status: 500 },
    );
  }
}
