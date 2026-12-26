import { Download, Eraser, LayoutGrid, MoreHorizontal, RotateCcw, Undo2, Upload, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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

const VIEW_MODE_OPTIONS: { value: ServiceViewMode; label: string }[] = [
  { value: "simple", label: "Basic view" },
  { value: "advanced", label: "Detailed view" },
];

type ConfirmAction = "blank" | "sample" | null;

let hasInitializedDefaultStep = false;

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
  const [confirmAction, setConfirmAction] = useState<ConfirmAction>(null);
  const [undoToast, setUndoToast] = useState<{
    message: string;
    previousState: ServicePricingState;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const undoTimerRef = useRef<number | null>(null);

  // Land on Step 1 (Business Profile) by default on first entry
  useEffect(() => {
    if (!hasInitializedDefaultStep) {
      hasInitializedDefaultStep = true;
      if (activeStep !== "business") {
        onStepChange("business");
      }
    }
  }, [activeStep, onStepChange]);

  // Close More actions dropdown on outside click or Escape
  useEffect(() => {
    if (!menuOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  // Close confirmation modal on Escape
  useEffect(() => {
    if (!confirmAction) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setConfirmAction(null);
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [confirmAction]);

  // Clean up undo timer on unmount
  useEffect(() => {
    return () => {
      if (undoTimerRef.current !== null) {
        window.clearTimeout(undoTimerRef.current);
      }
    };
  }, []);

  const pushUndoToast = useCallback(
    (message: string, snapshot: ServicePricingState) => {
      if (undoTimerRef.current !== null) {
        window.clearTimeout(undoTimerRef.current);
      }
      setUndoToast({ message, previousState: snapshot });
      undoTimerRef.current = window.setTimeout(() => {
        setUndoToast(null);
        undoTimerRef.current = null;
      }, 5000);
    },
    []
  );

  const handleUndo = () => {
    if (!undoToast) return;
    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }
    onStateChange(undoToast.previousState);
    setUndoToast(null);
  };

  const dismissUndoToast = () => {
    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }
    setUndoToast(null);
  };

  // Always include line multipliers in calculations so Basic vs Detailed view never alters prices
  const summary = useMemo(() => calculateServiceSummary(state, true), [state]);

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
    setConfirmAction("blank");
  };

  const resetSample = () => {
    setMenuOpen(false);
    setConfirmAction("sample");
  };

  const executeConfirmedAction = () => {
    if (confirmAction === "blank") {
      pushUndoToast("Cleared all business numbers", state);
      onStateChange(EMPTY_SERVICE_STATE);
    } else if (confirmAction === "sample") {
      pushUndoToast("Reset to sample data", state);
      onStateChange(
        convertServicePricingState(SAMPLE_SERVICE_STATE, "PHP", currency, rates)
      );
    }
    setConfirmAction(null);
  };

  const activeStepMeta = STEPS.find((s) => s.key === activeStep) ?? STEPS[0];

  return (
    <div className="min-w-0 space-y-6">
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
            onClick={() => {
              setMenuOpen(false);
              setShowTemplates((v) => !v);
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
              showTemplates
                ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                : "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            Templates
          </button>

          {/* Basic view / Detailed view segmented toggle */}
          <div className="flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-0.5">
            {VIEW_MODE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setViewMode(opt.value)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  viewMode === opt.value
                    ? "bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Overflow Menu */}
          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="More actions"
              aria-expanded={menuOpen}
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
                  onClick={() => {
                    setMenuOpen(false);
                    fileInputRef.current?.click();
                  }}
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
        <Card className="relative z-30 p-5">
          <div className="mb-3 flex items-baseline justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
                Industry Starter Templates
              </h2>
              <p className="text-xs text-[var(--ink-muted)]">
                Load complete Unit Costs, services, and monthly bills in one click.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowTemplates(false)}
              className="rounded-md px-2 py-1 text-xs font-medium text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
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
                  pushUndoToast(`Loaded "${tpl.name}" template`, state);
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
          onRecordUndo={(msg) => pushUndoToast(msg, state)}
        />
      )}

      {activeStep === "team" && (
        <TeamPayrollStep
          employees={state.employees ?? []}
          summary={summary}
          currency={currency}
          onChange={(employees) => onStateChange({ ...state, employees })}
          onRecordUndo={(msg) => pushUndoToast(msg, state)}
        />
      )}

      {activeStep === "costs" && (
        <CostLibraryStep
          items={state.costLibrary}
          currency={currency}
          onChange={(costLibrary) => onStateChange({ ...state, costLibrary })}
          onRecordUndo={(msg) => pushUndoToast(msg, state)}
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
          onRecordUndo={(msg) => pushUndoToast(msg, state)}
        />
      )}

      {activeStep === "bills" && (
        <MonthlyBillsStep
          bills={state.monthlyBills}
          summary={summary}
          currency={currency}
          onChange={(monthlyBills) => onStateChange({ ...state, monthlyBills })}
          onRecordUndo={(msg) => pushUndoToast(msg, state)}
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

      {/* Confirmation Modal for Start blank / Reset sample data */}
      {confirmAction && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-action-title"
          onClick={() => setConfirmAction(null)}
        >
          <div
            className="w-full max-w-md rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2
              id="confirm-action-title"
              className="text-base font-semibold text-[var(--ink-primary)]"
            >
              {confirmAction === "blank"
                ? "Clear all business numbers?"
                : "Reset to sample data?"}
            </h2>
            <p className="mt-1.5 text-sm text-[var(--ink-secondary)]">
              {confirmAction === "blank"
                ? "This will clear your business profile, Unit Costs, services, and monthly bills. You can also undo right after."
                : "This will replace your current numbers with the default sample business. You can also undo right after."}
            </p>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-subtle)]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={executeConfirmedAction}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold text-white transition-colors ${
                  confirmAction === "blank"
                    ? "bg-[var(--negative)] hover:opacity-90"
                    : "bg-[var(--accent)] hover:bg-[var(--accent-hover)]"
                }`}
              >
                {confirmAction === "blank" ? "Clear all" : "Reset sample data"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5-second Undo Toast Banner */}
      {undoToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-5 bottom-5 z-50 flex max-w-sm items-center gap-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-3 text-sm text-[var(--ink-primary)] shadow-lg"
        >
          <span className="min-w-0 flex-1 truncate text-xs font-medium">
            {undoToast.message}
          </span>
          <button
            type="button"
            onClick={handleUndo}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[var(--accent)] px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
          >
            <Undo2 className="h-3.5 w-3.5" />
            Undo
          </button>
          <button
            type="button"
            onClick={dismissUndoToast}
            aria-label="Dismiss notification"
            className="shrink-0 rounded-md p-1 text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
