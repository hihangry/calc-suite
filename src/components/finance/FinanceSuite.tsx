import { Check, Copy, Landmark, Receipt, TrendingUp } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  convertAmount,
  CURRENCIES,
  DEFAULT_USD_RATES,
  formatMoney,
  type ExchangeRates,
} from "../../lib/currency";
import {
  calculateCompoundInterest,
  calculateLoan,
  calculateTipSplit,
} from "../../lib/financeMath";
import type { CurrencyCode } from "../../types/calculator";
import { Card, FieldLabel, HeroLedger, Input, RangeSlider, Select } from "../ui/Primitives";

export type FinanceTab = "loan" | "compound" | "tip";

const TABS: { key: FinanceTab; label: string; subtitle: string; icon: typeof Landmark }[] = [
  {
    key: "loan",
    label: "Loan & Mortgage",
    subtitle: "Monthly payment, interest saved, and yearly payoff",
    icon: Landmark,
  },
  {
    key: "compound",
    label: "Savings & Growth",
    subtitle: "See how your savings grow over time",
    icon: TrendingUp,
  },
  {
    key: "tip",
    label: "Tip & Bill Split",
    subtitle: "Tax, tip presets, per-person rounding, and copyable split",
    icon: Receipt,
  },
];

export function FinanceSuite({
  currency,
  rates = DEFAULT_USD_RATES,
  activeTab,
  onTabChange,
}: {
  currency: CurrencyCode;
  rates?: ExchangeRates;
  activeTab: FinanceTab;
  onTabChange: (tab: FinanceTab) => void;
}) {
  const activeMeta = TABS.find((t) => t.key === activeTab) ?? TABS[0];

  return (
    <div className="space-y-6">
      {/* Document Header */}
      <div className="border-b border-[var(--border-subtle)] pb-5">
        <h1 className="text-xl font-semibold tracking-tight text-[var(--ink-primary)] sm:text-2xl">
          {activeMeta.label}
        </h1>
        <p className="mt-1 text-sm text-[var(--ink-muted)]">{activeMeta.subtitle}</p>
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

      {activeTab === "loan" && <LoanCalculator currency={currency} rates={rates} />}
      {activeTab === "compound" && <CompoundCalculator currency={currency} rates={rates} />}
      {activeTab === "tip" && <TipSplitCalculator currency={currency} rates={rates} />}
    </div>
  );
}

