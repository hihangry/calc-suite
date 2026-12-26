import { ArrowRight, Check, Copy, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { CURRENCIES, formatMoney } from "../../lib/currency";
import type {
  BusinessProfile,
  CostLibraryItem,
  CurrencyCode,
  MonthlyBill,
  MonthlySummaryResult,
  ServicePackage,
  ServiceViewMode,
} from "../../types/calculator";
import { Card, FieldLabel, HeroLedger, Input, RangeSlider, type LedgerRow } from "../ui/Primitives";

export function BusinessPayStep({
  profile,
  summary,
  currency,
  viewMode,
  onChange,
}: {
  profile: BusinessProfile;
  summary: MonthlySummaryResult;
  currency: CurrencyCode;
  viewMode: ServiceViewMode;
  onChange: (profile: BusinessProfile) => void;
}) {
  const symbol = CURRENCIES[currency].symbol;
  return (
    <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_320px] 2xl:grid-cols-[minmax(0,1fr)_340px] 2xl:gap-6">
      <Card className="min-w-0 p-6 space-y-5">
        <div>
          <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
            Business profile &amp; owner salary
          </h2>
          <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
            Your monthly salary is included in your fixed costs so your prices cover paying yourself.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <FieldLabel required>Business name</FieldLabel>
            <Input
              required
              invalid={!profile.businessName.trim()}
              value={profile.businessName}
              onChange={(e) => onChange({ ...profile, businessName: e.target.value })}
              placeholder="Enter business name"
            />
          </div>
          <div>
            <FieldLabel required hint="added to fixed costs">
              Your monthly salary
            </FieldLabel>
            <Input
              type="number"
              required
              min={0}
              prefix={symbol}
              placeholder="0"
              value={profile.ownerMonthlyPay}
              onChange={(e) =>
                onChange({
                  ...profile,
                  ownerMonthlyPay: Math.max(0, Number(e.target.value) || 0),
                })
              }
            />
          </div>
          <div>
            <FieldLabel required hint="for new services">
              Default profit markup %
            </FieldLabel>
            <Input
              type="number"
              required
              min={0}
              suffix="%"
              placeholder="25"
              value={profile.defaultProfitPercent}
              onChange={(e) =>
                onChange({
                  ...profile,
                  defaultProfitPercent: Math.max(0, Number(e.target.value) || 0),
                })
              }
            />
          </div>
        </div>

        {viewMode === "advanced" && (
          <div className="grid grid-cols-1 gap-4 border-t border-[var(--border-subtle)] pt-5 sm:grid-cols-2">
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3">
              <RangeSlider
                label="Tax & safety buffer"
                valueDisplay={`${profile.taxOrBufferPercent}%`}
                min={0}
                max={40}
                step={1}
                value={Math.min(40, profile.taxOrBufferPercent)}
                onChange={(val) => onChange({ ...profile, taxOrBufferPercent: val })}
              />
            </div>
            <div>
              <FieldLabel>Working days per month</FieldLabel>
              <Input
                type="number"
                min={1}
                max={31}
                value={profile.workingDaysPerMonth}
                onChange={(e) =>
                  onChange({
                    ...profile,
                    workingDaysPerMonth: Math.max(1, Number(e.target.value) || 1),
                  })
                }
              />
            </div>
          </div>
        )}
      </Card>

      <aside className="min-w-0 xl:sticky xl:top-8">
        <HeroLedger
          label="Fixed monthly costs"
          value={formatMoney(summary.totalFixedOverhead, currency)}
          subtext={`${formatMoney(summary.overheadPerBooking, currency)} per booking`}
          tone="accent"
          rows={[
            { label: "Your monthly salary", value: formatMoney(summary.ownerMonthlyPay, currency) },
            { label: "Monthly bills", value: formatMoney(summary.totalMonthlyBills, currency) },
            {
              label: "Bookings / month",
              value: `${summary.totalBookingsPerMonth}`,
            },
          ]}
        />
      </aside>
    </div>
  );
}

