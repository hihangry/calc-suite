import { ArrowRight, Briefcase, Clock, Eraser, RotateCcw, Undo2, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  DEFAULT_FREELANCER_STATE,
  EMPTY_FREELANCER_STATE,
} from "../../data/sampleServiceData";
import {
  convertFreelancerState,
  CURRENCIES,
  DEFAULT_USD_RATES,
  formatMoney,
  type ExchangeRates,
} from "../../lib/currency";
import { calculateFreelancerWorkbench } from "../../lib/financeMath";
import type { CurrencyCode, FreelancerState } from "../../types/calculator";
import { Card, FieldLabel, HeroLedger, Input, RangeSlider } from "../ui/Primitives";

export type FreelancerTab = "rate" | "projects";

const TABS: {
  key: FreelancerTab;
  label: string;
  subtitle: string;
  icon: typeof Clock;
}[] = [
  {
    key: "rate",
    label: "Hourly & Day Rates",
    subtitle:
      "Calculate your minimum hourly and day rate from take-home pay, taxes, and paid client hours.",
    icon: Clock,
  },
  {
    key: "projects",
    label: "Projects & Retainers",
    subtitle:
      "Price flat-rate projects with a revision cushion and recurring monthly client retainers.",
    icon: Briefcase,
  },
];

interface FreelancerWorkspaceProps {
  currency: CurrencyCode;
  rates?: ExchangeRates;
  state: FreelancerState;
  onStateChange: (next: FreelancerState) => void;
  activeTab: FreelancerTab;
  onTabChange: (tab: FreelancerTab) => void;
  onOpenQuote?: () => void;
}

