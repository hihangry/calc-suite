import { ArrowRight, ChevronDown, ChevronUp, Plus, Trash2, X } from "lucide-react";
import { useState } from "react";
import { CURRENCIES, formatMoney } from "../../lib/currency";
import { calculateLineCost } from "../../lib/serviceMath";
import type {
  CostLibraryItem,
  CurrencyCode,
  MonthlySummaryResult,
  ServiceCostLine,
  ServicePackage,
  ServicePricingMode,
  ServiceViewMode,
} from "../../types/calculator";
import { Card, FieldLabel, HeroLedger, Input, RangeSlider, Select } from "../ui/Primitives";

interface ServicesStepProps {
  services: ServicePackage[];
  costLibrary: CostLibraryItem[];
  summary: MonthlySummaryResult;
  currency: CurrencyCode;
  viewMode: ServiceViewMode;
  onChange: (services: ServicePackage[]) => void;
  onGoToSummary: () => void;
  onOpenQuote?: () => void;
  onRecordUndo?: (message: string) => void;
}

const CHARGED_PER_OPTIONS = ["event", "hour", "session", "day", "project", "unit"];

export function ServicesStep({
  services,
  costLibrary,
  summary,
  currency,
  viewMode,
  onChange,
  onGoToSummary,
  onOpenQuote,
  onRecordUndo,
}: ServicesStepProps) {
  const [selectedId, setSelectedId] = useState<string>(
    services[1]?.id ?? services[0]?.id ?? ""
  );
  const [showOptions, setShowOptions] = useState(false);

  const symbol = CURRENCIES[currency].symbol;
  const costMap = new Map(costLibrary.map((c) => [c.id, c]));
  const isAdvanced = viewMode === "advanced";

  const activeService =
    services.find((s) => s.id === selectedId) ?? services[0] ?? null;
  const activeCalc = activeService ? summary.serviceResults[activeService.id] : undefined;

  const updateService = (id: string, patch: Partial<ServicePackage>) => {
    onChange(services.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const addService = () => {
    const newId = `svc-${Date.now()}`;
    const firstCostId = costLibrary[0]?.id ?? "";
    const next: ServicePackage = {
      id: newId,
      name: "New service package",
      category: "Packages",
      chargedPer: "event",
      bookingsPerMonth: 4,
      maxBookingsPerDay: 2,
      bookAsGroup: false,
      pricedPerDay: false,
      pricingMode: "break_even_plus",
      targetProfitPercent: 25,
      customPrice: 0,
      costLines: firstCostId
        ? [{ id: `line-${Date.now()}`, costItemId: firstCostId, qty: 1, multiplier: 1 }]
        : [],
    };
    onChange([...services, next]);
    setSelectedId(newId);
  };

  const deleteService = (id: string) => {
    const target = services.find((s) => s.id === id);
    onRecordUndo?.(`Deleted "${target?.name.trim() || "service"}"`);
    const remaining = services.filter((s) => s.id !== id);
    onChange(remaining);
    if (activeService?.id === id) {
      setSelectedId(remaining[0]?.id ?? "");
    }
  };

  const updateCostLine = (
    svc: ServicePackage,
    lineId: string,
    patch: Partial<ServiceCostLine>
  ) => {
    updateService(svc.id, {
      costLines: svc.costLines.map((l) => (l.id === lineId ? { ...l, ...patch } : l)),
    });
  };

  const addCostLine = (svc: ServicePackage) => {
    const firstCostId = costLibrary[0]?.id ?? "";
    if (!firstCostId) return;
    updateService(svc.id, {
      costLines: [
        ...svc.costLines,
        { id: `line-${Date.now()}`, costItemId: firstCostId, qty: 1, multiplier: 1 },
      ],
    });
  };

  const removeCostLine = (svc: ServicePackage, lineId: string) => {
    const line = svc.costLines.find((l) => l.id === lineId);
    const itemName = line ? costMap.get(line.costItemId)?.name : undefined;
    onRecordUndo?.(`Removed "${itemName || "cost line"}"`);
    updateService(svc.id, {
      costLines: svc.costLines.filter((l) => l.id !== lineId),
    });
  };

  if (!activeService) {
    return (
      <Card className="p-10 text-center">
        <p className="text-sm text-[var(--ink-secondary)]">
          No service packages yet. Create your first pricing recipe to see live margins.
        </p>
        <button
          type="button"
          onClick={addService}
          className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
        >
          <Plus className="h-3.5 w-3.5" />
          Add service
        </button>
      </Card>
    );
  }

  const finalPrice = activeCalc?.finalPrice ?? 0;
  const directCost = activeCalc?.directCost ?? 0;
  const overhead = activeCalc?.allocatedOverhead ?? 0;
  const profit = activeCalc?.profitPerUnit ?? 0;
  const marginPct = activeCalc?.profitMarginPercent ?? 0;

  const denom = Math.max(1, finalPrice);
  const directShare = Math.min(100, (directCost / denom) * 100);
  const overheadShare = Math.min(100 - directShare, (overhead / denom) * 100);
  const profitShare = Math.max(0, 100 - directShare - overheadShare);

  return (
    <div className="min-w-0 space-y-5">
      {/* Service Package Switcher Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {services.map((svc) => {
            const isSelected = svc.id === activeService.id;
            const res = summary.serviceResults[svc.id];
            return (
              <div
                key={svc.id}
                className={`inline-flex items-center rounded-lg border text-xs font-medium transition-colors ${
                  isSelected
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-ink)] font-semibold"
                    : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setSelectedId(svc.id)}
                  className="inline-flex items-center gap-2 py-1.5 pl-3 pr-2 text-left"
                >
                  <span className="max-w-[180px] truncate">{svc.name || "Untitled"}</span>
                  {res && (
                    <span className="font-mono-nums text-[11px] opacity-80">
                      {formatMoney(res.finalPrice, currency)}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => deleteService(svc.id)}
                  aria-label={`Delete ${svc.name || "service"}`}
                  title={`Delete ${svc.name || "service"}`}
                  className="mr-1 rounded p-1 opacity-60 transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--negative)] hover:opacity-100"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={addService}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
        >
          <Plus className="h-3.5 w-3.5" />
          Add service
        </button>
      </div>

      {/* Split-View Workbench: Left Recipe & Inputs | Right Sticky Live Ledger */}
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_320px] 2xl:grid-cols-[minmax(0,1fr)_360px] 2xl:gap-6">
        {/* Left: Calm Document Form + Inline Cost Table */}
        <Card className="min-w-0 divide-y divide-[var(--border-subtle)]">
          {/* Active Service Header Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 bg-[var(--bg-canvas)]/50 sm:px-6">
            <div className="min-w-0">
              <span className="text-xs font-medium text-[var(--ink-muted)]">
                Editing service
              </span>
            </div>
            <button
              type="button"
              onClick={() => deleteService(activeService.id)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--negative)] transition-colors hover:border-[var(--negative)]/40 hover:bg-rose-500/10"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete service
            </button>
          </div>

          {/* Core Drivers */}
          <div className="p-5 space-y-5 sm:p-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
              <div className="sm:col-span-6">
                <FieldLabel required>Service name</FieldLabel>
                <Input
                  required
                  invalid={!activeService.name.trim()}
                  value={activeService.name}
                  onChange={(e) => updateService(activeService.id, { name: e.target.value })}
                  placeholder="Enter service name"
                />
              </div>
              <div className="sm:col-span-3">
                <FieldLabel required hint="est. / mo">
                  Bookings
                </FieldLabel>
                <Input
                  type="number"
                  required
                  min={0}
                  placeholder="0"
                  value={activeService.bookingsPerMonth}
                  onChange={(e) =>
                    updateService(activeService.id, {
                      bookingsPerMonth: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                />
              </div>
              <div className="sm:col-span-3">
                <FieldLabel>Charged per</FieldLabel>
                <Select
                  value={activeService.chargedPer}
                  onChange={(e) =>
                    updateService(activeService.id, { chargedPer: e.target.value })
                  }
                >
                  {CHARGED_PER_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            {/* Pricing Strategy + Direct Manipulation Slider */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
              <div className="sm:col-span-5">
                <FieldLabel>Pricing method</FieldLabel>
                <Select
                  value={activeService.pricingMode}
                  onChange={(e) =>
                    updateService(activeService.id, {
                      pricingMode: e.target.value as ServicePricingMode,
                    })
                  }
                >
                  <option value="break_even_plus">Break-even + profit %</option>
                  <option value="custom">Custom selling price</option>
                </Select>
              </div>

              <div className="sm:col-span-7">
                {activeService.pricingMode === "break_even_plus" ? (
                  <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3">
                    <RangeSlider
                      label="Profit markup %"
                      valueDisplay={`${activeService.targetProfitPercent}%`}
                      min={0}
                      max={100}
                      step={1}
                      value={Math.min(100, activeService.targetProfitPercent)}
                      onChange={(val) =>
                        updateService(activeService.id, { targetProfitPercent: val })
                      }
                    />
                  </div>
                ) : (
                  <div>
                    <FieldLabel required>Custom price</FieldLabel>
                    <Input
                      type="number"
                      required
                      min={0}
                      prefix={symbol}
                      placeholder="0"
                      value={activeService.customPrice}
                      onChange={(e) =>
                        updateService(activeService.id, {
                          customPrice: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Progressive Disclosure for Advanced / Secondary Options */}
            {isAdvanced && (
              <div>
                <button
                  type="button"
                  onClick={() => setShowOptions((v) => !v)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                >
                  {showOptions ? (
                    <ChevronUp className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                  Category, capacity &amp; booking options
                </button>

                {showOptions && (
                  <div className="mt-3 space-y-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <FieldLabel>Category</FieldLabel>
                        <Input
                          value={activeService.category}
                          onChange={(e) =>
                            updateService(activeService.id, { category: e.target.value })
                          }
                          placeholder="Enter category"
                        />
                      </div>
                      <div>
                        <FieldLabel hint="daily cap">Max per day</FieldLabel>
                        <Input
                          type="number"
                          min={1}
                          value={activeService.maxBookingsPerDay}
                          onChange={(e) =>
                            updateService(activeService.id, {
                              maxBookingsPerDay: Math.max(1, Number(e.target.value) || 1),
                            })
                          }
                        />
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-5">
                      <label className="flex cursor-pointer items-center gap-2 text-xs text-[var(--ink-secondary)]">
                        <input
                          type="checkbox"
                          checked={activeService.bookAsGroup}
                          onChange={(e) =>
                            updateService(activeService.id, {
                              bookAsGroup: e.target.checked,
                            })
                          }
                          className="h-4 w-4 rounded border-[var(--border-strong)] accent-[var(--accent)]"
                        />
                        Customers book as a group
                      </label>
                      <label className="flex cursor-pointer items-center gap-2 text-xs text-[var(--ink-secondary)]">
                        <input
                          type="checkbox"
                          checked={activeService.pricedPerDay}
                          onChange={(e) =>
                            updateService(activeService.id, {
                              pricedPerDay: e.target.checked,
                            })
                          }
                          className="h-4 w-4 rounded border-[var(--border-strong)] accent-[var(--accent)]"
                        />
                        Priced per day (rentals)
                      </label>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Direct Costs Table */}
          <div className="p-5 sm:p-6">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
                  Direct costs per {activeService.chargedPer}
                </h2>
                <p className="text-xs text-[var(--ink-muted)]">
                  Materials, supplies, and per-job labor from your Unit Costs
                </p>
              </div>
              <button
                type="button"
                onClick={() => addCostLine(activeService)}
                disabled={costLibrary.length === 0}
                className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-subtle)] disabled:opacity-40"
              >
                <Plus className="h-3.5 w-3.5" />
                Add line
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[440px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] text-xs font-medium text-[var(--ink-muted)]">
                    <th className="py-2.5 pr-2">Cost item</th>
                    <th className="w-20 px-1.5 py-2.5">Qty</th>
                    {isAdvanced && <th className="w-24 px-1.5 py-2.5">Times / portions</th>}
                    <th className="w-24 px-1.5 py-2.5 text-right">Line cost</th>
                    <th className="w-8 py-2.5" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {activeService.costLines.map((line) => {
                    const lineTotal = calculateLineCost(line, costMap, true);
                    return (
                      <tr key={line.id}>
                        <td className="py-2.5 pr-2">
                          <Select
                            value={line.costItemId}
                            onChange={(e) =>
                              updateCostLine(activeService, line.id, {
                                costItemId: e.target.value,
                              })
                            }
                          >
                            {costLibrary.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.name} ({formatMoney(c.unitCost, currency)}/{c.unitLabel})
                              </option>
                            ))}
                          </Select>
                        </td>
                        <td className="px-1.5 py-2.5">
                          <Input
                            type="number"
                            min={0}
                            step="any"
                            value={line.qty}
                            onChange={(e) =>
                              updateCostLine(activeService, line.id, {
                                qty: Math.max(0, Number(e.target.value) || 0),
                              })
                            }
                          />
                        </td>
                        {isAdvanced && (
                          <td className="px-1.5 py-2.5">
                            <Input
                              type="number"
                              min={0}
                              step="any"
                              value={line.multiplier}
                              onChange={(e) =>
                                updateCostLine(activeService, line.id, {
                                  multiplier: Math.max(0, Number(e.target.value) || 0),
                                })
                              }
                            />
                          </td>
                        )}
                        <td className="font-mono-nums whitespace-nowrap px-1.5 py-2.5 text-right font-medium text-[var(--ink-primary)]">
                          {formatMoney(lineTotal, currency)}
                          {!isAdvanced && line.multiplier !== 1 && (
                            <span className="block text-[11px] font-normal text-[var(--ink-muted)]">
                              ×{line.multiplier}
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 text-right">
                          <button
                            type="button"
                            onClick={() => removeCostLine(activeService, line.id)}
                            aria-label="Remove cost line"
                            className="rounded-md p-1 text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--negative)]"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex items-center justify-between pt-3 border-t border-[var(--border-subtle)]">
              <span className="text-xs text-[var(--ink-muted)]">
                {activeService.costLines.length} line item
                {activeService.costLines.length === 1 ? "" : "s"}
              </span>
              <button
                type="button"
                onClick={() => deleteService(activeService.id)}
                className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--negative)]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete service
              </button>
            </div>
          </div>
        </Card>

        {/* Right: Sticky Live-Summary Ledger */}
        <aside className="min-w-0 xl:sticky xl:top-8">
          <HeroLedger
            label={
              activeService.pricingMode === "custom"
                ? `Your selling price per ${activeService.chargedPer}`
                : `Recommended price per ${activeService.chargedPer}`
            }
            value={formatMoney(finalPrice, currency)}
            subtext={`${profit >= 0 ? "+" : ""}${formatMoney(profit, currency)} net profit (${marginPct.toFixed(1)}% of price)`}
            tone={profit >= 0 ? "positive" : "negative"}
            rows={[
              { label: "Direct unit cost", value: formatMoney(directCost, currency) },
              { label: "Fixed costs share", value: formatMoney(overhead, currency) },
              ...((activeCalc?.breakEvenPrice ?? 0) - (directCost + overhead) > 0.5
                ? [
                    {
                      label: "Tax & safety buffer",
                      value: formatMoney(
                        (activeCalc?.breakEvenPrice ?? 0) - (directCost + overhead),
                        currency
                      ),
                    },
                  ]
                : []),
              {
                label: "Break-even price",
                value: formatMoney(activeCalc?.breakEvenPrice ?? 0, currency),
              },
              {
                label: `Monthly revenue (${activeService.bookingsPerMonth}×)`,
                value: formatMoney(activeCalc?.monthlyRevenue ?? 0, currency),
                bold: true,
              },
              {
                label: "Monthly net profit",
                value: formatMoney(profit * activeService.bookingsPerMonth, currency),
                tone: profit >= 0 ? "positive" : "negative",
                bold: true,
              },
            ]}
            footer={
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={onGoToSummary}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
                >
                  View Monthly Summary
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                {onOpenQuote && (
                  <button
                    type="button"
                    onClick={onOpenQuote}
                    className="inline-flex w-full items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-subtle)]"
                  >
                    Open in Quote Builder
                  </button>
                )}
              </div>
            }
          >
            {/* Proportional Price Split Bar */}
            <div>
              <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                <div
                  style={{ width: `${directShare}%` }}
                  className="bg-slate-800 dark:bg-slate-300"
                  title="Direct cost"
                />
                <div
                  style={{ width: `${overheadShare}%` }}
                  className="bg-slate-400 dark:bg-slate-500"
                  title="Overhead share"
                />
                {profit > 0 && (
                  <div
                    style={{ width: `${profitShare}%` }}
                    className="bg-emerald-500"
                    title="Net profit"
                  />
                )}
              </div>
              <div className="mt-2 flex flex-wrap justify-between gap-x-2 gap-y-1 text-[11px] text-[var(--ink-muted)] tabular-nums">
                <span>Direct {directShare.toFixed(0)}%</span>
                <span>Overhead {overheadShare.toFixed(0)}%</span>
                <span>Profit {Math.max(0, marginPct).toFixed(0)}%</span>
              </div>
            </div>
          </HeroLedger>
        </aside>
      </div>
    </div>
  );
}
