import { NextResponse } from 'next/server';
import { generateReport, listReports } from '@/lib/services/report.service';

export async function GET() {
  const reports = listReports();
  return NextResponse.json(reports);
}

export async function POST() {
  try {
    const report = await generateReport();
    return NextResponse.json(report);
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'Failed to generate report' },
      { status: 500 },
    );
  }
}
