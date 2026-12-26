import { Check, Download, ExternalLink, Link2, Plus, Printer, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useLocalStorage } from "../../hooks/useLocalStorage";
import {
  convertAmount,
  CURRENCIES,
  DEFAULT_USD_RATES,
  formatMoney,
  type ExchangeRates,
} from "../../lib/currency";
import { calculateFreelancerWorkbench } from "../../lib/financeMath";
import {
  calculateQuoteTotals,
  encodeQuoteToHash,
  type ClientQuote,
  type QuoteLineItem,
} from "../../lib/quoteShare";
import { calculateServiceSummary } from "../../lib/serviceMath";
import type {
  CurrencyCode,
  FreelancerState,
  ServicePricingState,
  WorkspaceMode,
} from "../../types/calculator";
import { Card, FieldLabel, Input } from "../ui/Primitives";

function defaultDates() {
  const now = new Date();
  const valid = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
  return {
    issueDate: now.toISOString().slice(0, 10),
    validUntil: valid.toISOString().slice(0, 10),
  };
}

const BUSINESS_DEFAULT_NOTES =
  "Reservation deposit secures your event date. Remaining balance due 3 days prior to the event.";

const FREELANCE_DEFAULT_NOTES =
  "Deposit secures project kickoff. Remaining balance due upon milestone completion. Retainer hours renew monthly; additional work is billed at the overage rate.";

const QUOTE_DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

function formatQuoteDate(isoDate: string): string {
  if (!isoDate) return "—";
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return isoDate;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  if (Number.isNaN(date.getTime())) return isoDate;
  return QUOTE_DATE_FORMATTER.format(date);
}

function createInitialQuote(
  currency: CurrencyCode,
  mode: WorkspaceMode = "business"
): ClientQuote {
  const { issueDate, validUntil } = defaultDates();
  return {
    businessName: "",
    businessContact: "",
    clientName: "",
    quoteNumber: "QT-001",
    issueDate,
    validUntil,
    currency,
    discountPercent: 0,
    taxPercent: 0,
    depositPercent: 50,
    notes: mode === "freelancer" ? FREELANCE_DEFAULT_NOTES : BUSINESS_DEFAULT_NOTES,
    items: [],
  };
}

function buildFreelancerQuoteItems(state: FreelancerState): QuoteLineItem[] {
  const res = calculateFreelancerWorkbench(state);
  const now = Date.now();
  return [
    {
      id: `imp-fl-proj-${now}`,
      title: "Fixed Project",
      description: `${state.projectHours} hrs + ${state.revisionCushionPercent}% revision cushion`,
      qty: 1,
      unitPrice: Math.round(res.projectRecommendedQuote),
    },
    {
      id: `imp-fl-ret-${now}`,
      title: "Monthly Retainer",
      description: `${state.retainerHoursPerMonth} hrs/mo reserved (${state.retainerDiscountPercent}% retainer discount)`,
      qty: 1,
      unitPrice: Math.round(res.retainerMonthlyPrice),
    },
  ];
}