export function FreelancerWorkspace({
  currency,
  rates = DEFAULT_USD_RATES,
  state,
  onStateChange,
  activeTab,
  onTabChange,
  onOpenQuote,
}: FreelancerWorkspaceProps) {
  const symbol = CURRENCIES[currency].symbol;
  const activeMeta = TABS.find((t) => t.key === activeTab) ?? TABS[0];

  const res = useMemo(() => calculateFreelancerWorkbench(state), [state]);
  const [undoSnapshot, setUndoSnapshot] = useState<FreelancerState | null>(null);
  const undoTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (undoTimerRef.current !== null) {
        window.clearTimeout(undoTimerRef.current);
      }
    };
  }, []);

  const clearUndoToast = () => {
    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }
    setUndoSnapshot(null);
  };

  const patch = (partial: Partial<FreelancerState>) => {
    onStateChange({ ...state, ...partial });
  };

  const handleStartBlank = () => {
    const snapshot = { ...state };
    onStateChange({ ...EMPTY_FREELANCER_STATE });
    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
    }
    setUndoSnapshot(snapshot);
    undoTimerRef.current = window.setTimeout(() => {
      setUndoSnapshot(null);
      undoTimerRef.current = null;
    }, 5000);
  };

  const handleUndoBlank = () => {
    if (!undoSnapshot) return;
    onStateChange(undoSnapshot);
    clearUndoToast();
  };

  const handleResetDefaults = () => {
    clearUndoToast();
    onStateChange(
      convertFreelancerState(DEFAULT_FREELANCER_STATE, "PHP", currency, rates)
    );
  };

  return (
    <div className="space-y-6">
      {/* Document Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[var(--ink-primary)] sm:text-2xl">
            {activeMeta.label}
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">{activeMeta.subtitle}</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleStartBlank}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-subtle)]"
          >
            <Eraser className="h-3.5 w-3.5 text-[var(--ink-muted)]" />
            Start blank
          </button>
          <button
            type="button"
            onClick={handleResetDefaults}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-subtle)]"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[var(--ink-muted)]" />
            Reset defaults
          </button>
        </div>
      </div>

      {/* Mobile-only sub-tab pills (desktop uses left sidebar rail) */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 lg:hidden">
        {TABS.map(({ key, label, icon: Icon }) => {
          const active = activeTab === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onTabChange(key)}
              className={`flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                active
                  ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          );
        })}
      </div>

      {activeTab === "rate" && (
        <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[1fr_360px]">
          <Card className="space-y-5 p-6">
            <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2">
              <div className="min-w-0">
                <FieldLabel required>Monthly take-home pay</FieldLabel>
                <Input
                  type="number"
                  min={0}
                  required
                  invalid={state.targetMonthlyTakeHome <= 0}
                  prefix={symbol}
                  placeholder="0"
                  value={state.targetMonthlyTakeHome}
                  onChange={(e) =>
                    patch({
                      targetMonthlyTakeHome: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                />
              </div>
              <div className="min-w-0">
                <FieldLabel hint="apps & gear">
                  Monthly expenses
                </FieldLabel>
                <Input
                  type="number"
                  min={0}
                  prefix={symbol}
                  placeholder="0"
                  value={state.monthlyBusinessExpenses}
                  onChange={(e) =>
                    patch({
                      monthlyBusinessExpenses: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                />
              </div>
            </div>

            <div className="space-y-3">
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3">
                <RangeSlider
                  label="Estimated tax %"
                  valueDisplay={`${state.taxRatePercent}%`}
                  min={0}
                  max={50}
                  step={1}
                  value={Math.min(50, Math.max(0, state.taxRatePercent))}
                  onChange={(val) => patch({ taxRatePercent: val })}
                />
              </div>
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3">
                <RangeSlider
                  label="Work hours / week"
                  valueDisplay={`${state.workHoursPerWeek} hrs`}
                  min={5}
                  max={60}
                  step={1}
                  value={Math.min(60, Math.max(5, state.workHoursPerWeek))}
                  onChange={(val) => patch({ workHoursPerWeek: val })}
                />
              </div>
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3">
                <RangeSlider
                  label="Paid client hours %"
                  hint="vs. admin & sales"
                  valueDisplay={`${state.billableUtilizationPercent}%`}
                  min={20}
                  max={100}
                  step={5}
                  value={Math.min(100, Math.max(20, state.billableUtilizationPercent))}
                  onChange={(val) => patch({ billableUtilizationPercent: val })}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 border-t border-[var(--border-subtle)] pt-5 sm:grid-cols-2">
              <div>
                <FieldLabel>Vacation weeks / yr</FieldLabel>
                <Input
                  type="number"
                  min={0}
                  max={48}
                  suffix="wks"
                  placeholder="0"
                  value={state.vacationWeeksPerYear}
                  onChange={(e) =>
                    patch({
                      vacationWeeksPerYear: Math.min(
                        48,
                        Math.max(0, Number(e.target.value) || 0)
                      ),
                    })
                  }
                />
              </div>
              <div>
                <FieldLabel>Holidays / yr</FieldLabel>
                <Input
                  type="number"
                  min={0}
                  max={60}
                  suffix="days"
                  placeholder="0"
                  value={state.holidaysPerYear}
                  onChange={(e) =>
                    patch({
                      holidaysPerYear: Math.min(
                        60,
                        Math.max(0, Number(e.target.value) || 0)
                      ),
                    })
                  }
                />
              </div>
            </div>
          </Card>

          <aside className="xl:sticky xl:top-8">
            <HeroLedger
              label="Minimum hourly rate"
              value={formatMoney(res.hourlyRate, currency)}
              subtext={`${Math.round(res.billableHoursPerYear).toLocaleString()} paid client hrs/yr (${res.billableHoursPerWeek.toFixed(1)} hrs/wk)`}
              tone="positive"
              rows={[
                {
                  label: "Day rate (8 hrs)",
                  value: formatMoney(res.dayRate, currency),
                  bold: true,
                },
                {
                  label: "Monthly income needed",
                  value: formatMoney(res.requiredMonthlyRevenue, currency),
                },
                {
                  label: "Save for taxes / month",
                  value: formatMoney(res.monthlyTaxSetAside, currency),
                },
                {
                  label: "Working weeks / yr",
                  value: `${res.workingWeeksPerYear.toFixed(1)} wks`,
                },
              ]}
            />
          </aside>
        </div>
      )}

      {activeTab === "projects" && (
        <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[1fr_360px]">
          <div className="space-y-6">
            <Card className="space-y-5 p-6">
              <div>
                <h2 className="text-base font-semibold text-[var(--ink-primary)]">
                  Fixed Project Quote
                </h2>
                <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                  Estimate a flat project fee based on your minimum hourly rate plus a cushion for revisions.
                </p>
              </div>

              <div className="max-w-xs">
                <FieldLabel required>Project hours</FieldLabel>
                <Input
                  type="number"
                  min={0}
                  required
                  invalid={state.projectHours <= 0}
                  suffix="hrs"
                  placeholder="0"
                  value={state.projectHours}
                  onChange={(e) =>
                    patch({ projectHours: Math.max(0, Number(e.target.value) || 0) })
                  }
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3">
                  <RangeSlider
                    label="Revision cushion %"
                    valueDisplay={`${state.revisionCushionPercent}%`}
                    min={0}
                    max={50}
                    step={5}
                    value={Math.min(50, Math.max(0, state.revisionCushionPercent))}
                    onChange={(val) => patch({ revisionCushionPercent: val })}
                  />
                </div>
                <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3">
                  <RangeSlider
                    label="Deposit %"
                    valueDisplay={`${state.depositPercent}%`}
                    min={0}
                    max={100}
                    step={5}
                    value={Math.min(100, Math.max(0, state.depositPercent))}
                    onChange={(val) => patch({ depositPercent: val })}
                  />
                </div>
              </div>
            </Card>

            <Card className="space-y-5 p-6">
              <div>
                <h2 className="text-base font-semibold text-[var(--ink-primary)]">
                  Monthly Retainer
                </h2>
                <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                  Reserve recurring monthly hours at an optional discount, with a higher rate for overages.
                </p>
              </div>

              <div className="max-w-xs">
                <FieldLabel>Reserved hours / month</FieldLabel>
                <Input
                  type="number"
                  min={0}
                  suffix="hrs/mo"
                  placeholder="0"
                  value={state.retainerHoursPerMonth}
                  onChange={(e) =>
                    patch({
                      retainerHoursPerMonth: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3">
                  <RangeSlider
                    label="Retainer discount %"
                    valueDisplay={`${state.retainerDiscountPercent}%`}
                    min={0}
                    max={40}
                    step={5}
                    value={Math.min(40, Math.max(0, state.retainerDiscountPercent))}
                    onChange={(val) => patch({ retainerDiscountPercent: val })}
                  />
                </div>
                <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3">
                  <RangeSlider
                    label="Overage rate multiplier"
                    valueDisplay={`${state.overageMultiplier.toFixed(2)}x`}
                    min={1.0}
                    max={1.5}
                    step={0.05}
                    value={Math.min(1.5, Math.max(1.0, state.overageMultiplier))}
                    onChange={(val) => patch({ overageMultiplier: val })}
                  />
                </div>
              </div>
            </Card>
          </div>

          <aside className="xl:sticky xl:top-8">
            <HeroLedger
              label="Project price"
              value={formatMoney(res.projectRecommendedQuote, currency)}
              subtext={`Deposit (${state.depositPercent}%): ${formatMoney(res.projectDeposit, currency)}`}
              tone="positive"
              rows={[
                {
                  label: "Base project fee",
                  value: formatMoney(res.projectBaseQuote, currency),
                },
                {
                  label: `Monthly retainer (${state.retainerHoursPerMonth} hrs/mo)`,
                  value: formatMoney(res.retainerMonthlyPrice, currency),
                  bold: true,
                },
                {
                  label: "Retainer overage rate (/hr)",
                  value: `${formatMoney(res.retainerOverageRate, currency)}/hr`,
                },
              ]}
              footer={
                onOpenQuote ? (
                  <button
                    type="button"
                    onClick={onOpenQuote}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
                  >
                    Import into Quote Builder
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                ) : undefined
              }
            />
          </aside>
        </div>
      )}

      {undoSnapshot && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-5 bottom-5 z-50 flex items-center gap-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-3 text-xs text-[var(--ink-primary)] shadow-lg"
        >
          <span className="font-medium">Cleared freelancer rates &amp; projects.</span>
          <button
            type="button"
            onClick={handleUndoBlank}
            className="inline-flex items-center gap-1 rounded-md bg-[var(--accent)] px-2.5 py-1 font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
          >
            <Undo2 className="h-3.5 w-3.5" />
            Undo
          </button>
          <button
            type="button"
            onClick={clearUndoToast}
            aria-label="Dismiss"
            className="rounded p-1 text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
