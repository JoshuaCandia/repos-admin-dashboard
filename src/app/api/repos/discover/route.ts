import { NextResponse } from 'next/server';
import { listUserRepos } from '@/lib/providers/github.provider';

export async function GET() {
  try {
    const repos = await listUserRepos();
    return NextResponse.json(repos);
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'Failed to fetch repos' },
      { status: 500 },
    );
  }
}
