import { NextResponse } from 'next/server';
import { getConfig, updateSettings } from '@/lib/config/config';

export async function GET() {
  const config = getConfig();
  return NextResponse.json({
    settings: config.settings,
    hasGithubToken: !!process.env.GITHUB_TOKEN,
    usesClaudeCLI: true,
  });
}

export async function PUT(request: Request) {
  const body = await request.json();
  const config = updateSettings(body);
  return NextResponse.json({ settings: config.settings });
}
