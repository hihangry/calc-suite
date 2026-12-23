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
    title: string;
    summary: string;
    detail: string;
    stat: string;
    icon: typeof Briefcase;
  }[] = [
    isFreelancer
      ? {
          key: "service",
          title: "Freelancer Pricing",
          summary:
            "Calculate your minimum hourly rate, day rate, project quotes, and monthly retainers.",
          detail:
            "Factors in take-home pay, taxes, expenses, vacation, and billable utilization.",
          stat: `${formatMoney(freelancer.hourlyRate, currency)}/hr min · ${formatMoney(freelancer.projectRecommendedQuote, currency)} project quote`,
          icon: Briefcase,
        }
      : {
          key: "service",
          title: "Business Pricing",
          summary:
            "Turn raw ingredients, labor, startup equipment, and monthly bills into profitable package prices.",
          detail:
            "Includes industry starter templates, break-even math, and What-If profit simulations.",
          stat: `${serviceState.services.length} active packages · ${formatMoney(summary.netMonthlyProfit, currency)}/mo est. profit`,
          icon: Briefcase,
        },
    {
      key: "finance",
      title: "Finance Calculators",
      summary: "Model loans, compound growth, and group bill splits.",
      detail: "Interactive sliders with instant amortization schedules and contribution breakdowns.",
      stat: "3 calculators · live currency switching",
      icon: Wallet,
    },
    {
      key: "scratchpad",
      title: "Smart Scratchpad",
      summary: "Write math in plain English with variables, markups, and currency conversions.",
      detail: "Every line evaluates live in the right margin—click any answer to copy it.",
      stat: "Natural-language math engine",
      icon: Sparkles,
    },
    {
      key: "quote",
      title: "Quote Builder",
      summary: "Convert your priced services into a clean client proposal or print-ready PDF.",
      detail: isFreelancer
        ? "Import fixed project and retainer pricing straight from Freelancer Pricing."
        : "Import packages straight from Business Pricing and generate shareable quote links.",
      stat: "Print-to-PDF & shareable URL links",
      icon: FileText,
    },
  ];

  return (
    <div className="space-y-10 py-2 sm:py-4">
      {/* Opening Introduction */}
      <section className="grid grid-cols-1 items-end gap-8 border-b border-[var(--border-subtle)] pb-10 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[var(--ink-primary)] sm:text-5xl sm:leading-[1.08]">
            Pricing, personal finance, and client quotes—in one calm workspace.
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-[var(--ink-secondary)]">
            CalcSuite is a financial workbench built for freelancers and small service
            businesses. Price packages from real unit costs, run everyday loan or rate
            calculations, sketch quick numbers in plain English, and turn your figures
            into a client-ready proposal.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onOpenSection("service")}
              className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[var(--accent-hover)]"
            >
              {isFreelancer ? "Open Freelancer Pricing" : "Open Business Pricing"}
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onOpenSection("scratchpad")}
              className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-medium text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-subtle)]"
            >
              Try the Scratchpad
            </button>
          </div>
        </div>

        {/* Live Snapshot Ledger */}
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-xs lg:col-span-4">
          <div className="flex items-center justify-between text-xs font-medium text-[var(--ink-muted)]">
            <span>{isFreelancer ? "Freelancer workspace" : "Business workspace"}</span>
            <span className="font-mono-nums">{currency}</span>
          </div>
          <div className="font-display mt-1.5 text-xl font-semibold text-[var(--ink-primary)]">
            {isFreelancer
              ? "Solo Rate & Projects"
              : serviceState.profile.businessName || "Blank Workspace"}
          </div>
          {isFreelancer ? (
            <dl className="mt-4 divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)] text-sm">
              <div className="flex items-baseline justify-between py-2.5">
                <dt className="text-[var(--ink-secondary)]">Minimum hourly rate</dt>
                <dd className="font-mono-nums font-semibold text-[var(--positive)]">
                  {formatMoney(freelancer.hourlyRate, currency)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between py-2">
                <dt className="text-[var(--ink-secondary)]">Day rate (8 hrs)</dt>
                <dd className="font-mono-nums font-semibold text-[var(--ink-primary)]">
                  {formatMoney(freelancer.dayRate, currency)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between py-2">
                <dt className="text-[var(--ink-secondary)]">Monthly billing target</dt>
                <dd className="font-mono-nums font-semibold text-[var(--ink-primary)]">
                  {formatMoney(freelancer.requiredMonthlyRevenue, currency)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between py-2">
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
              <div className="flex items-baseline justify-between py-2">
                <dt className="text-[var(--ink-secondary)]">Projected net profit</dt>
                <dd className="font-mono-nums font-semibold text-[var(--positive)]">
                  {formatMoney(summary.netMonthlyProfit, currency)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between py-2">
                <dt className="text-[var(--ink-secondary)]">Overall margin</dt>
                <dd className="font-mono-nums font-semibold text-[var(--ink-primary)]">
                  {summary.overallMarginPercent.toFixed(1)}%
                </dd>
              </div>
              {summary.paybackMonths !== null && summary.paybackMonths > 0 && (
                <div className="flex items-baseline justify-between py-2">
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
      <section className="space-y-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-display text-xl font-semibold tracking-tight text-[var(--ink-primary)]">
            Choose a tool to begin
          </h2>
          <span className="text-xs text-[var(--ink-muted)]">
            All modules share your selected currency
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {modules.map(({ key, title, summary: desc, detail, stat, icon: Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => onOpenSection(key)}
              className="group flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-7 text-left shadow-xs transition-all hover:border-[var(--accent)] hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-ink)]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-display text-xl font-semibold text-[var(--ink-primary)]">
                      {title}
                    </h3>
                  </div>
                  <ArrowRight className="h-5 w-5 text-[var(--ink-muted)] transition-transform group-hover:translate-x-1 group-hover:text-[var(--accent)]" />
                </div>

                <p className="mt-4 text-[15px] font-medium text-[var(--ink-primary)]">
                  {desc}
                </p>
                <p className="mt-2 text-[13px] leading-relaxed text-[var(--ink-muted)]">
                  {detail}
                </p>
              </div>

              <div className="font-mono-nums mt-6 border-t border-[var(--border-subtle)] pt-3.5 text-xs text-[var(--ink-secondary)]">
                {stat}
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
