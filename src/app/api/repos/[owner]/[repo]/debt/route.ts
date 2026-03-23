import { NextResponse } from 'next/server';
import { analyzeDebt } from '@/lib/services/debt.service';

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ owner: string; repo: string }> },
) {
  const { owner, repo } = await params;
  const result = await analyzeDebt(owner, repo);

  if (!result.ok) {
    return NextResponse.json(
      { error: result.error.message },
      { status: 500 },
    );
  }

  return NextResponse.json(result.data);
}
