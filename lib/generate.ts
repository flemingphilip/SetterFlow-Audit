// AI-powered report generation via Claude Sonnet 4.5.
// Output schema matches the v4 design: diagnosis, financial summary,
// org chart structure, agent breakdowns by area, top leaks, roadmap.

import Anthropic from '@anthropic-ai/sdk';
import type { GhlPayload, DiagnosticResult } from './diagnostic';

// --- The structured report shape ---
export interface GeneratedReport {
  // Hero + diagnosis
  diagnosis_title: string; // "The Conversion Leak, at the $60k/mo stage"
  diagnosis_prose: string; // 2-3 paragraphs, \n\n separated
  has_quote: boolean; // whether to show the verbatim quote block

  // Financial summary
  financial: {
    current_revenue_monthly: number; // their stated revenue midpoint
    new_revenue_monthly: number;
    current_leak_monthly: number;
    total_ai_cost_monthly: number;
    net_monthly_gain: number;
    annual_impact: number;
    revenue_agent_count: number;
    savings_agent_count: number;
    new_revenue_subtitle: string; // e.g. "Across 6 revenue agents"
    leak_subtitle: string; // e.g. "Lost revenue + wasted cost"
    net_subtitle: string; // e.g. "After $1,250/mo AI cost"
  };

  // Four business areas (Marketing, Sales, Revenue Recovery, Operations)
  // Each has a label for the org chart
  areas: Array<{
    area_key: 'marketing' | 'sales' | 'recovery' | 'operations';
    area_label: string; // "Marketing & Content"
    area_icon_emoji: string;
    area_description: string; // one-liner for area header
    area_monthly_impact_dollars: number;
    area_impact_label: string; // "+$8,400/mo" or "+$5,850/mo saved"
    agents: Array<{
      name: string;
      icon_emoji: string;
      type: 'revenue' | 'savings';
      what_it_does: string; // 2-3 sentences
      replaces: string; // what existing manual work/tool it replaces
      impact_dollars: number;
      impact_label: string; // "+$4,800/mo" or "$3,200/mo"
      impact_type_label: string; // "Revenue Impact" or "Cost Saved"
      ai_cost_label: string; // "AI cost: $150/mo"
    }>;
  }>;

  // Full ROI table - all agents ranked by net monthly
  table_rows: Array<{
    agent_name: string;
    type_label: string; // "Revenue" or "Savings"
    ai_cost: string; // "$200"
    monthly_impact: string; // "+$5,400" or "$3,200"
    net_monthly: string; // "+$5,200" or "$3,100"
    is_revenue: boolean;
  }>;
  table_totals: {
    ai_cost: string;
    monthly_impact: string;
    net_monthly: string;
    agent_count: string; // "8 agents"
  };

  // Top 5 leaks
  leaks: Array<{
    number: number;
    title: string; // punchy headline of the leak
    monthly_cost: number;
    annual_cost: number;
    frequency: string; // "continuously", "weekly", "with every call"
    the_problem: string; // full paragraph
    the_solution: string; // full paragraph, references specific agent
    solution_agent_name: string; // agent that fixes it
  }>;

  // Roadmap phases
  roadmap: Array<{
    phase_number: number;
    title: string; // "Quick Win Deployment — Phase 1"
    days: string; // "Days 1-30"
    description: string; // full paragraph with <strong> allowed in specific agents
  }>;
}

// --- Revenue midpoints for financial scaffolding ---
const REVENUE_MIDPOINTS: Record<string, number> = {
  under_10k: 6000,
  '10k_30k': 20000,
  '30k_100k': 60000,
  '100k_500k': 250000,
  '500k_plus': 750000,
};