export function QuoteBuilder({
  mode = "business",
  currency,
  rates = DEFAULT_USD_RATES,
  serviceState,
  freelancerState,
  autoImportToken = 0,
}: {
  mode?: WorkspaceMode;
  currency: CurrencyCode;
  rates?: ExchangeRates;
  serviceState?: ServicePricingState;
  freelancerState?: FreelancerState;
  autoImportToken?: number;
}) {
  const [businessQuote, setBusinessQuote] = useLocalStorage<ClientQuote>(
    "calcsuite:quote:business:v1",
    createInitialQuote(currency, "business")
  );
  const [freelancerQuote, setFreelancerQuote] = useLocalStorage<ClientQuote>(
    "calcsuite:quote:freelancer:v1",
    createInitialQuote(currency, "freelancer")
  );
  const quote = mode === "freelancer" ? freelancerQuote : businessQuote;
  const setQuote = mode === "freelancer" ? setFreelancerQuote : setBusinessQuote;

  const [copiedLink, setCopiedLink] = useState(false);
  const [touched, setTouched] = useState<{
    businessName?: boolean;
    quoteNumber?: boolean;
    clientName?: boolean;
  }>({});
  const [showValidation, setShowValidation] = useState(false);

  useEffect(() => {
    setTouched({});
    setShowValidation(false);
  }, [mode]);

  useEffect(() => {
    if (autoImportToken <= 0) return;
    if (mode === "freelancer") {
      if (!freelancerState) return;
      const items = buildFreelancerQuoteItems(freelancerState);
      setFreelancerQuote((prev) => ({
        ...prev,
        currency,
        depositPercent: freelancerState.depositPercent,
        notes: FREELANCE_DEFAULT_NOTES,
        items,
      }));
      return;
    }
    if (!serviceState) return;
    const summary = calculateServiceSummary(serviceState, true);
    const items: QuoteLineItem[] = serviceState.services.map((svc, idx) => {
      const calc = summary.serviceResults[svc.id];
      return {
        id: `imp-${idx}-${Date.now()}`,
        title: svc.name,
        description: `${svc.category || "Service"} · billed per ${svc.chargedPer}`,
        qty: 1,
        unitPrice: Math.round(calc?.finalPrice ?? 0),
      };
    });
    setBusinessQuote((prev) => ({
      ...prev,
      currency,
      businessName: serviceState.profile.businessName || prev.businessName,
      notes: prev.notes === FREELANCE_DEFAULT_NOTES ? BUSINESS_DEFAULT_NOTES : prev.notes,
      items: items.length > 0 ? items : prev.items,
    }));
  }, [autoImportToken]);

  useEffect(() => {
    const convertQuoteCurrency = (prev: ClientQuote): ClientQuote => {
      if (prev.currency === currency) return prev;
      return {
        ...prev,
        currency,
        items: prev.items.map((item) => ({
          ...item,
          unitPrice: convertAmount(item.unitPrice, prev.currency, currency, rates),
        })),
      };
    };
    if (businessQuote.currency !== currency) {
      setBusinessQuote(convertQuoteCurrency);
    }
    if (freelancerQuote.currency !== currency) {
      setFreelancerQuote(convertQuoteCurrency);
    }
  }, [
    currency,
    businessQuote.currency,
    freelancerQuote.currency,
    rates,
    setBusinessQuote,
    setFreelancerQuote,
  ]);

  const activeQuote = useMemo(() => ({ ...quote, currency }), [quote, currency]);
  const totals = useMemo(() => calculateQuoteTotals(activeQuote), [activeQuote]);
  const symbol = CURRENCIES[currency].symbol;

  const importFromFreelancer = () => {
    if (!freelancerState) return;
    setQuote({
      ...activeQuote,
      depositPercent: freelancerState.depositPercent,
      notes: FREELANCE_DEFAULT_NOTES,
      items: buildFreelancerQuoteItems(freelancerState),
    });
  };

  const importFromServices = () => {
    if (!serviceState) return;
    const summary = calculateServiceSummary(serviceState, true);
    const items: QuoteLineItem[] = serviceState.services.map((svc, idx) => {
      const calc = summary.serviceResults[svc.id];
      return {
        id: `imp-${idx}-${Date.now()}`,
        title: svc.name,
        description: `${svc.category || "Service"} · billed per ${svc.chargedPer}`,
        qty: 1,
        unitPrice: Math.round(calc?.finalPrice ?? 0),
      };
    });
    setBusinessQuote({
      ...activeQuote,
      businessName: serviceState.profile.businessName || activeQuote.businessName,
      notes:
        activeQuote.notes === FREELANCE_DEFAULT_NOTES
          ? BUSINESS_DEFAULT_NOTES
          : activeQuote.notes,
      items: items.length > 0 ? items : activeQuote.items,
    });
  };

  const addItem = () => {
    setQuote({
      ...activeQuote,
      items: [
        ...activeQuote.items,
        {
          id: `qi-${Date.now()}`,
          title: "Additional service / add-on",
          description: "",
          qty: 1,
          unitPrice: 0,
        },
      ],
    });
  };

  const updateItem = (id: string, patch: Partial<QuoteLineItem>) => {
    setQuote({
      ...activeQuote,
      items: activeQuote.items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    });
  };

  const removeItem = (id: string) => {
    setQuote({
      ...activeQuote,
      items: activeQuote.items.filter((item) => item.id !== id),
    });
  };

  const copyShareableLink = async () => {
    setShowValidation(true);
    const encoded = encodeQuoteToHash(activeQuote);
    const url = `${window.location.origin}${window.location.pathname}?quote=${encoded}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Fallback: update URL bar
      window.history.replaceState(null, "", `?quote=${encoded}`);
    }
  };

  const handlePrint = () => {
    setShowValidation(true);
    window.print();
  };

  const isBusinessNameInvalid =
    (touched.businessName || showValidation) && !activeQuote.businessName.trim();
  const isQuoteNumberInvalid =
    (touched.quoteNumber || showValidation) && !activeQuote.quoteNumber.trim();
  const isClientNameInvalid =
    (touched.clientName || showValidation) && !activeQuote.clientName.trim();

  return (
    <div className="space-y-6">
      {/* Document Header */}
      <div className="no-print flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[var(--ink-primary)] sm:text-2xl">
            Client Quote &amp; Proposal Builder
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">
            Turn your pricing into a print-ready PDF or a shareable client link (no account needed).
          </p>
        </div>

        <div className="flex flex-col items-start gap-1.5 sm:items-end">
          <div className="flex flex-wrap items-center gap-2">
            {mode === "freelancer"
              ? freelancerState && (
                  <button
                    type="button"
                    onClick={importFromFreelancer}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-subtle)]"
                  >
                    <Download className="h-3.5 w-3.5 text-[var(--ink-muted)]" />
                    Pull from Freelancer
                  </button>
                )
              : serviceState && (
                  <button
                    type="button"
                    onClick={importFromServices}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-subtle)]"
                  >
                    <Download className="h-3.5 w-3.5 text-[var(--ink-muted)]" />
                    Pull from Services
                  </button>
                )}
            <button
              type="button"
              onClick={copyShareableLink}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-subtle)]"
            >
              {copiedLink ? (
                <Check className="h-3.5 w-3.5 text-[var(--positive)]" />
              ) : (
                <Link2 className="h-3.5 w-3.5 text-[var(--ink-muted)]" />
              )}
              {copiedLink ? "Link copied" : "Copy shareable link"}
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
            >
              <Printer className="h-3.5 w-3.5" />
              Print / Save PDF
            </button>
          </div>
          <p className="text-[11px] text-[var(--ink-muted)]">
            Tip: In the print window, choose &apos;Save as PDF&apos; to send via Messenger or email.
          </p>
        </div>
      </div>

      {/* Split Editor + Live Proposal Preview */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Editor */}
        <Card className="no-print space-y-4 p-5 lg:col-span-6 xl:col-span-5">
          <div className="min-w-0">
            <FieldLabel required>Business name</FieldLabel>
            <Input
              required
              invalid={isBusinessNameInvalid}
              placeholder="Enter business name"
              value={activeQuote.businessName}
              onBlur={() => setTouched((prev) => ({ ...prev, businessName: true }))}
              onChange={(e) => setQuote({ ...activeQuote, businessName: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_136px]">
            <div className="min-w-0">
              <FieldLabel>Email or phone</FieldLabel>
              <Input
                placeholder="Enter email or phone number"
                value={activeQuote.businessContact}
                onChange={(e) => setQuote({ ...activeQuote, businessContact: e.target.value })}
              />
            </div>
            <div className="min-w-0">
              <FieldLabel required>Quote #</FieldLabel>
              <Input
                required
                invalid={isQuoteNumberInvalid}
                placeholder="QT-001"
                value={activeQuote.quoteNumber}
                onBlur={() => setTouched((prev) => ({ ...prev, quoteNumber: true }))}
                onChange={(e) => setQuote({ ...activeQuote, quoteNumber: e.target.value })}
              />
            </div>
          </div>

          <div className="min-w-0">
            <FieldLabel required>Client name</FieldLabel>
            <Input
              required
              invalid={isClientNameInvalid}
              placeholder="Enter client name"
              value={activeQuote.clientName}
              onBlur={() => setTouched((prev) => ({ ...prev, clientName: true }))}
              onChange={(e) => setQuote({ ...activeQuote, clientName: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <FieldLabel>Issue date</FieldLabel>
              <Input
                type="date"
                value={activeQuote.issueDate}
                onChange={(e) => setQuote({ ...activeQuote, issueDate: e.target.value })}
              />
            </div>
            <div>
              <FieldLabel>Valid until</FieldLabel>
              <Input
                type="date"
                value={activeQuote.validUntil}
                onChange={(e) => setQuote({ ...activeQuote, validUntil: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <FieldLabel>Discount %</FieldLabel>
              <Input
                type="number"
                min={0}
                max={100}
                suffix="%"
                value={activeQuote.discountPercent}
                onChange={(e) =>
                  setQuote({ ...activeQuote, discountPercent: Math.max(0, Number(e.target.value) || 0) })
                }
              />
            </div>
            <div>
              <FieldLabel>Tax %</FieldLabel>
              <Input
                type="number"
                min={0}
                max={100}
                suffix="%"
                value={activeQuote.taxPercent}
                onChange={(e) =>
                  setQuote({ ...activeQuote, taxPercent: Math.max(0, Number(e.target.value) || 0) })
                }
              />
            </div>
            <div>
              <FieldLabel>Deposit %</FieldLabel>
              <Input
                type="number"
                min={0}
                max={100}
                suffix="%"
                value={activeQuote.depositPercent}
                onChange={(e) =>
                  setQuote({ ...activeQuote, depositPercent: Math.max(0, Number(e.target.value) || 0) })
                }
              />
            </div>
          </div>

          {/* Line items */}
          <div className="space-y-2.5 pt-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                Line items
              </span>
              <button
                type="button"
                onClick={addItem}
                className="inline-flex items-center gap-1 text-xs font-medium text-neutral-900 hover:underline dark:text-neutral-100"
              >
                <Plus className="h-3.5 w-3.5" />
                Add item
              </button>
            </div>

            {activeQuote.items.map((item) => (
              <div
                key={item.id}
                className="space-y-2 rounded-lg border border-neutral-200 bg-neutral-50/70 p-3 dark:border-neutral-800 dark:bg-neutral-950/60"
              >
                <div className="flex items-center gap-2">
                  <Input
                    value={item.title}
                    onChange={(e) => updateItem(item.id, { title: e.target.value })}
                    placeholder="Service or item name"
                    className="min-w-0 flex-1"
                  />
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label="Delete item"
                    className="shrink-0 rounded p-1.5 text-neutral-400 hover:text-rose-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <Input
                  value={item.description}
                  onChange={(e) => updateItem(item.id, { description: e.target.value })}
                  placeholder="Short description (optional)"
                  className="min-w-0 text-sm"
                />
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    type="number"
                    min={1}
                    suffix="qty"
                    value={item.qty}
                    onChange={(e) =>
                      updateItem(item.id, { qty: Math.max(1, Number(e.target.value) || 1) })
                    }
                  />
                  <Input
                    type="number"
                    min={0}
                    prefix={symbol}
                    value={item.unitPrice}
                    onChange={(e) =>
                      updateItem(item.id, { unitPrice: Math.max(0, Number(e.target.value) || 0) })
                    }
                  />
                </div>
              </div>
            ))}
          </div>

          <div>
            <FieldLabel>Terms &amp; notes</FieldLabel>
            <textarea
              rows={2}
              value={activeQuote.notes}
              onChange={(e) => setQuote({ ...activeQuote, notes: e.target.value })}
              className="w-full rounded-lg border border-neutral-300 bg-neutral-50/70 px-3 py-2 text-xs text-neutral-950 outline-none focus:border-neutral-900 dark:border-neutral-700 dark:bg-neutral-950/60 dark:text-neutral-100 dark:focus:border-neutral-100"
            />
          </div>
        </Card>

        {/* Right: Print-Ready Proposal Sheet */}
        <div className="lg:col-span-6 xl:col-span-7">
          <QuoteDocumentSheet quote={activeQuote} totals={totals} />
        </div>
      </div>
    </div>
  );
}

export function QuoteDocumentSheet({
  quote,
  totals,
}: {
  quote: ClientQuote;
  totals: ReturnType<typeof calculateQuoteTotals>;
}) {
  return (
    <div className="print-sheet rounded-xl border border-neutral-200 bg-white p-7 text-neutral-950 shadow-xs sm:p-9 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-50">
      {/* Top Bar */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-neutral-200 pb-6 dark:border-neutral-800">
        <div>
          <div className="text-xl font-bold tracking-tight">
            {quote.businessName || "Your Business"}
          </div>
          <div className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
            {quote.businessContact}
          </div>
        </div>
        <div className="text-right">
          <div className="text-xs font-semibold uppercase tracking-widest text-neutral-400">
            Proposal / Quote
          </div>
          <div className="font-mono-nums mt-0.5 text-sm font-semibold">
            {quote.quoteNumber}
          </div>
        </div>
      </div>

      {/* Meta */}
      <div className="mt-6 flex flex-wrap items-start justify-between gap-4 text-xs">
        <div className="min-w-0 flex-1">
          <div className="font-medium uppercase tracking-wider text-neutral-400">Prepared for</div>
          <div className="mt-1 text-sm font-semibold">{quote.clientName || "Valued Client"}</div>
        </div>
        <div className="shrink-0 space-y-1 sm:text-right">
          <div className="whitespace-nowrap">
            <span className="text-neutral-400">Issued: </span>
            <span className="font-medium">{formatQuoteDate(quote.issueDate)}</span>
          </div>
          <div className="whitespace-nowrap">
            <span className="text-neutral-400">Valid until: </span>
            <span className="font-medium">{formatQuoteDate(quote.validUntil)}</span>
          </div>
        </div>
      </div>

      {/* Items Table */}
      <div className="mt-7 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-neutral-200 text-[11px] font-semibold uppercase tracking-wider text-neutral-400 dark:border-neutral-800">
              <th className="pb-2.5">Description</th>
              <th className="w-16 pb-2.5 text-right">Qty</th>
              <th className="w-28 pb-2.5 text-right">Unit price</th>
              <th className="w-28 pb-2.5 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
            {quote.items.map((item) => (
              <tr key={item.id}>
                <td className="py-3 pr-3">
                  <div className="font-medium">{item.title || "Item"}</div>
                  {item.description && (
                    <div className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                      {item.description}
                    </div>
                  )}
                </td>
                <td className="py-3 text-right tabular-nums text-neutral-600 dark:text-neutral-400">
                  {item.qty}
                </td>
                <td className="py-3 text-right tabular-nums text-neutral-600 dark:text-neutral-400">
                  {formatMoney(item.unitPrice, quote.currency)}
                </td>
                <td className="py-3 text-right font-semibold tabular-nums">
                  {formatMoney(item.qty * item.unitPrice, quote.currency)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Totals */}
      <div className="mt-6 flex justify-end border-t border-neutral-200 pt-5 dark:border-neutral-800">
        <div className="w-full max-w-xs space-y-2 text-sm">
          <div className="flex justify-between text-neutral-500 dark:text-neutral-400">
            <span>Subtotal</span>
            <span className="tabular-nums">{formatMoney(totals.subtotal, quote.currency)}</span>
          </div>
          {quote.discountPercent > 0 && (
            <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
              <span>Discount ({quote.discountPercent}%)</span>
              <span className="tabular-nums">
                -{formatMoney(totals.discountAmount, quote.currency)}
              </span>
            </div>
          )}
          {quote.taxPercent > 0 && (
            <div className="flex justify-between text-neutral-500 dark:text-neutral-400">
              <span>Tax ({quote.taxPercent}%)</span>
              <span className="tabular-nums">{formatMoney(totals.taxAmount, quote.currency)}</span>
            </div>
          )}
          <div className="flex justify-between border-t border-neutral-200 pt-2.5 text-base font-bold dark:border-neutral-800">
            <span>Total</span>
            <span className="tabular-nums">{formatMoney(totals.grandTotal, quote.currency)}</span>
          </div>
          {quote.depositPercent > 0 && (
            <div className="mt-2 rounded-lg bg-neutral-100 px-3 py-2 text-xs dark:bg-neutral-950">
              <div className="flex justify-between font-semibold">
                <span>Deposit to book ({quote.depositPercent}%)</span>
                <span className="tabular-nums">
                  {formatMoney(totals.depositDue, quote.currency)}
                </span>
              </div>
              <div className="mt-0.5 flex justify-between text-neutral-500">
                <span>Remaining balance</span>
                <span className="tabular-nums">
                  {formatMoney(totals.balanceDue, quote.currency)}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Notes */}
      {quote.notes && (
        <div className="mt-7 border-t border-neutral-200 pt-4 text-xs text-neutral-500 dark:border-neutral-800 dark:text-neutral-400">
          <div className="font-semibold text-neutral-700 dark:text-neutral-300">
            Notes &amp; Payment Terms
          </div>
          <p className="mt-1 leading-relaxed">{quote.notes}</p>
        </div>
      )}
    </div>
  );
}

export function SharedQuoteViewer({
  quote,
  onExit,
}: {
  quote: ClientQuote;
  onExit: () => void;
}) {
  const totals = useMemo(() => calculateQuoteTotals(quote), [quote]);
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
          Shared client proposal · generated locally with CalcSuite
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-950 px-3.5 py-1.5 text-xs font-medium text-white dark:bg-neutral-100 dark:text-neutral-950"
          >
            <Printer className="h-3.5 w-3.5" />
            Print / Save PDF
          </button>
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-800 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Open CalcSuite
          </button>
        </div>
      </div>
      <QuoteDocumentSheet quote={quote} totals={totals} />
    </div>
  );
}
