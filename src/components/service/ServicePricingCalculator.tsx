import { Download, Eraser, LayoutGrid, MoreHorizontal, RotateCcw, Upload } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { INDUSTRY_TEMPLATES } from "../../data/industryTemplates";
import { EMPTY_SERVICE_STATE, SAMPLE_SERVICE_STATE } from "../../data/sampleServiceData";
import { useLocalStorage } from "../../hooks/useLocalStorage";
import {
  convertServicePricingState,
  DEFAULT_USD_RATES,
  type ExchangeRates,
} from "../../lib/currency";
import { calculateServiceSummary } from "../../lib/serviceMath";
import type {
  CurrencyCode,
  ServicePricingState,
  ServiceViewMode,
} from "../../types/calculator";
import { Card } from "../ui/Primitives";
import {
  StartupEquipmentStep,
  TeamPayrollStep,
} from "./BusinessStartupTeamSteps";
import {
  BusinessPayStep,
  CostLibraryStep,
  MonthlyBillsStep,
  PricesMonthStep,
} from "./OtherSteps";
import { ServicesStep } from "./ServicesStep";
import { WhatIfSimulator } from "./WhatIfSimulator";

export type ServiceStepKey =
  | "business"
  | "startup"
  | "team"
  | "costs"
  | "services"
  | "bills"
  | "summary"
  | "simulator";

const STEPS: { key: ServiceStepKey; num: number; label: string }[] = [
  { key: "business", num: 1, label: "Business Profile" },
  { key: "startup", num: 2, label: "Startup & Equipment" },
  { key: "team", num: 3, label: "Team & Payroll" },
  { key: "costs", num: 4, label: "Unit Costs" },
  { key: "services", num: 5, label: "Services & Pricing" },
  { key: "bills", num: 6, label: "Monthly Bills" },
  { key: "summary", num: 7, label: "Monthly Summary" },
  { key: "simulator", num: 8, label: "What-If & Goals" },
];

