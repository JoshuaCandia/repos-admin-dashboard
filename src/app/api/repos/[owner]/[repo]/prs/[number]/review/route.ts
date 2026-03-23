import { NextResponse } from 'next/server';
import { reviewPR } from '@/lib/services/pr-review.service';

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ owner: string; repo: string; number: string }> },
) {
  const { owner, repo, number } = await params;
  const prNumber = parseInt(number, 10);

  if (isNaN(prNumber)) {
    return NextResponse.json({ error: 'Invalid PR number' }, { status: 400 });
  }

  const result = await reviewPR(owner, repo, prNumber);

  if (!result.ok) {
    return NextResponse.json(
      { error: result.error.message },
      { status: 500 },
    );
  }

  return NextResponse.json(result.data);
}
