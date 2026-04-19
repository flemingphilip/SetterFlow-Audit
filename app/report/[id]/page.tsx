// The dynamic report page: /report/[id]
// Loads the stored report from Redis by ID. If generation is still pending,
// shows a polished loading state that polls /api/status until ready.

import { notFound } from 'next/navigation';
import { loadReport } from '@/lib/storage';
import { ReportView } from './report-view';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface PageProps {
  params: { id: string };
}

export async function generateMetadata({ params }: PageProps) {
  const stored = await loadReport(params.id);
  if (!stored) return { title: 'Report Not Found \u2014 SetterFlow AI' };
  return {
    title: `${stored.payload.first_name}\u2019s Audit \u2014 SetterFlow AI`,
    description: 'Your personalised AI Revenue Leak Audit',
    robots: 'noindex, nofollow', // Keep reports out of search engines
  };
}

export default async function ReportPage({ params }: PageProps) {
  const stored = await loadReport(params.id);
  if (!stored) notFound();

  return <ReportView initial={stored} />;
}
