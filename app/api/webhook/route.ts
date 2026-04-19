// POST /api/webhook
// Receives the GHL quiz submission, creates a pending report record,
// returns the reportUrl fast, then generates the audit in the background.

import { NextRequest, NextResponse } from 'next/server';
import { diagnose, type GhlPayload } from '@/lib/diagnostic';
import { generateReport } from '@/lib/generate';
import { saveReport, newReportId, type StoredReport } from '@/lib/storage';

// Allow up to 60s for background generation to complete
export const maxDuration = 60;

// Basic field validation before we burn tokens
function validatePayload(body: unknown): GhlPayload | null {
  if (!body || typeof body !== 'object') return null;
  const p = body as Record<string, unknown>;

  const required = [
    'first_name',
    'email',
    'business_type',
    'business_description',
    'monthly_revenue',
    'main_constraint',
    'lead_source',
    'manual_work',
  ];
  for (const key of required) {
    if (typeof p[key] !== 'string' || !(p[key] as string).trim()) {
      return null;
    }
  }

  return p as unknown as GhlPayload;
}

export async function POST(req: NextRequest) {
  // Optional shared-secret check to prevent abuse.
  // If WEBHOOK_SECRET is set in env, GHL must send matching X-Webhook-Secret header.
  const expectedSecret = process.env.WEBHOOK_SECRET;
  if (expectedSecret) {
    const providedSecret = req.headers.get('x-webhook-secret');
    if (providedSecret !== expectedSecret) {
      return NextResponse.json(
        { ok: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Invalid JSON' },
      { status: 400 }
    );
  }

  const payload = validatePayload(body);
  if (!payload) {
    return NextResponse.json(
      { ok: false, error: 'Missing required fields' },
      { status: 400 }
    );
  }

  // Run the deterministic diagnosis (fast, synchronous)
  const diagnosis = diagnose(payload);

  // Allocate a report ID and save a "generating" record immediately.
  // This way if the user clicks through before generation finishes,
  // the report page shows a loading state instead of 404.
  const id = newReportId();
  const now = new Date().toISOString();
  const pendingRecord: StoredReport = {
    id,
    createdAt: now,
    payload,
    diagnosis,
    report: null,
    status: 'generating',
  };
  await saveReport(pendingRecord);

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ||
    `https://${req.headers.get('host')}`;
  const reportUrl = `${baseUrl}/report/${id}`;

  // Log the submission
  console.log('[WEBHOOK_RECEIVED]', JSON.stringify({
    id,
    email: payload.email,
    firstName: payload.first_name,
    tier: diagnosis.tier,
    leakScore: diagnosis.leakScore,
    reportUrl,
  }));

  // Kick off report generation. We await it so Vercel keeps the function
  // running until it finishes (within the 60s maxDuration). But we return
  // the response to GHL BEFORE the generation completes by using
  // a streaming pattern: return response headers first.
  //
  // Simpler approach: since GHL is fine with 30s wait, we just generate
  // synchronously here. If it takes 20s, GHL waits 20s. That's acceptable.
  try {
    const report = await generateReport(payload, diagnosis);
    await saveReport({
      ...pendingRecord,
      report,
      status: 'ready',
    });
    console.log('[GENERATION_COMPLETE]', id);

    // Forward to backup webhook if configured (for your CRM/logging)
    const backupWebhookUrl = process.env.BACKUP_WEBHOOK_URL;
    if (backupWebhookUrl) {
      try {
        await fetch(backupWebhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id, payload, diagnosis, report, reportUrl }),
        });
      } catch (err) {
        console.error('[BACKUP_WEBHOOK_ERROR]', err);
      }
    }
  } catch (err) {
    console.error('[GENERATION_ERROR]', id, err);
    await saveReport({
      ...pendingRecord,
      status: 'failed',
    });
    // Don\u2019t fail the webhook response \u2014 GHL still gets a URL,
    // and the report page shows a retry option for failed generations.
  }

  return NextResponse.json({
    ok: true,
    id,
    reportUrl,
  });
}
