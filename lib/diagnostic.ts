// Diagnostic engine for the GHL-driven Revenue Leak Audit.
// Takes the webhook payload, derives a Leak Profile tier + Revenue Leak Score,
// and passes everything to Claude for report generation.

// --- Shape of what GHL sends us ---
export interface GhlPayload {
  contact_id?: string;
  first_name: string;
  email: string;
  business_type: string; // online | local | professional | agency | other
  business_description: string; // free text, under 10 words
  monthly_revenue: string; // under_10k | 10k_30k | 30k_100k | 100k_500k | 500k_plus
  main_constraint: string; // lead_volume | conversion | capacity | time_trap | other
  lead_source: string; // cold_outreach | content | paid_ads | referrals
  manual_work: string; // free text, describes repetitive manual work
  ai_priorities: string | string[]; // multi-select, may arrive as comma string or array
  // Optional flags
  real_reason?: string;
}

// --- Leak Profile tiers ---
// Mapped from main_constraint, which is our strongest signal
export type Tier =
  | 'lead_drought'        // not enough leads coming in
  | 'conversion_leak'     // plenty of leads, low conversion
  | 'capacity_ceiling'    // converting but drowning in volume
  | 'time_trap'           // revenue is fine, they are the bottleneck
  | 'undefined';          // picked "other" \u2014 Claude handles loosely

export interface TierDefinition {
  key: Tier;
  number: string;
  name: string;
  identity: string; // one-line tier summary
}

export const TIERS: Record<Tier, TierDefinition> = {
  lead_drought: {
    key: 'lead_drought',
    number: '01',
    name: 'The Lead Drought',
    identity: 'Your funnel is thirsty. Not enough qualified attention reaching the top.',
  },
  conversion_leak: {
    key: 'conversion_leak',
    number: '02',
    name: 'The Conversion Leak',
    identity: 'The leads arrive. They just don\u2019t convert \u2014 and you can\u2019t tell you why.',
  },
  capacity_ceiling: {
    key: 'capacity_ceiling',
    number: '03',
    name: 'The Capacity Ceiling',
    identity: 'Demand is outrunning delivery. You\u2019re leaving deals behind.',
  },
  time_trap: {
    key: 'time_trap',
    number: '04',
    name: 'The Time Trap',
    identity: 'Revenue\u2019s fine. The business just can\u2019t operate without you.',
  },
  undefined: {
    key: 'undefined',
    number: '\u2014',
    name: 'Custom Diagnosis',
    identity: 'Your situation doesn\u2019t map to a standard profile \u2014 which is often the most interesting kind.',
  },
};

// --- Revenue midpoints for leak score math ---
const REVENUE_MIDPOINTS: Record<string, number> = {
  under_10k: 6000,
  '10k_30k': 20000,
  '30k_100k': 60000,
  '100k_500k': 250000,
  '500k_plus': 750000,
};

// --- Tier derivation (deterministic from main_constraint) ---
function deriveTier(constraint: string): Tier {
  const map: Record<string, Tier> = {
    lead_volume: 'lead_drought',
    conversion: 'conversion_leak',
    capacity: 'capacity_ceiling',
    time_trap: 'time_trap',
    other: 'undefined',
  };
  return map[constraint] ?? 'undefined';
}

// --- Leak score calculation ---
// More conservative than the old version since we don\u2019t have lead count.
// Uses monthly revenue × tier-specific leak multiplier.
function calculateLeakScore(tier: Tier, monthlyRevenue: string): number {
  const revenue = REVENUE_MIDPOINTS[monthlyRevenue] ?? 20000;

  // Conservative multipliers \u2014 deliberately underestimate, never inflate.
  const multipliers: Record<Tier, number> = {
    lead_drought: 0.20,      // Missing top-of-funnel growth
    conversion_leak: 0.15,   // Leaking deals in the funnel
    capacity_ceiling: 0.12,  // Losing overflow
    time_trap: 0.10,         // Opportunity cost of founder time
    undefined: 0.10,
  };

  return Math.round(revenue * multipliers[tier]);
}

// --- Readable label helpers (for prompt context) ---
const LABELS = {
  business_type: {
    online: 'Online business',
    local: 'Brick & mortar / local service',
    professional: 'Professional services',
    agency: 'Agency or service business',
    other: 'Other',
  } as Record<string, string>,
  monthly_revenue: {
    under_10k: 'Under $10k/month',
    '10k_30k': '$10k\u2013$30k/month',
    '30k_100k': '$30k\u2013$100k/month',
    '100k_500k': '$100k\u2013$500k/month',
    '500k_plus': '$500k+/month',
  } as Record<string, string>,
  main_constraint: {
    lead_volume: 'Not enough new leads coming in',
    conversion: 'Plenty of leads but they\u2019re not converting',
    capacity: 'Leads converting but can\u2019t handle the volume',
    time_trap: 'Revenue is fine but trapped in the business',
    other: 'Something else',
  } as Record<string, string>,
  lead_source: {
    cold_outreach: 'Cold outreach',
    content: 'Content',
    paid_ads: 'Paid ads',
    referrals: 'Referrals',
  } as Record<string, string>,
  ai_priorities: {
    marketing: 'Marketing & content',
    sales: 'Sales conversations',
    follow_up: 'Lead follow-up',
    support: 'Customer support',
    onboarding: 'Client onboarding',
    admin: 'Admin & operations',
  } as Record<string, string>,
};

export function readableLabel(
  field: keyof typeof LABELS,
  value: string
): string {
  return LABELS[field][value] ?? value;
}

// Normalise ai_priorities which may come in as array or comma string
export function normalisePriorities(raw: string | string[]): string[] {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  return raw.split(',').map((s) => s.trim()).filter(Boolean);
}

// --- Main diagnostic result ---
export interface DiagnosticResult {
  tier: Tier;
  tierDefinition: TierDefinition;
  leakScore: number;
  // Readable echoes of their answers, for prompt-building
  readable: {
    business_type: string;
    monthly_revenue: string;
    main_constraint: string;
    lead_source: string;
    ai_priorities: string[];
  };
}

export function diagnose(payload: GhlPayload): DiagnosticResult {
  const tier = deriveTier(payload.main_constraint);
  const leakScore = calculateLeakScore(tier, payload.monthly_revenue);
  const priorities = normalisePriorities(payload.ai_priorities);

  return {
    tier,
    tierDefinition: TIERS[tier],
    leakScore,
    readable: {
      business_type: readableLabel('business_type', payload.business_type),
      monthly_revenue: readableLabel('monthly_revenue', payload.monthly_revenue),
      main_constraint: readableLabel('main_constraint', payload.main_constraint),
      lead_source: readableLabel('lead_source', payload.lead_source),
      ai_priorities: priorities.map((p) => readableLabel('ai_priorities', p)),
    },
  };
}
