import { ArrowRight, Briefcase, FileText, Sparkles, Wallet } from "lucide-react";
import { useMemo } from "react";
import { formatMoney } from "../lib/currency";
import { calculateFreelancerWorkbench } from "../lib/financeMath";
import { calculateServiceSummary } from "../lib/serviceMath";
import type {
  AppSection,
  CurrencyCode,
  FreelancerState,
  ServicePricingState,
  WorkspaceMode,
} from "../types/calculator";

interface HomeOverviewProps {
  mode: WorkspaceMode;
  currency: CurrencyCode;
  serviceState: ServicePricingState;
  freelancerState: FreelancerState;
  onOpenSection: (section: AppSection) => void;
}

export function HomeOverview({
  mode,
  currency,
  serviceState,
  freelancerState,
  onOpenSection,
}: HomeOverviewProps) {
  const summary = useMemo(
    () => calculateServiceSummary(serviceState, true),
    [serviceState]
  );
  const freelancer = useMemo(
    () => calculateFreelancerWorkbench(freelancerState),
    [freelancerState]
  );

  const isFreelancer = mode === "freelancer";

  const modules: {
    key: AppSection;
    index: string;
    title: string;
    badge: string;
    summary: string;
    detail: string;
    stat: string;
    icon: typeof Briefcase;
  }[] = [
    isFreelancer
      ? {
          key: "service",
          index: "01",
          title: "Freelancer Pricing",
          badge: "Rates & Retainers",
          summary:
            "Set a floor hourly rate, day rate, fixed project quote, and monthly retainer from real take-home goals.",
          detail:
            "Accounts for tax set-aside, overhead, paid time off, and paid client hours.",
          stat: `${formatMoney(freelancer.hourlyRate, currency)}/hr min · ${formatMoney(freelancer.projectRecommendedQuote, currency)} project quote`,
          icon: Briefcase,
        }
      : {
          key: "service",
          index: "01",
          title: "Business Pricing",
          badge: `${serviceState.services.length} Packages`,
          summary:
            "Build profitable service packages from per-item costs, payroll, startup equipment, and monthly overhead.",
          detail:
            "Includes industry templates, break-even volume, and ways to test price & sales changes.",
          stat: `${formatMoney(summary.netMonthlyProfit, currency)}/mo est. profit · ${summary.overallMarginPercent.toFixed(1)}% margin`,
          icon: Briefcase,
        },
    {
      key: "finance",
      index: "02",
      title: "Finance Calculators",
      badge: "3 Tools",
      summary: "Model a monthly loan & interest breakdown, savings growth, and group bill splits.",
      detail: "Interactive sliders with instant schedules and contribution breakdowns.",
      stat: `Loan & Mortgage · Savings & Growth · Tip & Bill Split (${currency})`,
      icon: Wallet,
    },
    {
      key: "scratchpad",
      index: "03",
      title: "Smart Scratchpad",
      badge: "Live Math",
      summary: "Write calculations in plain English with named variables, markups, and live currency conversion.",
      detail: "Every line evaluates in real time—click any result to copy it to your clipboard.",
      stat: "Plain-English expressions · instant copy",
      icon: Sparkles,
    },
    {
      key: "quote",
      index: "04",
      title: "Quote Builder",
      badge: "PDF & Link",
      summary: "Turn priced services into a structured client proposal, print-ready PDF, or shareable link.",
      detail: isFreelancer
        ? "Pulls fixed project and retainer figures directly from Freelancer Pricing."
        : "Imports active service packages directly from Business Pricing.",
      stat: "Print-to-PDF · Private share link (no account needed)",
      icon: FileText,
    },
  ];

  return (
    <div className="space-y-12 py-2 sm:py-4">
      {/* Editorial Hero & Live Ledger */}
      <section
        aria-labelledby="overview-hero-heading"
        className="grid grid-cols-1 items-end gap-8 border-b border-[var(--border-subtle)] pb-11 lg:grid-cols-12"
      >
        <div className="space-y-5 lg:col-span-7 xl:col-span-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--ink-secondary)]">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]"
            />
            <span>{isFreelancer ? "Freelancer Mode" : "Business Mode"}</span>
            <span aria-hidden="true" className="text-[var(--border-strong)]">
              /
            </span>
            <span className="font-mono-nums text-[var(--ink-muted)]">{currency}</span>
          </div>

          <h1
            id="overview-hero-heading"
            className="font-display text-[clamp(1.95rem,3.4vw,3.1rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-[var(--ink-primary)]"
          >
            Price with real costs, test scenarios, and ship clear client quotes.
          </h1>

          <p className="max-w-[60ch] text-[clamp(0.95rem,1.05vw,1.05rem)] leading-[1.6] text-[var(--ink-secondary)]">
            One financial workbench for service businesses and solo practitioners.
            Model margins from per-item costs and overhead, run everyday finance math,
            sketch numbers in plain English, and export client-ready proposals.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onOpenSection("service")}
              className="group inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-all duration-150 hover:bg-[var(--accent-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              <span>
                {isFreelancer ? "Open Freelancer Pricing" : "Open Business Pricing"}
              </span>
              <ArrowRight
                aria-hidden="true"
                className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transform-none"
              />
            </button>
            <button
              type="button"
              onClick={() => onOpenSection("scratchpad")}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-medium text-[var(--ink-primary)] transition-colors duration-150 hover:border-[var(--accent)]/60 hover:bg-[var(--bg-subtle)]/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              Open Smart Scratchpad
            </button>
          </div>
        </div>

        {/* Live Snapshot Ledger */}
        <div className="relative overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-xs lg:col-span-5 xl:col-span-4">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-[2px] bg-[var(--accent)]/70"
          />
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
            <span>Live Ledger</span>
            <span className="font-mono-nums rounded-md bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[11px] text-[var(--ink-secondary)]">
              {currency}
            </span>
          </div>
          <div className="font-display mt-2 text-lg font-semibold tracking-tight text-[var(--ink-primary)]">
            {isFreelancer
              ? "Solo Rate & Projects"
              : serviceState.profile.businessName || "Blank Workspace"}
          </div>

          {isFreelancer ? (
            <dl className="mt-4 divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)] text-sm">
              <div className="flex items-baseline justify-between py-2.5">
                <dt className="text-[var(--ink-secondary)]">Minimum hourly rate</dt>
                <dd className="font-mono-nums text-[15px] font-semibold text-[var(--positive)]">
                  {formatMoney(freelancer.hourlyRate, currency)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between py-2.5">
                <dt className="text-[var(--ink-secondary)]">Day rate (8 hrs)</dt>
                <dd className="font-mono-nums font-semibold text-[var(--ink-primary)]">
                  {formatMoney(freelancer.dayRate, currency)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between py-2.5">
                <dt className="text-[var(--ink-secondary)]">Monthly billing target</dt>
                <dd className="font-mono-nums font-semibold text-[var(--ink-primary)]">
                  {formatMoney(freelancer.requiredMonthlyRevenue, currency)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between py-2.5">
                <dt className="text-[var(--ink-secondary)]">Monthly tax set-aside</dt>
                <dd className="font-mono-nums font-semibold text-[var(--ink-primary)]">
                  {formatMoney(freelancer.monthlyTaxSetAside, currency)}
                </dd>
              </div>
            </dl>
          ) : (
            <dl className="mt-4 divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)] text-sm">
              <div className="flex items-baseline justify-between py-2.5">
                <dt className="text-[var(--ink-secondary)]">Projected revenue</dt>
                <dd className="font-mono-nums font-semibold text-[var(--ink-primary)]">
                  {formatMoney(summary.totalMonthlyRevenue, currency)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between py-2.5">
                <dt className="text-[var(--ink-secondary)]">Projected net profit</dt>
                <dd className="font-mono-nums text-[15px] font-semibold text-[var(--positive)]">
                  {formatMoney(summary.netMonthlyProfit, currency)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between py-2.5">
                <dt className="text-[var(--ink-secondary)]">Overall margin</dt>
                <dd className="font-mono-nums font-semibold text-[var(--ink-primary)]">
                  {summary.overallMarginPercent.toFixed(1)}%
                </dd>
              </div>
              {summary.paybackMonths !== null && summary.paybackMonths > 0 && (
                <div className="flex items-baseline justify-between py-2.5">
                  <dt className="text-[var(--ink-secondary)]">Capital payback</dt>
                  <dd className="font-mono-nums font-semibold text-[var(--ink-primary)]">
                    {summary.paybackMonths.toFixed(1)} mo
                  </dd>
                </div>
              )}
            </dl>
          )}
        </div>
      </section>

      {/* Four Tools Directory */}
      <section aria-labelledby="overview-modules-heading" className="space-y-5">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--ink-muted)]">
              Workspace Directory
            </p>
            <h2
              id="overview-modules-heading"
              className="font-display mt-1 text-2xl font-semibold tracking-tight text-[var(--ink-primary)]"
            >
              Choose a module to begin
            </h2>
          </div>
          <span className="font-mono-nums text-xs text-[var(--ink-muted)]">
            Synced currency · {currency}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {modules.map(({ key, index, title, badge, summary: desc, detail, stat, icon: Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => onOpenSection(key)}
              className="group relative flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-left shadow-xs transition-[transform,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-[var(--accent)]/60 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-7"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--accent)]/15 bg-[var(--accent-soft)] text-[var(--accent-ink)] transition-colors duration-150 group-hover:border-[var(--accent)]/35">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono-nums text-[11px] font-medium text-[var(--ink-muted)]">
                          {index}
                        </span>
                        <span className="rounded-md bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--ink-secondary)]">
                          {badge}
                        </span>
                      </div>
                      <h3 className="font-display mt-0.5 text-xl font-semibold tracking-tight text-[var(--ink-primary)]">
                        {title}
                      </h3>
                    </div>
                  </div>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--ink-muted)] transition-colors duration-150 group-hover:bg-[var(--accent-soft)] group-hover:text-[var(--accent)]">
                    <ArrowRight
                      aria-hidden="true"
                      className="h-4 w-4 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 motion-reduce:transform-none"
                    />
                  </span>
                </div>

                <p className="mt-4 text-[15px] font-medium leading-snug text-[var(--ink-primary)]">
                  {desc}
                </p>
                <p className="mt-2 text-[13.5px] leading-relaxed text-[var(--ink-muted)]">
                  {detail}
                </p>
              </div>

              <div className="font-mono-nums mt-6 flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3.5 text-xs text-[var(--ink-secondary)]">
                <span className="truncate">{stat}</span>
                <span className="shrink-0 font-sans text-[11px] font-semibold text-[var(--accent-ink)] opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
                  Open
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
