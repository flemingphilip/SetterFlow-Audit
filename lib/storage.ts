// Upstash Redis wrapper for persistent report storage.
// Each report is stored under a key like "report:abc123" for 90 days.

import { Redis } from '@upstash/redis';
import type { GhlPayload, DiagnosticResult } from './diagnostic';
import type { GeneratedReport } from './generate';

// Auto-reads UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN from env.
// These are populated automatically by the Vercel Marketplace integration.
const redis = Redis.fromEnv();

// How long to keep reports. 90 days is plenty \u2014 most leads convert in <30d.
const TTL_SECONDS = 90 * 24 * 60 * 60;

export interface StoredReport {
  id: string;
  createdAt: string;
  payload: GhlPayload;
  diagnosis: DiagnosticResult;
  report: GeneratedReport | null; // null if generation failed or pending
  status: 'generating' | 'ready' | 'failed';
}

// Generate a short, unguessable report ID.
// Uses alphanumerics only (URL-safe). 10 chars = ~60 bits of entropy,
// enough to prevent enumeration attacks at this scale.
export function newReportId(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let id = '';
  for (let i = 0; i < 10; i++) {
    id += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return id;
}

export async function saveReport(report: StoredReport): Promise<void> {
  await redis.set(`report:${report.id}`, report, { ex: TTL_SECONDS });
}

export async function loadReport(id: string): Promise<StoredReport | null> {
  // Validate ID format to prevent lookups against injected keys
  if (!/^[a-zA-Z0-9]{10}$/.test(id)) return null;
  const data = await redis.get<StoredReport>(`report:${id}`);
  return data ?? null;
}
