// GET /api/status/[id]
// Lightweight poll endpoint. Returns the report's current status.
// Used by the report page to show a loading state until generation completes.

import { NextRequest, NextResponse } from 'next/server';
import { loadReport } from '@/lib/storage';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const report = await loadReport(params.id);
  if (!report) {
    return NextResponse.json({ status: 'not_found' }, { status: 404 });
  }
  return NextResponse.json({
    status: report.status,
    hasReport: report.report !== null,
  });
}
