'use client';

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import type { StoredReport } from '@/lib/storage';
import type { GeneratedReport } from '@/lib/generate';

const LOADING_STAGES = [
  'Ingesting your quiz answers',
  'Mapping your current operations',
  'Calculating revenue leak',
  'Modelling AI agent scenarios',
  'Drafting your personalised report',
  'Finalising',
];

// Replace with your real Calendly link before going live
const CALENDLY_URL = 'https://calendly.com/YOUR-CALENDLY-LINK';

// Your guarantee line — customize before going live
const GUARANTEE_TEXT = '[Your guarantee line goes here]';

interface Props {
  initial: StoredReport;
}

export function ReportView({ initial }: Props) {
  const [data, setData] = useState<StoredReport>(initial);
  const [stageIndex, setStageIndex] = useState(0);
  const pollingRef = useRef(false);

  const isPending = data.status === 'generating';
  const isFailed = data.status === 'failed';

  // Poll for completion if pending
  useEffect(() => {
    if (!isPending || pollingRef.current) return;
    pollingRef.current = true;

    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/status/${data.id}`);
        if (!res.ok) return;
        const json = await res.json();
        if (json.status === 'ready' || json.status === 'failed') {
          window.location.reload();
        }
      } catch {}
    }, 3000);

    return () => clearInterval(interval);
  }, [isPending, data.id]);

  // Advance loading stages
  useEffect(() => {
    if (!isPending) return;
    if (stageIndex >= LOADING_STAGES.length - 1) return;
    const timer = setTimeout(() => {
      setStageIndex((i) => Math.min(i + 1, LOADING_STAGES.length - 1));
    }, 3500);
    return () => clearTimeout(timer);
  }, [stageIndex, isPending]);

  if (isFailed) return <FailedView name={data.payload.first_name} />;
  if (isPending) return <LoadingView stageIndex={stageIndex} />;
  if (!data.report) return <FailedView name={data.payload.first_name} />;

  return <FullReport data={data} />;
}

// -----------------------------------------------------------------------------
// LOADING
// -----------------------------------------------------------------------------
function LoadingView({ stageIndex }: { stageIndex: number }) {
  return (
    <main className="min-h-screen flex items-center justify-center px-6">
      <div className="max-w-2xl w-full">
        <span className="eyebrow">Building your custom audit</span>
        <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight mb-12 mt-4">
          Analysing your business<span className="animate-pulse">.</span>
          <span className="animate-pulse" style={{ animationDelay: '0.2s' }}>.</span>
          <span className="animate-pulse" style={{ animationDelay: '0.4s' }}>.</span>
        </h1>
        <div className="space-y-4">
          {LOADING_STAGES.map((label, i) => {
            const done = i < stageIndex;
            const active = i === stageIndex;
            return (
              <div key={i} className="flex items-center gap-4">
                <div className="font-mono text-xs text-text-muted w-8">
                  {String(i + 1).padStart(2, '0')}
                </div>
                <div
                  className={`w-5 h-5 border flex-shrink-0 flex items-center justify-center rounded-sm ${
                    done
                      ? 'bg-accent border-accent'
                      : active
                      ? 'border-accent'
                      : 'border-border-strong'
                  }`}
                >
                  {done && <span className="text-bg text-xs">✓</span>}
                  {active && <span className="w-2 h-2 bg-accent animate-pulse rounded-sm" />}
                </div>
                <span
                  className={`text-base md:text-lg ${
                    done ? 'text-text-muted line-through' : active ? 'text-text' : 'text-text-dim'
                  }`}
                >
                  {label}
                </span>
              </div>
            );
          })}
        </div>
        <p className="font-mono text-xs text-text-muted mt-12 text-center">
          Typical generation time: 15–25 seconds. This page will refresh automatically.
        </p>
      </div>
    </main>
  );
}

// -----------------------------------------------------------------------------
// FAILED
// -----------------------------------------------------------------------------
function FailedView({ name }: { name: string }) {
  return (
    <main className="min-h-screen flex items-center justify-center px-6">
      <div className="text-center max-w-md">
        <span className="eyebrow">Something went wrong</span>
        <h1 className="text-4xl font-extrabold mt-4 mb-6">
          Your audit didn&rsquo;t generate cleanly, {name.split(' ')[0]}.
        </h1>
        <p className="text-text-muted mb-8">
          This is rare but happens when our AI model has a hiccup. Reply to the audit email and
          we&rsquo;ll regenerate it manually within 24 hours.
        </p>
        <Link href={CALENDLY_URL} className="btn-primary">
          Book a walkthrough anyway →
        </Link>
      </div>
    </main>
  );
}

// -----------------------------------------------------------------------------
// FULL REPORT
// -----------------------------------------------------------------------------
function FullReport({ data }: { data: StoredReport }) {
  const { payload, report } = data;
  if (!report) return null;

  const firstName = payload.first_name.split(' ')[0];
  const hasUsableQuote =
    report.has_quote &&
    payload.real_reason &&
    payload.real_reason.trim().length >= 15 &&
    payload.real_reason.trim().length <= 400;

  return (
    <main className="min-h-screen">
      {/* HERO */}
      <section className="max-w-5xl mx-auto px-6 pt-20 md:pt-24 pb-10 text-center">
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-4">
          AI Revenue &amp; Operations Audit
        </h1>
        <p className="text-xl md:text-2xl font-semibold text-accent mb-3 tracking-tight">
          {firstName} — {capitalize(payload.business_type)}
        </p>
        <p className="text-sm text-text-muted">
          Generated {formatDate(data.createdAt)} for {payload.first_name} · Monthly Revenue:{' '}
          {formatCurrency(report.financial.current_revenue_monthly)}
        </p>

        <div className="guarantee-card">
          <p className="text-base mb-5">
            Your full audit is below. Ready to have SetterFlow build all of this for you,
            hands-off?
          </p>
          <a href={CALENDLY_URL} className="btn-primary" target="_blank" rel="noopener noreferrer">
            Book Your Strategy Call
          </a>
          <p className="placeholder-text">{GUARANTEE_TEXT}</p>
        </div>
      </section>

      <div className="divider" />

      {/* DIAGNOSIS */}
      <section className="max-w-4xl mx-auto text-center px-6 mb-12">
        <span className="eyebrow">Current State</span>
        <h2 className="text-3xl md:text-4xl font-bold tracking-tight mt-4">Where you are today</h2>
      </section>
      <section className="max-w-3xl mx-auto">
        <div className="diagnosis">
          <div className="text-xs font-bold uppercase tracking-[0.15em] text-accent mb-4">
            Diagnosis
          </div>
          <h3 className="text-2xl font-bold mb-5 tracking-tight">{report.diagnosis_title}</h3>

          {report.diagnosis_prose.split('\n\n').map((para, i) => (
            <Paragraph key={i} index={i} hasQuote={Boolean(hasUsableQuote)} quote={payload.real_reason}>
              {para}
            </Paragraph>
          ))}
        </div>
      </section>

      <div className="divider" />

      {/* FINANCIAL SUMMARY */}
      <section className="max-w-4xl mx-auto text-center px-6 mb-12">
        <span className="eyebrow">Financial Summary</span>
        <h2 className="text-3xl md:text-4xl font-bold tracking-tight mt-4 mb-3">
          The numbers at a glance
        </h2>
        <p className="text-text-muted max-w-2xl mx-auto text-base">
          Combined impact of all 8 AI agents deployed across your business. Conservative
          estimates based on your stated revenue and operational model.
        </p>
      </section>
      <section className="max-w-5xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <StatCard
            label="Current Monthly Revenue"
            value={formatCurrency(report.financial.current_revenue_monthly)}
            sublabel="Your baseline"
          />
          <StatCard
            label="New Revenue Unlocked"
            value={`+${formatCurrency(report.financial.new_revenue_monthly)}/mo`}
            sublabel={report.financial.new_revenue_subtitle}
            variant="success"
          />
          <StatCard
            label="Annual Impact"
            value={formatCurrency(report.financial.annual_impact)}
            sublabel="Revenue + savings, year 1"
            variant="accent"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 max-w-3xl mx-auto">
          <StatCard
            label="Current Monthly Leak"
            value={`${formatCurrency(report.financial.current_leak_monthly)}/mo`}
            sublabel={report.financial.leak_subtitle}
            variant="leak"
          />
          <StatCard
            label="Net Monthly Gain"
            value={`${formatCurrency(report.financial.net_monthly_gain)}/mo`}
            sublabel={report.financial.net_subtitle}
            variant="success"
          />
        </div>
        <div className="flex justify-center gap-6 flex-wrap mt-6 text-sm text-text-muted">
          <LegendItem color="bg-success">Revenue-generating agents</LegendItem>
          <LegendItem color="bg-purple">Cost-saving agents</LegendItem>
        </div>
      </section>

      <div className="divider" />

      {/* ORG CHART */}
      <section className="max-w-4xl mx-auto text-center px-6 mb-12">
        <span className="eyebrow">Your AI Infrastructure</span>
        <h2 className="text-3xl md:text-4xl font-bold tracking-tight mt-4 mb-3">
          Your custom AI agent setup
        </h2>
        <p className="text-text-muted max-w-2xl mx-auto">
          This is your recommended agent infrastructure. An AI Commander orchestrates 4 specialised
          department heads, each managing sub-agents across their function. Every node runs 24/7
          on Claude Opus 4.6.
        </p>
      </section>
      <section className="max-w-5xl mx-auto">
        <div className="chart-card">
          <div className="relative">
            <div className="flex justify-center mb-24">
              <div className="org-node boss">
                <span className="block text-3xl mb-2">⚡</span>
                <div className="text-xl font-bold tracking-tight mb-1">AI Revenue Commander</div>
                <div className="text-xs text-accent font-medium">Oversees All Agents</div>
              </div>
            </div>
            <div className="relative">
              <svg
                className="absolute left-0 right-0 w-full pointer-events-none"
                style={{ top: '-96px', height: '96px' }}
                viewBox="0 0 1000 100"
                preserveAspectRatio="none"
              >
                <path
                  d="M 500 0 Q 500 50 125 100"
                  stroke="rgba(56, 189, 248, 0.5)"
                  strokeWidth="1.5"
                  fill="none"
                />
                <path
                  d="M 500 0 Q 500 50 375 100"
                  stroke="rgba(56, 189, 248, 0.5)"
                  strokeWidth="1.5"
                  fill="none"
                />
                <path
                  d="M 500 0 Q 500 50 625 100"
                  stroke="rgba(56, 189, 248, 0.5)"
                  strokeWidth="1.5"
                  fill="none"
                />
                <path
                  d="M 500 0 Q 500 50 875 100"
                  stroke="rgba(56, 189, 248, 0.5)"
                  strokeWidth="1.5"
                  fill="none"
                />
              </svg>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <OrgDepartmentNode emoji="📣" title="Marketing Agent" />
                <OrgDepartmentNode emoji="📈" title="Sales Agent" />
                <OrgDepartmentNode emoji="♻️" title="Revenue Recovery" />
                <OrgDepartmentNode emoji="⚙️" title="Operations Agent" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="divider" />

      {/* THE FULL STACK — AREAS */}
      <section className="max-w-4xl mx-auto text-center px-6 mb-12">
        <span className="eyebrow">The Full Stack</span>
        <h2 className="text-3xl md:text-4xl font-bold tracking-tight mt-4 mb-3">
          8 agents, 4 business areas
        </h2>
        <p className="text-text-muted max-w-2xl mx-auto">
          Every agent below is mapped to a specific gap your answers revealed. Not a generic menu.
        </p>
      </section>
      <section className="max-w-5xl mx-auto px-6">
        {report.areas.map((area) => (
          <div key={area.area_key} className="mb-12">
            <div className="area-header">
              <div className="area-icon">{area.area_icon_emoji}</div>
              <div className="flex-1">
                <h3 className="text-xl md:text-2xl font-bold tracking-tight mb-1">
                  {area.area_label}
                </h3>
                <p className="text-sm text-text-muted">{area.area_description}</p>
              </div>
              <div className="text-right">
                <div className="text-xs text-text-muted uppercase tracking-[0.1em] mb-1">
                  Area Impact
                </div>
                <div className="text-xl font-bold text-success">{area.area_impact_label}</div>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4">
              {area.agents.map((agent, i) => (
                <AgentCard key={i} agent={agent} />
              ))}
            </div>
          </div>
        ))}
      </section>

      <div className="divider" />

      {/* FULL ROI TABLE */}
      <section className="max-w-4xl mx-auto text-center px-6 mb-12">
        <span className="eyebrow">Full Financial Model</span>
        <h2 className="text-3xl md:text-4xl font-bold tracking-tight mt-4 mb-3">
          Agent-by-agent ROI breakdown
        </h2>
        <p className="text-text-muted max-w-2xl mx-auto">
          The full math. Conservative estimates based on your revenue scale and industry
          benchmarks.
        </p>
      </section>
      <section className="max-w-5xl mx-auto px-6">
        <div className="table-wrap">
          <h3 className="text-2xl font-bold tracking-tight mb-1">Revenue &amp; Savings Breakdown</h3>
          <p className="text-text-muted text-sm mb-5">
            All 8 agents, ranked by combined monthly impact
          </p>
          <table>
            <thead>
              <tr>
                <th>Agent</th>
                <th>Type</th>
                <th>AI Cost</th>
                <th>Impact/Mo</th>
                <th>Net/Mo</th>
              </tr>
            </thead>
            <tbody>
              {report.table_rows.map((row, i) => (
                <tr key={i}>
                  <td className="font-semibold">{row.agent_name}</td>
                  <td className="text-text-muted">{row.type_label}</td>
                  <td className="tabular-nums">{row.ai_cost}</td>
                  <td
                    className={`tabular-nums font-bold ${row.is_revenue ? 'text-success' : 'text-purple'}`}
                  >
                    {row.monthly_impact}
                  </td>
                  <td
                    className={`tabular-nums font-bold ${row.is_revenue ? 'text-success' : 'text-purple'}`}
                  >
                    {row.net_monthly}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td className="text-accent">Total</td>
                <td className="text-text-muted">{report.table_totals.agent_count}</td>
                <td className="tabular-nums text-accent">{report.table_totals.ai_cost}</td>
                <td className="tabular-nums text-accent">{report.table_totals.monthly_impact}</td>
                <td className="tabular-nums text-accent">{report.table_totals.net_monthly}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      <div className="divider" />

      {/* TOP LEAKS */}
      <section className="max-w-4xl mx-auto text-center px-6 mb-12">
        <span className="eyebrow">Diagnostic Deep Dive</span>
        <h2 className="text-3xl md:text-4xl font-bold tracking-tight mt-4 mb-3">
          Your top {report.leaks.length} leaks right now
        </h2>
        <p className="text-text-muted max-w-2xl mx-auto">
          The specific places revenue is walking out the door, ranked by monthly impact.
        </p>
      </section>
      <section className="max-w-5xl mx-auto px-6 space-y-5">
        {report.leaks.map((leak) => (
          <div key={leak.number} className="leak-card">
            <div className="leak-number">#{leak.number}</div>
            <div className="leak-badge">Revenue Leak #{leak.number}</div>
            <h3 className="text-xl font-bold mb-4 leading-tight pr-16">{leak.title}</h3>
            <div className="leak-cost-line">
              Estimated cost: <strong>{formatCurrency(leak.monthly_cost)}/month</strong> (
              {formatCurrency(leak.annual_cost)}/year) — happening{' '}
              <strong>{leak.frequency}</strong>
            </div>
            <div className="leak-solution">
              <p>
                <strong>The Problem:</strong> {leak.the_problem}
              </p>
              <p>
                <strong>The AI Solution:</strong> {leak.the_solution}
              </p>
            </div>
          </div>
        ))}
      </section>

      <div className="divider" />

      {/* ROADMAP */}
      <section className="max-w-4xl mx-auto text-center px-6 mb-12">
        <span className="eyebrow">Implementation</span>
        <h2 className="text-3xl md:text-4xl font-bold tracking-tight mt-4 mb-3">
          Your 90-day deployment roadmap
        </h2>
        <p className="text-text-muted max-w-2xl mx-auto">
          Sequenced so each phase pays for the next before it starts. Revenue agents deploy first —
          cost-saving agents follow once new revenue is flowing.
        </p>
      </section>
      <section className="max-w-3xl mx-auto px-6 space-y-8">
        {report.roadmap.map((phase) => (
          <div key={phase.phase_number} className="roadmap-step">
            <div className="roadmap-num">{phase.phase_number}</div>
            <div>
              <h4 className="text-xl font-bold mb-1">{phase.title}</h4>
              <div className="text-sm font-semibold text-accent mb-3">{phase.days}</div>
              <p className="text-text-muted leading-relaxed">{phase.description}</p>
            </div>
          </div>
        ))}
      </section>

      <div className="divider" />

      {/* FINAL CTA */}
      <section className="max-w-5xl mx-auto">
        <div className="final-cta">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
            Ready to get this built?
          </h2>
          <p className="text-text-muted max-w-xl mx-auto mb-8">
            Book a strategy call. We&rsquo;ll walk through your full audit, answer your questions,
            and map out your exact implementation plan. 20 minutes — no pitch deck, no hard sell.
          </p>
          <a href={CALENDLY_URL} className="btn-cta" target="_blank" rel="noopener noreferrer">
            Book Your Strategy Call
            <span className="block text-sm font-medium opacity-70 mt-1">
              Full implementation plan + custom video walkthrough
            </span>
          </a>
          <p className="placeholder-text mt-6">{GUARANTEE_TEXT}</p>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="text-center py-10 px-6 text-sm text-text-dim">
        © SetterFlow AI · Audit prepared for {payload.email} · Report expires in 90 days
      </footer>
    </main>
  );
}

// -----------------------------------------------------------------------------
// SUB-COMPONENTS
// -----------------------------------------------------------------------------

function StatCard({
  label,
  value,
  sublabel,
  variant,
}: {
  label: string;
  value: string;
  sublabel: string;
  variant?: 'success' | 'leak' | 'accent';
}) {
  const variantClass = variant ? variant : '';
  const valueColor =
    variant === 'success'
      ? 'text-success'
      : variant === 'leak'
      ? 'text-leak'
      : variant === 'accent'
      ? 'text-accent'
      : 'text-text';
  return (
    <div className={`stat-card ${variantClass}`}>
      <div className="text-xs font-semibold uppercase tracking-[0.12em] text-text-muted mb-3">
        {label}
      </div>
      <div className={`text-3xl md:text-4xl font-extrabold tracking-tight mb-2 leading-none ${valueColor}`}>
        {value}
      </div>
      <div className="text-sm text-text-muted">{sublabel}</div>
    </div>
  );
}

function LegendItem({ color, children }: { color: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <div className={`w-2.5 h-2.5 rounded-full ${color}`} />
      <span>{children}</span>
    </div>
  );
}

function OrgDepartmentNode({ emoji, title }: { emoji: string; title: string }) {
  return (
    <div className="org-node">
      <span className="block text-2xl mb-2">{emoji}</span>
      <div className="font-bold text-base mb-1">{title}</div>
      <div className="text-xs text-accent font-medium">Claude Opus 4.6</div>
    </div>
  );
}

function AgentCard({ agent }: { agent: GeneratedReport['areas'][0]['agents'][0] }) {
  return (
    <div className="agent-card">
      <div className="agent-icon-wrap">{agent.icon_emoji}</div>
      <div>
        <h4 className="text-lg font-bold tracking-tight mb-1">{agent.name}</h4>
        <span className={`type-badge ${agent.type} mb-3 inline-block`}>
          {agent.type === 'revenue' ? 'Revenue Generating' : 'Cost Saving'}
        </span>
        <p className="text-text-muted text-[0.92rem] leading-relaxed mb-3 mt-2">
          {agent.what_it_does}
        </p>
        <div className="text-xs text-text-dim pt-3 border-t border-border">
          <strong className="text-text-muted font-semibold">Replaces:</strong>{' '}
          {stripReplacesPrefix(agent.replaces)}
        </div>
      </div>
      <div className="text-right min-w-[160px]">
        <div className="text-[0.65rem] uppercase tracking-[0.1em] text-text-muted mb-1">
          {agent.impact_type_label}
        </div>
        <div
          className={`text-xl font-extrabold leading-tight tracking-tight ${
            agent.type === 'revenue' ? 'text-success' : 'text-purple'
          }`}
        >
          {agent.impact_label}
        </div>
        <div className="text-xs text-text-muted mt-1.5">{agent.ai_cost_label}</div>
      </div>
    </div>
  );
}

// Allow embedding the verbatim quote between specific paragraphs of diagnosis prose
function Paragraph({
  children,
  index,
  hasQuote,
  quote,
}: {
  children: React.ReactNode;
  index: number;
  hasQuote: boolean;
  quote: string | undefined;
}) {
  // Show the quote after the first paragraph if we have one
  const showQuoteAfter = hasQuote && index === 0;
  return (
    <>
      <p>{children}</p>
      {showQuoteAfter && quote && <blockquote>&ldquo;{quote}&rdquo;</blockquote>}
    </>
  );
}

// -----------------------------------------------------------------------------
// FORMATTERS
// -----------------------------------------------------------------------------

function formatCurrency(n: number): string {
  return '$' + n.toLocaleString('en-US');
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('en-AU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function capitalize(s: string): string {
  if (!s) return '';
  return s.charAt(0).toUpperCase() + s.slice(1).replace(/_/g, ' ');
}

function stripReplacesPrefix(s: string): string {
  return s.replace(/^replaces:?\s*/i, '');
}