function LoanCalculator({
  currency,
  rates,
}: {
  currency: CurrencyCode;
  rates: ExchangeRates;
}) {
  const symbol = CURRENCIES[currency].symbol;
  const [principal, setPrincipal] = useState(() =>
    convertAmount(1500000, "PHP", currency, rates)
  );
  const [rate, setRate] = useState(7.5);
  const [years, setYears] = useState(15);
  const [extra, setExtra] = useState(0);
  const prevCurrency = useRef(currency);

  useEffect(() => {
    if (prevCurrency.current === currency) return;
    const from = prevCurrency.current;
    prevCurrency.current = currency;
    setPrincipal((v) => convertAmount(v, from, currency, rates));
    setExtra((v) => convertAmount(v, from, currency, rates));
  }, [currency, rates]);

  const result = useMemo(
    () =>
      calculateLoan({
        principal,
        annualRatePercent: rate,
        termYears: years,
        extraMonthlyPayment: extra,
      }),
    [principal, rate, years, extra]
  );

  const principalShare =
    result.totalPaid > 0 ? Math.min(100, (principal / result.totalPaid) * 100) : 100;

  return (
    <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[1fr_360px]">
      <div className="space-y-6">
        <Card className="p-6 space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <FieldLabel>Loan amount</FieldLabel>
              <Input
                type="number"
                min={0}
                prefix={symbol}
                value={principal}
                onChange={(e) => setPrincipal(Math.max(0, Number(e.target.value) || 0))}
              />
            </div>
            <div>
              <FieldLabel hint="optional">Extra monthly payment</FieldLabel>
              <Input
                type="number"
                min={0}
                prefix={symbol}
                value={extra}
                onChange={(e) => setExtra(Math.max(0, Number(e.target.value) || 0))}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3">
              <RangeSlider
                label="Annual interest rate"
                valueDisplay={`${rate.toFixed(1)}%`}
                min={0}
                max={24}
                step={0.1}
                value={Math.min(24, rate)}
                onChange={setRate}
              />
            </div>
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3">
              <RangeSlider
                label="Loan term"
                valueDisplay={`${years} yrs`}
                min={1}
                max={35}
                step={1}
                value={Math.min(35, years)}
                onChange={setYears}
              />
            </div>
          </div>
        </Card>

        {/* Year-by-Year Payoff Table */}
        <Card className="overflow-hidden">
          <div className="border-b border-[var(--border-subtle)] px-6 py-3.5 text-sm font-semibold text-[var(--ink-primary)]">
            Year-by-year payoff breakdown
          </div>
          <div className="max-h-80 overflow-y-auto">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 bg-[var(--bg-canvas)]">
                <tr className="border-b border-[var(--border-subtle)] text-xs font-medium text-[var(--ink-muted)]">
                  <th className="px-6 py-2.5">Year</th>
                  <th className="px-3 py-2.5 text-right">Principal paid</th>
                  <th className="px-3 py-2.5 text-right">Interest paid</th>
                  <th className="px-6 py-2.5 text-right">Ending balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {result.yearlySchedule.map((row) => (
                  <tr key={row.year} className="hover:bg-[var(--bg-canvas)]/60">
                    <td className="font-mono-nums px-6 py-2.5 text-[var(--ink-secondary)]">
                      Year {row.year}
                    </td>
                    <td className="font-mono-nums px-3 py-2.5 text-right text-[var(--ink-primary)]">
                      {formatMoney(row.principalPaid, currency)}
                    </td>
                    <td className="font-mono-nums px-3 py-2.5 text-right text-[var(--ink-secondary)]">
                      {formatMoney(row.interestPaid, currency)}
                    </td>
                    <td className="font-mono-nums px-6 py-2.5 text-right font-medium text-[var(--ink-primary)]">
                      {formatMoney(row.endingBalance, currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Right Sticky Ledger */}
      <aside className="xl:sticky xl:top-8">
        <HeroLedger
          label="Monthly payment"
          value={formatMoney(result.totalMonthlyPayment, currency)}
          subtext={
            extra > 0
              ? `Base ${formatMoney(result.baseMonthlyPayment, currency)} + ${formatMoney(extra, currency)} extra`
              : `${result.monthsToPayoff} monthly payments (${(result.monthsToPayoff / 12).toFixed(1)} yrs)`
          }
          tone={result.interestSaved > 0 ? "positive" : "accent"}
          rows={[
            { label: "Total interest", value: formatMoney(result.totalInterest, currency) },
            ...(result.interestSaved > 0
              ? [
                  {
                    label: "Interest saved",
                    value: formatMoney(result.interestSaved, currency),
                    tone: "positive" as const,
                    bold: true,
                  },
                ]
              : []),
            {
              label: "Total paid",
              value: formatMoney(result.totalPaid, currency),
              bold: true,
            },
            {
              label: "Payoff timeline",
              value:
                result.monthsSaved > 0
                  ? `${(result.monthsToPayoff / 12).toFixed(1)} yrs (${result.monthsSaved} mo faster)`
                  : `${(result.monthsToPayoff / 12).toFixed(1)} yrs`,
            },
          ]}
        >
          <div>
            <div className="mb-1.5 flex justify-between text-xs text-[var(--ink-secondary)]">
              <span>Principal vs. Interest</span>
              <span className="font-mono-nums">{principalShare.toFixed(0)}% principal</span>
            </div>
            <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
              <div
                style={{ width: `${principalShare}%` }}
                className="bg-[var(--accent)]"
              />
              <div
                style={{ width: `${100 - principalShare}%` }}
                className="bg-slate-400 dark:bg-slate-600"
              />
            </div>
          </div>
        </HeroLedger>
      </aside>
    </div>
  );
}

function CompoundCalculator({
  currency,
  rates,
}: {
  currency: CurrencyCode;
  rates: ExchangeRates;
}) {
  const symbol = CURRENCIES[currency].symbol;
  const [initial, setInitial] = useState(() =>
    convertAmount(50000, "PHP", currency, rates)
  );
  const [monthly, setMonthly] = useState(() =>
    convertAmount(5000, "PHP", currency, rates)
  );
  const [rate, setRate] = useState(8);
  const [years, setYears] = useState(10);
  const [freq, setFreq] = useState(12);
  const prevCurrency = useRef(currency);

  useEffect(() => {
    if (prevCurrency.current === currency) return;
    const from = prevCurrency.current;
    prevCurrency.current = currency;
    setInitial((v) => convertAmount(v, from, currency, rates));
    setMonthly((v) => convertAmount(v, from, currency, rates));
  }, [currency, rates]);

  const result = useMemo(
    () =>
      calculateCompoundInterest({
        initialAmount: initial,
        monthlyContribution: monthly,
        annualRatePercent: rate,
        years,
        compoundsPerYear: freq,
      }),
    [initial, monthly, rate, years, freq]
  );

  const maxBalance = Math.max(1, result.finalBalance);
  const contribShare = (result.totalContributed / maxBalance) * 100;
  const interestShare = 100 - contribShare;

  return (
    <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[1fr_360px]">
      <div className="space-y-6">
        <Card className="p-6 space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <FieldLabel>Starting amount</FieldLabel>
              <Input
                type="number"
                min={0}
                prefix={symbol}
                value={initial}
                onChange={(e) => setInitial(Math.max(0, Number(e.target.value) || 0))}
              />
            </div>
            <div>
              <FieldLabel>Monthly savings</FieldLabel>
              <Input
                type="number"
                min={0}
                prefix={symbol}
                value={monthly}
                onChange={(e) => setMonthly(Math.max(0, Number(e.target.value) || 0))}
              />
            </div>
            <div>
              <FieldLabel>Interest added</FieldLabel>
              <Select value={freq} onChange={(e) => setFreq(Number(e.target.value))}>
                <option value={12}>Monthly</option>
                <option value={4}>Quarterly</option>
                <option value={1}>Annually</option>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3">
              <RangeSlider
                label="Annual return"
                valueDisplay={`${rate.toFixed(1)}%`}
                min={0}
                max={20}
                step={0.5}
                value={Math.min(20, rate)}
                onChange={setRate}
              />
            </div>
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3">
              <RangeSlider
                label="Years to grow"
                valueDisplay={`${years} yrs`}
                min={1}
                max={40}
                step={1}
                value={Math.min(40, years)}
                onChange={setYears}
              />
            </div>
          </div>
        </Card>

        {/* Growth over time */}
        <Card className="p-6">
          <div className="mb-4 flex items-center justify-between text-xs font-medium text-[var(--ink-secondary)]">
            <span className="text-sm font-semibold text-[var(--ink-primary)]">
              Growth over time
            </span>
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-slate-800 dark:bg-slate-300" />
                Contributed
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-emerald-500" />
                Interest
              </span>
            </div>
          </div>

          <div className="space-y-2.5">
            {result.yearlyGrowth.map((row) => {
              const contribW = (row.contributed / maxBalance) * 100;
              const interestW = (row.interestEarned / maxBalance) * 100;
              return (
                <div key={row.year} className="flex items-center gap-3 text-xs">
                  <span className="font-mono-nums w-12 shrink-0 text-[var(--ink-muted)]">
                    Yr {row.year}
                  </span>
                  <div className="flex h-2.5 flex-1 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                    <div
                      style={{ width: `${contribW}%` }}
                      className="bg-slate-800 dark:bg-slate-300"
                    />
                    <div style={{ width: `${interestW}%` }} className="bg-emerald-500" />
                  </div>
                  <span className="font-mono-nums w-28 shrink-0 text-right font-medium text-[var(--ink-primary)]">
                    {formatMoney(row.balance, currency)}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      <aside className="xl:sticky xl:top-8">
        <HeroLedger
          label={`Total after ${years} years`}
          value={formatMoney(result.finalBalance, currency)}
          subtext={`+${formatMoney(result.totalInterest, currency)} compounded interest (${interestShare.toFixed(0)}%)`}
          tone="positive"
          rows={[
            {
              label: "Total contributed",
              value: formatMoney(result.totalContributed, currency),
            },
            {
              label: "Interest earned",
              value: formatMoney(result.totalInterest, currency),
              tone: "positive",
              bold: true,
            },
            {
              label: "Growth multiple",
              value: `${(result.finalBalance / Math.max(1, result.totalContributed)).toFixed(2)}×`,
            },
          ]}
        >
          <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
            <div
              style={{ width: `${contribShare}%` }}
              className="bg-slate-800 dark:bg-slate-300"
            />
            <div style={{ width: `${interestShare}%` }} className="bg-emerald-500" />
          </div>
        </HeroLedger>
      </aside>
    </div>
  );
}

const TIP_PRESETS = [0, 10, 12, 15, 18, 20];

function TipSplitCalculator({
  currency,
  rates,
}: {
  currency: CurrencyCode;
  rates: ExchangeRates;
}) {
  const symbol = CURRENCIES[currency].symbol;
  const [subtotal, setSubtotal] = useState(() =>
    convertAmount(2400, "PHP", currency, rates)
  );
  const [taxPercent, setTaxPercent] = useState(12);
  const [tipPercent, setTipPercent] = useState(10);
  const [people, setPeople] = useState(4);
  const [roundUp, setRoundUp] = useState(true);
  const [copied, setCopied] = useState(false);
  const prevCurrency = useRef(currency);

  useEffect(() => {
    if (prevCurrency.current === currency) return;
    const from = prevCurrency.current;
    prevCurrency.current = currency;
    setSubtotal((v) => convertAmount(v, from, currency, rates));
  }, [currency, rates]);

  const result = useMemo(
    () =>
      calculateTipSplit({
        subtotal,
        taxPercent,
        tipPercent,
        people,
        roundUpPerPerson: roundUp,
      }),
    [subtotal, taxPercent, tipPercent, people, roundUp]
  );

  const copySummary = async () => {
    const text = `Bill Split (${people} people): ${formatMoney(
      result.perPersonFinal,
      currency
    )} each (Total: ${formatMoney(result.grandTotal, currency)}, incl. ${taxPercent}% tax & ${tipPercent}% tip)`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[1fr_360px]">
      <Card className="p-6 space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <FieldLabel>Bill subtotal</FieldLabel>
            <Input
              type="number"
              min={0}
              prefix={symbol}
              value={subtotal}
              onChange={(e) => setSubtotal(Math.max(0, Number(e.target.value) || 0))}
            />
          </div>
          <div>
            <FieldLabel>Split between</FieldLabel>
            <Input
              type="number"
              min={1}
              suffix="people"
              value={people}
              onChange={(e) => setPeople(Math.max(1, Math.round(Number(e.target.value) || 1)))}
            />
          </div>
          <div>
            <FieldLabel>Tax / service charge</FieldLabel>
            <Input
              type="number"
              min={0}
              suffix="%"
              value={taxPercent}
              onChange={(e) => setTaxPercent(Math.max(0, Number(e.target.value) || 0))}
            />
          </div>
          <div>
            <FieldLabel>Tip %</FieldLabel>
            <Input
              type="number"
              min={0}
              suffix="%"
              value={tipPercent}
              onChange={(e) => setTipPercent(Math.max(0, Number(e.target.value) || 0))}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {TIP_PRESETS.map((pct) => (
              <button
                key={pct}
                type="button"
                onClick={() => setTipPercent(pct)}
                className={`font-mono-nums rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                  tipPercent === pct
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-ink)] font-semibold"
                    : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]"
                }`}
              >
                {pct}%
              </button>
            ))}
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-xs text-[var(--ink-secondary)]">
            <input
              type="checkbox"
              checked={roundUp}
              onChange={(e) => setRoundUp(e.target.checked)}
              className="h-4 w-4 rounded border-[var(--border-strong)] accent-[var(--accent)]"
            />
            Round up per person
          </label>
        </div>
      </Card>

      <aside className="xl:sticky xl:top-8">
        <HeroLedger
          label="Each person pays"
          value={formatMoney(
            result.perPersonFinal,
            currency,
            roundUp ? undefined : { decimals: 2 }
          )}
          subtext={
            roundUp && result.perPersonFinal !== result.perPersonExact
              ? `Exact: ${formatMoney(result.perPersonExact, currency, { decimals: 2 })} · split ${people} ways`
              : `Split evenly across ${people} ${people === 1 ? "person" : "people"}`
          }
          tone="positive"
          rows={[
            { label: "Subtotal", value: formatMoney(subtotal, currency) },
            { label: `Tax (${taxPercent}%)`, value: formatMoney(result.taxAmount, currency) },
            { label: `Tip (${tipPercent}%)`, value: formatMoney(result.tipAmount, currency) },
            { label: "Grand total", value: formatMoney(result.grandTotal, currency), bold: true },
          ]}
          footer={
            <button
              type="button"
              onClick={copySummary}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied split summary" : "Copy split summary"}
            </button>
          }
        />
      </aside>
    </div>
  );
}
