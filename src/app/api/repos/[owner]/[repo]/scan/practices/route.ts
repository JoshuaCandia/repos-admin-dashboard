import { NextResponse } from 'next/server';
import { scanForBadPractices } from '@/lib/services/practices-scan.service';

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ owner: string; repo: string }> },
) {
  const { owner, repo } = await params;
  const result = await scanForBadPractices(owner, repo);

  if (!result.ok) {
    return NextResponse.json(
      { error: result.error.message },
      { status: 500 },
    );
  }

  return NextResponse.json(result.data);
}
