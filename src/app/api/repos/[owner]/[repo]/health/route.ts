import { NextResponse } from 'next/server';
import { getHealthMetrics } from '@/lib/services/health.service';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ owner: string; repo: string }> },
) {
  const { owner, repo } = await params;
  const result = await getHealthMetrics(owner, repo);

  if (!result.ok) {
    return NextResponse.json(
      { error: result.error.message },
      { status: 500 },
    );
  }

  return NextResponse.json(result.data);
}