function buildPrompt(payload: GhlPayload, diagnosis: DiagnosticResult): string {
  const r = diagnosis.readable;
  const priorities = r.ai_priorities.length > 0
    ? r.ai_priorities.join(', ')
    : '(not specified)';
  const revenueMidpoint = REVENUE_MIDPOINTS[payload.monthly_revenue] ?? 20000;
  const tier = diagnosis.tierDefinition;

  return `You are generating a comprehensive AI Revenue & Operations Audit for a business owner. This is a premium deliverable \u2014 the quality bar is "senior revenue operations consultant presenting to a paying client."

# Context about the person

- Name: ${payload.first_name}
- Business type: ${r.business_type}
- What their business does (verbatim): "${payload.business_description}"
- Monthly revenue: ${r.monthly_revenue} (approx $${revenueMidpoint.toLocaleString()}/mo midpoint)
- Stated main constraint: ${r.main_constraint}
- Lead acquisition channel: ${r.lead_source}
- Manual work they described (verbatim): "${payload.manual_work}"
- Where they most want AI help: ${priorities}
${payload.real_reason ? `- Real reason for taking audit (verbatim): "${payload.real_reason}"` : ''}

# Pre-computed diagnosis

- Leak Profile: ${tier.name}
- Tier identity: ${tier.identity}
- Estimated monthly leak: $${diagnosis.leakScore.toLocaleString()}

# About SetterFlow AI (what you're recommending)

SetterFlow installs a stack of AI agents across 4 business areas. Each agent is either revenue-generating (new income) or cost-saving (reclaimed time/money).

**Marketing & Content** (revenue-generating):
- Content Agent \u2014 weekly slate of hooks/scripts/posts in their voice, from their best-performing content
- Repurposing Agent \u2014 one recorded thought into 10 platform-native outputs

**Sales & Conversion** (revenue-generating):
- Ads Creative Agent \u2014 5-10 new ad variants weekly based on top-performing content + competitor data
- Sales Marketing Agent \u2014 personalised pre-call briefs, post-call follow-ups, proposal docs, nurture sequences
- AI Appointment Setter \u2014 60-second response on all inbound channels, qualifies, books calls

**Revenue Recovery** (revenue-generating):
- Dead Lead Reactivation Agent \u2014 works cold database via SMS/email/DM, books recovered calls

**Operations & Retention** (cost-saving):
- Client Support Agent \u2014 trained on their program content, handles tier-1 questions
- Sales Call Review Agent \u2014 analyses every call, surfaces patterns, generates follow-up docs

# Your task

Generate a structured JSON report that makes this person feel seen and understood, with honest analysis of their specific situation and concrete dollar projections.

## Critical rules

- Reference THEIR actual answers throughout \u2014 especially the "manual work" description and "real reason"
- All dollar figures must be defensible: base them on their stated revenue of $${revenueMidpoint.toLocaleString()}/mo
- Revenue-generating agents typically add 4-8% of monthly revenue each. Cost-saving agents typically save 3-6% of monthly revenue in opportunity cost or labour.
- Total AI operating cost should land around 2% of their monthly revenue
- British English spelling (Australian founder)
- No em-dashes, no "In today's world", no AI clich\u00e9s
- Use their first name naturally
- The diagnosis prose should sound like you spent 45 minutes studying their business before writing

## Financial math guidelines

For a business at $${revenueMidpoint.toLocaleString()}/mo:
- Each revenue agent: aim for $${Math.round(revenueMidpoint * 0.05).toLocaleString()}-$${Math.round(revenueMidpoint * 0.08).toLocaleString()}/mo impact
- Each savings agent: aim for $${Math.round(revenueMidpoint * 0.03).toLocaleString()}-$${Math.round(revenueMidpoint * 0.06).toLocaleString()}/mo impact
- AI operating costs per agent: $100-$300/mo
- Total new revenue: roughly $${Math.round(revenueMidpoint * 0.25).toLocaleString()}-$${Math.round(revenueMidpoint * 0.35).toLocaleString()}/mo across all 6 revenue agents
- Annual impact = (new_revenue + savings) \u00d7 12, minus (ai_cost \u00d7 12)

# Output format

Return ONLY valid JSON matching this exact schema. No markdown fences, no preamble.

{
  "diagnosis_title": "string \u2014 specific headline for their situation, e.g. 'The Conversion Leak at the $60k/mo stage'",
  "diagnosis_prose": "string \u2014 2-3 paragraphs separated by \\n\\n. Opens with first name, analyses their situation using their verbatim quote if present, sets up why 8 agents. 180-250 words.",
  "has_quote": ${payload.real_reason && payload.real_reason.trim().length >= 15 ? 'true' : 'false'},

  "financial": {
    "current_revenue_monthly": ${revenueMidpoint},
    "new_revenue_monthly": number (total from revenue agents),
    "current_leak_monthly": number (sum of leaks),
    "total_ai_cost_monthly": number (sum of all agent costs),
    "net_monthly_gain": number (new_revenue + savings - ai_cost),
    "annual_impact": number (net_monthly_gain * 12),
    "revenue_agent_count": 6,
    "savings_agent_count": 2,
    "new_revenue_subtitle": "Across 6 revenue agents",
    "leak_subtitle": "Lost revenue + wasted cost",
    "net_subtitle": "After $X/mo AI cost (use actual figure)"
  },

  "areas": [
    {
      "area_key": "marketing",
      "area_label": "Marketing & Content",
      "area_icon_emoji": "\u270d\ufe0f",
      "area_description": "one-line description of what this area does",
      "area_monthly_impact_dollars": number,
      "area_impact_label": "+$X,XXX/mo",
      "agents": [
        {
          "name": "Content Agent",
          "icon_emoji": "\ud83d\udcdd",
          "type": "revenue",
          "what_it_does": "2-3 sentences describing what it does specifically for this person",
          "replaces": "string starting with 'Replaces: ...'",
          "impact_dollars": number,
          "impact_label": "+$X,XXX/mo",
          "impact_type_label": "Revenue Impact",
          "ai_cost_label": "AI cost: $XXX/mo"
        },
        {
          "name": "Repurposing Agent",
          "icon_emoji": "\ud83d\udd01",
          "type": "revenue",
          ... same structure
        }
      ]
    },
    {
      "area_key": "sales",
      "area_label": "Sales & Conversion",
      "area_icon_emoji": "\ud83c\udfaf",
      "agents": [ // 3 agents: Ads Creative, Sales Marketing, AI Appointment Setter
        ...
      ]
    },
    {
      "area_key": "recovery",
      "area_label": "Revenue Recovery",
      "area_icon_emoji": "\u267b\ufe0f",
      "agents": [ // 1 agent: Dead Lead Reactivation
        ...
      ]
    },
    {
      "area_key": "operations",
      "area_label": "Operations & Retention",
      "area_icon_emoji": "\u2699\ufe0f",
      "agents": [ // 2 agents: Client Support (savings), Sales Call Review (savings)
        ...
      ]
    }
  ],

  "table_rows": [
    // All 8 agents. Include BOTH revenue and savings. Rank by net_monthly impact descending.
    {
      "agent_name": "string",
      "type_label": "Revenue" or "Savings",
      "ai_cost": "$XXX",
      "monthly_impact": "+$X,XXX" for revenue or "$X,XXX" for savings,
      "net_monthly": "+$X,XXX" or "$X,XXX",
      "is_revenue": true or false
    }
  ],
  "table_totals": {
    "ai_cost": "$X,XXX/mo",
    "monthly_impact": "$XX,XXX/mo",
    "net_monthly": "$XX,XXX/mo",
    "agent_count": "8 agents"
  },

  "leaks": [
    // Exactly 5 leaks, ranked by monthly cost descending.
    // Should reference the agents and their actual answers.
    {
      "number": 1,
      "title": "punchy headline naming the specific leak",
      "monthly_cost": number,
      "annual_cost": number (monthly * 12),
      "frequency": "continuously" or "weekly" or "with every call" etc,
      "the_problem": "2-3 sentences describing the leak specifically",
      "the_solution": "2 sentences, references the agent by name, quantifies the recovery",
      "solution_agent_name": "string matching one of the 8 agents"
    }
  ],

  "roadmap": [
    {
      "phase_number": 1,
      "title": "Quick Win Deployment \u2014 Phase 1",
      "days": "Days 1-30",
      "description": "full paragraph describing what we build first and why"
    },
    {
      "phase_number": 2,
      "title": "Revenue Stack \u2014 Phase 2",
      "days": "Days 31-60",
      "description": "..."
    },
    {
      "phase_number": 3,
      "title": "Operations Stack \u2014 Phase 3",
      "days": "Days 61-90",
      "description": "full paragraph with specific dollar projection for end of month 3"
    }
  ]
}

Generate the complete report now.`;
}

