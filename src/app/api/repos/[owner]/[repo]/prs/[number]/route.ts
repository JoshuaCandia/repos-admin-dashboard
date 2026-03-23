import { NextResponse } from 'next/server';
import * as github from '@/lib/providers/github.provider';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ owner: string; repo: string; number: string }> },
) {
  const { owner, repo, number } = await params;
  const prNumber = parseInt(number, 10);

  if (isNaN(prNumber)) {
    return NextResponse.json({ error: 'Invalid PR number' }, { status: 400 });
  }

  try {
    const [pr, files] = await Promise.all([
      github.getPRDetails(owner, repo, prNumber),
      github.getPRFiles(owner, repo, prNumber),
    ]);
    return NextResponse.json({ pr, files });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'Failed to fetch PR' },
      { status: 500 },
    );
  }
}