export function CostLibraryStep({
  items,
  currency,
  onChange,
  onRecordUndo,
}: {
  items: CostLibraryItem[];
  currency: CurrencyCode;
  onChange: (items: CostLibraryItem[]) => void;
  onRecordUndo?: (message: string) => void;
}) {
  const symbol = CURRENCIES[currency].symbol;

  const addItem = () => {
    onChange([
      ...items,
      {
        id: `cost-${Date.now()}`,
        name: "New cost item",
        category: "Supplies",
        unitLabel: "unit",
        unitCost: 0,
      },
    ]);
  };

  const updateItem = (id: string, patch: Partial<CostLibraryItem>) => {
    onChange(items.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const deleteItem = (id: string) => {
    const target = items.find((item) => item.id === id);
    onRecordUndo?.(`Deleted "${target?.name.trim() || "cost item"}"`);
    onChange(items.filter((item) => item.id !== id));
  };

  return (
    <Card className="min-w-0 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-6 py-4">
        <div>
          <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
            Materials &amp; unit costs ({items.length})
          </h2>
          <p className="text-xs text-[var(--ink-muted)]">
            Edit any ingredient, supply, labor rate, or transport cost once—all service recipes update live.
          </p>
        </div>
        <button
          type="button"
          onClick={addItem}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
        >
          <Plus className="h-3.5 w-3.5" />
          Add cost item
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs font-medium text-[var(--ink-muted)]">
              <th className="px-6 py-3">Item name</th>
              <th className="w-40 px-3 py-3">Category</th>
              <th className="w-28 px-3 py-3">Unit</th>
              <th className="w-40 px-3 py-3">Unit cost</th>
              <th className="w-12 px-3 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {items.map((item) => (
              <tr key={item.id} className="hover:bg-[var(--bg-canvas)]/60">
                <td className="px-6 py-2.5">
                  <Input
                    required
                    invalid={!item.name.trim()}
                    placeholder="Enter item name"
                    value={item.name}
                    onChange={(e) => updateItem(item.id, { name: e.target.value })}
                  />
                </td>
                <td className="px-3 py-2.5">
                  <Input
                    placeholder="Category"
                    value={item.category}
                    onChange={(e) => updateItem(item.id, { category: e.target.value })}
                  />
                </td>
                <td className="px-3 py-2.5">
                  <Input
                    placeholder="Unit"
                    value={item.unitLabel}
                    onChange={(e) => updateItem(item.id, { unitLabel: e.target.value })}
                  />
                </td>
                <td className="px-3 py-2.5">
                  <Input
                    type="number"
                    required
                    min={0}
                    step="any"
                    prefix={symbol}
                    placeholder="0"
                    value={item.unitCost}
                    onChange={(e) =>
                      updateItem(item.id, {
                        unitCost: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                  />
                </td>
                <td className="px-3 py-2.5 text-center">
                  <button
                    type="button"
                    onClick={() => deleteItem(item.id)}
                    aria-label="Delete cost item"
                    className="rounded-md p-1.5 text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--negative)]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

export function MonthlyBillsStep({
  bills,
  summary,
  currency,
  onChange,
  onRecordUndo,
}: {
  bills: MonthlyBill[];
  summary: MonthlySummaryResult;
  currency: CurrencyCode;
  onChange: (bills: MonthlyBill[]) => void;
  onRecordUndo?: (message: string) => void;
}) {
  const symbol = CURRENCIES[currency].symbol;

  const addBill = () => {
    onChange([
      ...bills,
      { id: `bill-${Date.now()}`, name: "New monthly expense", category: "Overhead", amount: 0 },
    ]);
  };

  const updateBill = (id: string, patch: Partial<MonthlyBill>) => {
    onChange(bills.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  };

  const deleteBill = (id: string) => {
    const target = bills.find((b) => b.id === id);
    onRecordUndo?.(`Deleted "${target?.name.trim() || "monthly bill"}"`);
    onChange(bills.filter((b) => b.id !== id));
  };

  return (
    <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_310px] 2xl:grid-cols-[minmax(0,1fr)_340px] 2xl:gap-6">
      <Card className="min-w-0 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
              Fixed monthly bills ({bills.length})
            </h2>
            <p className="text-xs text-[var(--ink-muted)]">
              Spread evenly across your {summary.totalBookingsPerMonth} monthly bookings.
            </p>
          </div>
          <button
            type="button"
            onClick={addBill}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add bill
          </button>
        </div>

        <div className="hidden border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-5 py-2.5 text-xs font-medium text-[var(--ink-muted)] sm:grid sm:grid-cols-[minmax(190px,1fr)_120px_130px_36px] sm:gap-2.5">
          <div>Expense name</div>
          <div>Category</div>
          <div>Monthly amount</div>
          <div />
        </div>

        <div className="divide-y divide-[var(--border-subtle)]">
          {bills.length === 0 ? (
            <div className="px-5 py-8 text-center text-xs text-[var(--ink-muted)]">
              No monthly bills added yet. Click &ldquo;Add bill&rdquo; to include rent, utilities, or subscriptions.
            </div>
          ) : (
            bills.map((bill) => (
              <div
                key={bill.id}
                className="grid grid-cols-1 gap-2.5 px-4 py-3 transition-colors hover:bg-[var(--bg-canvas)]/60 sm:grid-cols-[minmax(190px,1fr)_120px_130px_36px] sm:items-center sm:px-5"
              >
                <div className="min-w-0">
                  <label className="mb-1 block text-[11px] font-medium text-[var(--ink-muted)] sm:hidden">
                    Expense name
                  </label>
                  <Input
                    required
                    invalid={!bill.name.trim()}
                    placeholder="Enter bill description"
                    value={bill.name}
                    onChange={(e) => updateBill(bill.id, { name: e.target.value })}
                  />
                </div>
                <div className="min-w-0">
                  <label className="mb-1 block text-[11px] font-medium text-[var(--ink-muted)] sm:hidden">
                    Category
                  </label>
                  <Input
                    placeholder="Category"
                    value={bill.category}
                    onChange={(e) => updateBill(bill.id, { category: e.target.value })}
                  />
                </div>
                <div className="min-w-0">
                  <label className="mb-1 block text-[11px] font-medium text-[var(--ink-muted)] sm:hidden">
                    Monthly amount
                  </label>
                  <Input
                    type="number"
                    required
                    min={0}
                    prefix={symbol}
                    placeholder="0"
                    value={bill.amount}
                    onChange={(e) =>
                      updateBill(bill.id, {
                        amount: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                  />
                </div>
                <div className="flex justify-end sm:justify-center">
                  <button
                    type="button"
                    onClick={() => deleteBill(bill.id)}
                    aria-label={`Delete ${bill.name || "bill"}`}
                    className="rounded-md p-1.5 text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--negative)]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>

      <aside className="min-w-0 xl:sticky xl:top-8">
        <HeroLedger
          label="Fixed cost per booking"
          value={formatMoney(summary.overheadPerBooking, currency)}
          subtext={`Across ${summary.totalBookingsPerMonth} monthly bookings`}
          tone="accent"
          rows={[
            { label: "Monthly bills", value: formatMoney(summary.totalMonthlyBills, currency) },
            { label: "Your monthly salary", value: formatMoney(summary.ownerMonthlyPay, currency) },
            {
              label: "Total fixed costs",
              value: formatMoney(summary.totalFixedOverhead, currency),
              bold: true,
            },
          ]}
        />
      </aside>
    </div>
  );
}

export function PricesMonthStep({
  businessName,
  services,
  summary,
  currency,
  onOpenQuote,
}: {
  businessName: string;
  services: ServicePackage[];
  summary: MonthlySummaryResult;
  currency: CurrencyCode;
  onOpenQuote?: () => void;
}) {
  const [copied, setCopied] = useState(false);

  const copyPriceList = async () => {
    const lines = [
      `${businessName || "Service"} — Price List`,
      ...services.map((svc) => {
        const res = summary.serviceResults[svc.id];
        return `• ${svc.name}: ${formatMoney(res?.finalPrice ?? 0, currency)} / ${svc.chargedPer}`;
      }),
    ];
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const totalRev = Math.max(1, summary.totalMonthlyRevenue);
  const directPct = Math.min(100, (summary.totalMonthlyDirectCost / totalRev) * 100);
  const overheadPct = Math.min(100 - directPct, (summary.totalFixedOverhead / totalRev) * 100);
  const profitPct = Math.max(0, 100 - directPct - overheadPct);

  const ledgerRows: LedgerRow[] = [
    {
      label: `Monthly revenue (${summary.totalBookingsPerMonth} bookings)`,
      value: formatMoney(summary.totalMonthlyRevenue, currency),
      bold: true,
    },
    {
      label: "Direct recipe costs",
      value: formatMoney(summary.totalMonthlyDirectCost, currency),
    },
    {
      label: "Gross margin",
      value: `${summary.grossMarginPercent.toFixed(1)}%`,
    },
    ...(summary.monthlyPayroll > 0
      ? [
          {
            label: "Monthly payroll",
            value: formatMoney(summary.monthlyPayroll, currency),
          },
        ]
      : []),
    ...(summary.monthlyDepreciation > 0
      ? [
          {
            label: "Monthly depreciation",
            value: formatMoney(summary.monthlyDepreciation, currency),
          },
        ]
      : []),
    {
      label: "Total fixed overhead",
      value: formatMoney(summary.totalFixedOverhead, currency),
    },
    {
      label: "Overhead / booking",
      value: formatMoney(summary.overheadPerBooking, currency),
    },
    {
      label: "Break-even revenue",
      value: formatMoney(summary.breakEvenRevenue, currency),
    },
    ...(summary.paybackMonths !== null
      ? [
          {
            label: "Capital payback",
            value: `${summary.paybackMonths.toFixed(1)} months`,
          },
        ]
      : []),
  ];

  return (
    <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_310px] 2xl:grid-cols-[minmax(0,1fr)_360px] 2xl:gap-6">
      {/* Left: Per-service table */}
      <Card className="min-w-0 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-4 py-4 sm:px-5">
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
              Service price sheet
            </h2>
            <p className="text-xs text-[var(--ink-muted)]">
              Live per-unit break-even, selling price, and monthly revenue projection
            </p>
          </div>
          <button
            type="button"
            onClick={copyPriceList}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-subtle)]"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-[var(--positive)]" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-[var(--ink-muted)]" />
            )}
            {copied ? "Copied price list" : "Copy price list"}
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[11px] font-medium text-[var(--ink-muted)]">
                <th className="py-2.5 pl-4 pr-2">Service</th>
                <th className="whitespace-nowrap px-2 py-2.5 text-right">Qty/mo</th>
                <th className="whitespace-nowrap px-2 py-2.5 text-right">Break-even</th>
                <th className="whitespace-nowrap px-2 py-2.5 text-right">Price</th>
                <th className="whitespace-nowrap px-2 py-2.5 text-right">Profit / unit</th>
                <th className="whitespace-nowrap py-2.5 pl-2 pr-4 text-right">Monthly rev</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {services.map((svc) => {
                const res = summary.serviceResults[svc.id];
                if (!res) return null;
                return (
                  <tr key={svc.id} className="hover:bg-[var(--bg-canvas)]/60">
                    <td className="min-w-[110px] py-2.5 pl-4 pr-2 font-medium text-[var(--ink-primary)]">
                      {svc.name}
                    </td>
                    <td className="font-mono-nums whitespace-nowrap px-2 py-2.5 text-right text-[var(--ink-secondary)]">
                      {svc.bookingsPerMonth}
                    </td>
                    <td className="font-mono-nums whitespace-nowrap px-2 py-2.5 text-right text-[var(--ink-secondary)]">
                      {formatMoney(res.breakEvenPrice, currency)}
                    </td>
                    <td className="font-mono-nums whitespace-nowrap px-2 py-2.5 text-right font-semibold text-[var(--ink-primary)]">
                      {formatMoney(res.finalPrice, currency)}
                    </td>
                    <td
                      className={`font-mono-nums whitespace-nowrap px-2 py-2.5 text-right font-medium ${
                        res.profitPerUnit >= 0
                          ? "text-[var(--positive)]"
                          : "text-[var(--negative)]"
                      }`}
                    >
                      {formatMoney(res.profitPerUnit, currency)}
                    </td>
                    <td className="font-mono-nums whitespace-nowrap py-2.5 pl-2 pr-4 text-right font-medium text-[var(--ink-primary)]">
                      {formatMoney(res.monthlyRevenue, currency)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Right: Sticky Monthly P&L Ledger */}
      <aside className="min-w-0 xl:sticky xl:top-8">
        <HeroLedger
          label="Net monthly profit"
          value={formatMoney(summary.netMonthlyProfit, currency)}
          subtext={`${summary.overallMarginPercent.toFixed(1)}% overall net margin`}
          tone={summary.netMonthlyProfit >= 0 ? "positive" : "negative"}
          rows={ledgerRows}
          footer={
            onOpenQuote && (
              <button
                type="button"
                onClick={onOpenQuote}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
              >
                Import into Quote Builder
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )
          }
        >
          <div>
            <div className="mb-1.5 text-xs font-medium text-[var(--ink-secondary)]">
              Where every {CURRENCIES[currency].symbol} of revenue goes
            </div>
            <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
              <div
                style={{ width: `${directPct}%` }}
                className="bg-slate-800 dark:bg-slate-300"
              />
              <div
                style={{ width: `${overheadPct}%` }}
                className="bg-slate-400 dark:bg-slate-500"
              />
              {summary.netMonthlyProfit > 0 && (
                <div style={{ width: `${profitPct}%` }} className="bg-emerald-500" />
              )}
            </div>
            <div className="mt-2 flex flex-wrap justify-between gap-x-2 gap-y-1 text-[11px] text-[var(--ink-muted)] tabular-nums">
              <span>Direct {directPct.toFixed(0)}%</span>
              <span>Overhead {overheadPct.toFixed(0)}%</span>
              <span>Profit {Math.max(0, summary.overallMarginPercent).toFixed(0)}%</span>
            </div>
          </div>
        </HeroLedger>
      </aside>
    </div>
  );
}