function parseReport(rawText: string): GeneratedReport {
  let cleaned = rawText.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*\n?/, '').replace(/\n?```\s*$/, '');
  }
  const jsonStart = cleaned.indexOf('{');
  const jsonEnd = cleaned.lastIndexOf('}');
  if (jsonStart >= 0 && jsonEnd > jsonStart) {
    cleaned = cleaned.slice(jsonStart, jsonEnd + 1);
  }
  const parsed = JSON.parse(cleaned) as GeneratedReport;
  if (
    !parsed.diagnosis_title ||
    !parsed.diagnosis_prose ||
    !parsed.areas?.length ||
    !parsed.leaks?.length ||
    !parsed.roadmap?.length
  ) {
    throw new Error('Generated report missing required fields');
  }
  return parsed;
}

export async function generateReport(
  payload: GhlPayload,
  diagnosis: DiagnosticResult
): Promise<GeneratedReport> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error('ANTHROPIC_API_KEY not configured');

  const client = new Anthropic({ apiKey });
  const prompt = buildPrompt(payload, diagnosis);

  const response = await client.messages.create({
    model: 'claude-sonnet-4-5',
    max_tokens: 8000,
    messages: [{ role: 'user', content: prompt }],
  });

  const textBlock = response.content.find((b) => b.type === 'text');
  if (!textBlock || textBlock.type !== 'text') {
    throw new Error('No text content in API response');
  }
  return parseReport(textBlock.text);
}