export function ServicePricingCalculator({
  currency,
  rates = DEFAULT_USD_RATES,
  state,
  onStateChange,
  activeStep,
  onStepChange,
  onOpenQuote,
}: {
  currency: CurrencyCode;
  rates?: ExchangeRates;
  state: ServicePricingState;
  onStateChange: (next: ServicePricingState) => void;
  activeStep: ServiceStepKey;
  onStepChange: (step: ServiceStepKey) => void;
  onOpenQuote?: () => void;
}) {
  const [viewMode, setViewMode] = useLocalStorage<ServiceViewMode>(
    "calcsuite:service-mode:v1",
    "advanced"
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const summary = useMemo(
    () => calculateServiceSummary(state, viewMode === "advanced"),
    [state, viewMode]
  );

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(state.profile.businessName || "service-pricing")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMenuOpen(false);
  };

  const importJson = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as ServicePricingState;
        if (
          parsed.profile &&
          Array.isArray(parsed.services) &&
          Array.isArray(parsed.costLibrary)
        ) {
          onStateChange(parsed);
        }
      } catch {
        // Ignore malformed JSON
      }
    };
    reader.readAsText(file);
    setMenuOpen(false);
  };

  const startBlank = () => {
    setMenuOpen(false);
    if (
      !window.confirm(
        "Clear all business details, costs, services, and bills to start from blank?"
      )
    ) {
      return;
    }
    onStateChange(EMPTY_SERVICE_STATE);
  };

  const resetSample = () => {
    setMenuOpen(false);
    if (
      !window.confirm(
        "Replace your current numbers with sample data? This cannot be undone."
      )
    ) {
      return;
    }
    onStateChange(
      convertServicePricingState(SAMPLE_SERVICE_STATE, "PHP", currency, rates)
    );
  };

  const activeStepMeta = STEPS.find((s) => s.key === activeStep) ?? STEPS[2];

  return (
    <div className="space-y-6">
      {/* Document Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[var(--ink-primary)] sm:text-2xl">
            {activeStepMeta.label}
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">
            {state.profile.businessName || "Your Business"} · Service Pricing Calculator
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowTemplates((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
              showTemplates
                ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                : "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            Templates
          </button>

          {/* Simple / Advanced segmented toggle */}
          <div className="flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-0.5">
            {(["simple", "advanced"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setViewMode(mode)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium capitalize transition-colors ${
                  viewMode === mode
                    ? "bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          {/* Overflow Menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="More actions"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 z-20 mt-1.5 w-48 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5 shadow-lg">
                <button
                  type="button"
                  onClick={exportJson}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
                >
                  <Download className="h-3.5 w-3.5 text-[var(--ink-muted)]" />
                  Export JSON backup
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
                >
                  <Upload className="h-3.5 w-3.5 text-[var(--ink-muted)]" />
                  Import JSON backup
                </button>
                <div className="my-1 border-t border-[var(--border-subtle)]" />
                <button
                  type="button"
                  onClick={startBlank}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
                >
                  <Eraser className="h-3.5 w-3.5 text-[var(--ink-muted)]" />
                  Start blank (clear all)
                </button>
                <button
                  type="button"
                  onClick={resetSample}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-[var(--negative)] hover:bg-[var(--bg-subtle)]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset sample data
                </button>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) importJson(file);
                e.target.value = "";
              }}
            />
          </div>
        </div>
      </div>

      {/* Mobile-only step strip (desktop uses left sidebar rail) */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 lg:hidden">
        {STEPS.map((step) => {
          const isActive = activeStep === step.key;
          return (
            <button
              key={step.key}
              type="button"
              onClick={() => onStepChange(step.key)}
              className={`shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                isActive
                  ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]"
              }`}
            >
              {step.num}. {step.label}
            </button>
          );
        })}
      </div>

      {/* Industry Templates Drawer */}
      {showTemplates && (
        <Card className="p-5">
          <div className="mb-3 flex items-baseline justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
                Industry Starter Templates
              </h2>
              <p className="text-xs text-[var(--ink-muted)]">
                Load a complete cost library, services, and monthly bills in one click.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowTemplates(false)}
              className="text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
            >
              Close
            </button>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {INDUSTRY_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => {
                  onStateChange(
                    convertServicePricingState(tpl.state, "PHP", currency, rates)
                  );
                  setShowTemplates(false);
                }}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 text-left transition-colors hover:border-[var(--accent)] hover:bg-[var(--bg-surface)]"
              >
                <span className="inline-block rounded-md bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--accent-ink)]">
                  {tpl.badge}
                </span>
                <div className="mt-2 text-sm font-semibold text-[var(--ink-primary)]">
                  {tpl.name}
                </div>
                <div className="mt-0.5 text-xs text-[var(--ink-muted)]">{tpl.tagline}</div>
              </button>
            ))}
          </div>
        </Card>
      )}

      {/* Active Step Workspace */}
      {activeStep === "business" && (
        <BusinessPayStep
          profile={state.profile}
          summary={summary}
          currency={currency}
          viewMode={viewMode}
          onChange={(profile) => onStateChange({ ...state, profile })}
        />
      )}

      {activeStep === "startup" && (
        <StartupEquipmentStep
          startingCapital={state.startingCapital ?? 0}
          startupCosts={state.startupCosts ?? []}
          equipment={state.equipment ?? []}
          summary={summary}
          currency={currency}
          onChangeStartingCapital={(startingCapital) =>
            onStateChange({ ...state, startingCapital })
          }
          onChangeStartupCosts={(startupCosts) =>
            onStateChange({ ...state, startupCosts })
          }
          onChangeEquipment={(equipment) =>
            onStateChange({ ...state, equipment })
          }
        />
      )}

      {activeStep === "team" && (
        <TeamPayrollStep
          employees={state.employees ?? []}
          summary={summary}
          currency={currency}
          onChange={(employees) => onStateChange({ ...state, employees })}
        />
      )}

      {activeStep === "costs" && (
        <CostLibraryStep
          items={state.costLibrary}
          currency={currency}
          onChange={(costLibrary) => onStateChange({ ...state, costLibrary })}
        />
      )}

      {activeStep === "services" && (
        <ServicesStep
          services={state.services}
          costLibrary={state.costLibrary}
          summary={summary}
          currency={currency}
          viewMode={viewMode}
          onChange={(services) => onStateChange({ ...state, services })}
          onGoToSummary={() => onStepChange("summary")}
          onOpenQuote={onOpenQuote}
        />
      )}

      {activeStep === "bills" && (
        <MonthlyBillsStep
          bills={state.monthlyBills}
          summary={summary}
          currency={currency}
          onChange={(monthlyBills) => onStateChange({ ...state, monthlyBills })}
        />
      )}

      {activeStep === "summary" && (
        <PricesMonthStep
          businessName={state.profile.businessName}
          services={state.services}
          summary={summary}
          currency={currency}
          onOpenQuote={onOpenQuote}
        />
      )}

      {activeStep === "simulator" && (
        <WhatIfSimulator summary={summary} currency={currency} />
      )}
    </div>
  );
}
