import { Flame, RotateCcw, ShieldAlert, ShieldCheck, Target, TrendingUp } from "lucide-react";
import { useMemo, useState } from "react";
import { CURRENCIES, formatMoney } from "../../lib/currency";
import type { CurrencyCode, MonthlySummaryResult } from "../../types/calculator";
import { Card, FieldLabel, Input, StatCard } from "../ui/Primitives";

interface WhatIfSimulatorProps {
  summary: MonthlySummaryResult;
  currency: CurrencyCode;
}

export function WhatIfSimulator({ summary, currency }: WhatIfSimulatorProps) {
  const symbol = CURRENCIES[currency].symbol;

  const [priceDeltaPct, setPriceDeltaPct] = useState(0);
  const [bookingsMultiplier, setBookingsMultiplier] = useState(1);
  const [costInflationPct, setCostInflationPct] = useState(0);
  const [billsDeltaPct, setBillsDeltaPct] = useState(0);
  const [goalMonthlyProfit, setGoalMonthlyProfit] = useState(
    Math.max(50000, Math.round((Math.max(summary.netMonthlyProfit, 25000) * 1.5) / 5000) * 5000)
  );

  const baseBookings = Math.max(1, summary.totalBookingsPerMonth);
  const avgPricePerBooking = summary.totalMonthlyRevenue / baseBookings;
  const avgDirectCostPerBooking = summary.totalMonthlyDirectCost / baseBookings;
  const baseFixed = summary.totalFixedOverhead;

  const sim = useMemo(() => {
    const simPrice = avgPricePerBooking * (1 + priceDeltaPct / 100);
    const simDirect = avgDirectCostPerBooking * (1 + costInflationPct / 100);
    const simFixed = baseFixed * (1 + billsDeltaPct / 100);
    const simBookings = Math.max(0, Math.round(baseBookings * bookingsMultiplier));

    const revenue = simPrice * simBookings;
    const directTotal = simDirect * simBookings;
    const totalCost = directTotal + simFixed;
    const netProfit = revenue - totalCost;
    const marginPct = revenue > 0 ? (netProfit / revenue) * 100 : 0;

    const contributionPerBooking = simPrice - simDirect;
    const breakEvenBookings =
      contributionPerBooking > 0 ? Math.ceil(simFixed / contributionPerBooking) : Infinity;

    return {
      simPrice,
      simDirect,
      simFixed,
      simBookings,
      revenue,
      directTotal,
      totalCost,
      netProfit,
      marginPct,
      contributionPerBooking,
      breakEvenBookings,
      profitDelta: netProfit - summary.netMonthlyProfit,
    };
  }, [
    avgPricePerBooking,
    avgDirectCostPerBooking,
    baseFixed,
    baseBookings,
    priceDeltaPct,
    costInflationPct,
    billsDeltaPct,
    bookingsMultiplier,
    summary.netMonthlyProfit,
  ]);

  // 3-Scenario comparison (Conservative 0.7x, Realistic 1.0x, Peak 1.5x)
  const scenarios = useMemo(() => {
    return [
      { label: "Conservative", tag: "0.7× bookings", mult: 0.7 },
      { label: "Current Plan", tag: "1.0× bookings", mult: 1.0 },
      { label: "Peak Season", tag: "1.5× bookings", mult: 1.5 },
    ].map((sc) => {
      const b = Math.max(1, Math.round(baseBookings * sc.mult));
      const rev = avgPricePerBooking * b;
      const cost = avgDirectCostPerBooking * b + baseFixed;
      const profit = rev - cost;
      const margin = rev > 0 ? (profit / rev) * 100 : 0;
      return { ...sc, bookings: b, rev, cost, profit, margin };
    });
  }, [baseBookings, avgPricePerBooking, avgDirectCostPerBooking, baseFixed]);

  // Reverse Goal Solver
  const goalPaths = useMemo(() => {
    const contrib = avgPricePerBooking - avgDirectCostPerBooking;
    const neededBookingsSamePrice =
      contrib > 0 ? Math.ceil((baseFixed + goalMonthlyProfit) / contrib) : null;

    const neededRevenueSameBookings =
      baseFixed + avgDirectCostPerBooking * baseBookings + goalMonthlyProfit;
    const neededPriceIncreasePct =
      summary.totalMonthlyRevenue > 0
        ? ((neededRevenueSameBookings - summary.totalMonthlyRevenue) /
            summary.totalMonthlyRevenue) *
          100
        : null;

    // Balanced: +10% price, solve for bookings
    const balancedContrib = avgPricePerBooking * 1.1 - avgDirectCostPerBooking;
    const balancedBookings =
      balancedContrib > 0 ? Math.ceil((baseFixed + goalMonthlyProfit) / balancedContrib) : null;

    return {
      neededBookingsSamePrice,
      neededPriceIncreasePct,
      balancedBookings,
    };
  }, [
    avgPricePerBooking,
    avgDirectCostPerBooking,
    baseFixed,
    baseBookings,
    goalMonthlyProfit,
    summary.totalMonthlyRevenue,
  ]);

  // Health badge
  const health =
    sim.netProfit < 0
      ? { label: "Loss Risk", color: "text-rose-600 bg-rose-500/10 border-rose-500/20 dark:text-rose-400", Icon: ShieldAlert }
      : sim.marginPct < 15
        ? { label: "Tight Margin", color: "text-amber-600 bg-amber-500/10 border-amber-500/20 dark:text-amber-400", Icon: ShieldAlert }
        : sim.marginPct < 30
          ? { label: "Healthy", color: "text-emerald-600 bg-emerald-500/10 border-emerald-500/20 dark:text-emerald-400", Icon: ShieldCheck }
          : { label: "Thriving", color: "text-emerald-600 bg-emerald-500/10 border-emerald-500/20 dark:text-emerald-400", Icon: Flame };

  const HealthIcon = health.Icon;

  // SVG Chart Geometry
  const chartW = 600;
  const chartH = 220;
  const padL = 56;
  const padR = 20;
  const padT = 18;
  const padB = 30;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;

  const maxBookingsAxis = Math.max(
    10,
    sim.simBookings + 4,
    Number.isFinite(sim.breakEvenBookings) ? Math.min(sim.breakEvenBookings * 2, baseBookings * 3) : baseBookings * 2
  );
  const maxMoneyAxis = Math.max(
    1000,
    sim.simPrice * maxBookingsAxis,
    sim.simFixed + sim.simDirect * maxBookingsAxis
  );

  const xOf = (b: number) => padL + (b / maxBookingsAxis) * plotW;
  const yOf = (amt: number) => padT + plotH - (amt / maxMoneyAxis) * plotH;

  const bepExact =
    sim.contributionPerBooking > 0 ? sim.simFixed / sim.contributionPerBooking : null;
  const bepVisible = bepExact !== null && bepExact >= 0 && bepExact <= maxBookingsAxis;

  const isModified =
    priceDeltaPct !== 0 ||
    bookingsMultiplier !== 1 ||
    costInflationPct !== 0 ||
    billsDeltaPct !== 0;

  return (
    <div className="min-w-0 space-y-5">
      {/* Header + Health Gauge */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-neutral-950 dark:text-neutral-50">
            What-If Profit Simulator &amp; Goal Solver
          </h2>
          <p className="mt-0.5 text-sm text-neutral-500 dark:text-neutral-400">
            Stress-test price changes, slow months, or supplier inflation without touching your saved data.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${health.color}`}
          >
            <HealthIcon className="h-3.5 w-3.5" />
            {health.label} ({sim.marginPct.toFixed(1)}%)
          </span>

          {isModified && (
            <button
              type="button"
              onClick={() => {
                setPriceDeltaPct(0);
                setBookingsMultiplier(1);
                setCostInflationPct(0);
                setBillsDeltaPct(0);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-100 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Sliders + Interactive SVG Chart */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Controls */}
        <Card className="min-w-0 space-y-4 p-5 lg:col-span-5">
          <SliderControl
            label="Price adjustment"
            valueLabel={`${priceDeltaPct > 0 ? "+" : ""}${priceDeltaPct}%`}
            min={-30}
            max={60}
            step={5}
            value={priceDeltaPct}
            onChange={setPriceDeltaPct}
          />
          <SliderControl
            label="Monthly bookings"
            valueLabel={`${sim.simBookings} / mo (${bookingsMultiplier.toFixed(1)}×)`}
            min={0.3}
            max={2.5}
            step={0.1}
            value={bookingsMultiplier}
            onChange={setBookingsMultiplier}
          />
          <SliderControl
            label="Supplier / direct cost change"
            valueLabel={`${costInflationPct > 0 ? "+" : ""}${costInflationPct}%`}
            min={-20}
            max={40}
            step={5}
            value={costInflationPct}
            onChange={setCostInflationPct}
          />
          <SliderControl
            label="Monthly bills change"
            valueLabel={`${billsDeltaPct > 0 ? "+" : ""}${billsDeltaPct}%`}
            min={-30}
            max={50}
            step={5}
            value={billsDeltaPct}
            onChange={setBillsDeltaPct}
          />
        </Card>

        {/* SVG Break-Even Chart */}
        <Card className="flex min-w-0 flex-col justify-between p-5 lg:col-span-7">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              Break-even curve
            </div>
            <div className="flex items-center gap-4 text-[11px] text-neutral-500 dark:text-neutral-400">
              <span className="flex items-center gap-1.5">
                <span className="h-0.5 w-3.5 bg-emerald-500" />
                Revenue
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-0.5 w-3.5 border-t-2 border-dashed border-neutral-500" />
                Total cost
              </span>
            </div>
          </div>

          <svg
            viewBox={`0 0 ${chartW} ${chartH}`}
            className="w-full overflow-visible"
            role="img"
            aria-label="Break-even revenue versus cost chart"
          >
            {/* Horizontal grid lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((t) => {
              const y = padT + plotH * (1 - t);
              const val = maxMoneyAxis * t;
              return (
                <g key={t}>
                  <line
                    x1={padL}
                    y1={y}
                    x2={chartW - padR}
                    y2={y}
                    className="stroke-neutral-200 dark:stroke-neutral-800"
                    strokeWidth="1"
                  />
                  <text
                    x={padL - 8}
                    y={y + 3}
                    textAnchor="end"
                    className="fill-neutral-400 text-[10px] tabular-nums dark:fill-neutral-500"
                  >
                    {val >= 1000 ? `${symbol}${Math.round(val / 1000)}k` : `${symbol}${Math.round(val)}`}
                  </text>
                </g>
              );
            })}

            {/* Shaded profit wedge after break-even */}
            {bepVisible && bepExact !== null && (
              <polygon
                points={`${xOf(bepExact)},${yOf(sim.simPrice * bepExact)} ${xOf(maxBookingsAxis)},${yOf(
                  sim.simPrice * maxBookingsAxis
                )} ${xOf(maxBookingsAxis)},${yOf(
                  sim.simFixed + sim.simDirect * maxBookingsAxis
                )}`}
                className="fill-emerald-500/10"
              />
            )}

            {/* Total Cost Line */}
            <line
              x1={xOf(0)}
              y1={yOf(sim.simFixed)}
              x2={xOf(maxBookingsAxis)}
              y2={yOf(sim.simFixed + sim.simDirect * maxBookingsAxis)}
              className="stroke-neutral-500 dark:stroke-neutral-400"
              strokeWidth="2"
              strokeDasharray="5 4"
            />

            {/* Revenue Line */}
            <line
              x1={xOf(0)}
              y1={yOf(0)}
              x2={xOf(maxBookingsAxis)}
              y2={yOf(sim.simPrice * maxBookingsAxis)}
              className="stroke-emerald-500"
              strokeWidth="2.5"
            />

            {/* Break-Even Marker */}
            {bepVisible && bepExact !== null && (
              <g>
                <circle
                  cx={xOf(bepExact)}
                  cy={yOf(sim.simPrice * bepExact)}
                  r="4.5"
                  className="fill-white stroke-neutral-950 dark:fill-neutral-950 dark:stroke-neutral-100"
                  strokeWidth="2"
                />
                <text
                  x={xOf(bepExact)}
                  y={Math.max(padT + 10, yOf(sim.simPrice * bepExact) - 10)}
                  textAnchor="middle"
                  className="fill-neutral-700 text-[10px] font-semibold dark:fill-neutral-300"
                >
                  Break-even ({Math.ceil(bepExact)})
                </text>
              </g>
            )}

            {/* Current Simulated Bookings Marker */}
            {sim.simBookings <= maxBookingsAxis && (
              <g>
                <line
                  x1={xOf(sim.simBookings)}
                  y1={padT}
                  x2={xOf(sim.simBookings)}
                  y2={padT + plotH}
                  className="stroke-neutral-950/30 dark:stroke-neutral-100/30"
                  strokeWidth="1"
                  strokeDasharray="2 2"
                />
                <circle
                  cx={xOf(sim.simBookings)}
                  cy={yOf(sim.revenue)}
                  r="5"
                  className="fill-emerald-500 stroke-white dark:stroke-neutral-950"
                  strokeWidth="2"
                />
              </g>
            )}

            {/* X-axis labels */}
            <text
              x={padL}
              y={chartH - 8}
              className="fill-neutral-400 text-[10px] dark:fill-neutral-500"
            >
              0 bookings
            </text>
            <text
              x={chartW - padR}
              y={chartH - 8}
              textAnchor="end"
              className="fill-neutral-400 text-[10px] dark:fill-neutral-500"
            >
              {Math.round(maxBookingsAxis)} bookings / mo
            </text>
          </svg>
        </Card>
      </div>

      {/* Live Simulated KPIs */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Simulated revenue"
          value={formatMoney(sim.revenue, currency)}
          subtext={`${sim.simBookings} bookings @ avg ${formatMoney(sim.simPrice, currency)}`}
        />
        <StatCard
          label="Simulated net profit"
          value={formatMoney(sim.netProfit, currency)}
          subtext={
            isModified
              ? `${formatMoney(sim.profitDelta, currency, { showSign: true })} vs current plan`
              : "Baseline projection"
          }
          tone={sim.netProfit >= 0 ? "positive" : "negative"}
        />
        <StatCard
          label="Break-even point"
          value={
            Number.isFinite(sim.breakEvenBookings)
              ? `${sim.breakEvenBookings} bookings`
              : "Unprofitable"
          }
          subtext="Minimum/mo to cover all costs"
        />
        <StatCard
          label="Profit per booking"
          value={formatMoney(sim.contributionPerBooking, currency)}
          subtext="Contribution margin before bills"
          tone={sim.contributionPerBooking >= 0 ? "positive" : "negative"}
        />
      </div>

      {/* 3-Scenario Comparison */}
      <div>
        <h3 className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
          <TrendingUp className="h-3.5 w-3.5" />
          Side-by-side scenarios
        </h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {scenarios.map((sc) => (
            <Card
              key={sc.label}
              className={`p-4 ${
                sc.mult === 1
                  ? "ring-1 ring-neutral-950 dark:ring-neutral-100"
                  : ""
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-neutral-950 dark:text-neutral-50">
                  {sc.label}
                </span>
                <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
                  {sc.bookings} bookings
                </span>
              </div>
              <div
                className={`mt-2 text-xl font-bold tabular-nums ${
                  sc.profit >= 0
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-rose-600 dark:text-rose-400"
                }`}
              >
                {formatMoney(sc.profit, currency)}
                <span className="ml-1 text-xs font-normal text-neutral-500">/mo net</span>
              </div>
              <div className="mt-1.5 flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400">
                <span>Rev: {formatMoney(sc.rev, currency)}</span>
                <span className="tabular-nums">{sc.margin.toFixed(1)}% margin</span>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Reverse Goal Solver */}
      <Card className="p-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-1.5 text-sm font-semibold text-neutral-950 dark:text-neutral-50">
              <Target className="h-4 w-4" />
              Reverse Goal Solver
            </div>
            <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
              Enter your dream monthly net profit and see 3 exact ways to reach it.
            </p>
          </div>
          <div className="w-52">
            <FieldLabel>Target monthly net profit</FieldLabel>
            <Input
              type="number"
              min={0}
              step={5000}
              prefix={symbol}
              value={goalMonthlyProfit}
              onChange={(e) => setGoalMonthlyProfit(Math.max(0, Number(e.target.value) || 0))}
              className="tabular-nums"
            />
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-neutral-200 bg-neutral-50/70 p-3.5 dark:border-neutral-800 dark:bg-neutral-950/60">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
              Path A · Volume
            </div>
            <div className="mt-1 text-lg font-bold tabular-nums text-neutral-950 dark:text-neutral-50">
              {goalPaths.neededBookingsSamePrice !== null
                ? `${goalPaths.neededBookingsSamePrice} bookings / mo`
                : "Increase prices first"}
            </div>
            <div className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
              Keep current prices unchanged
            </div>
          </div>

          <div className="rounded-lg border border-neutral-200 bg-neutral-50/70 p-3.5 dark:border-neutral-800 dark:bg-neutral-950/60">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
              Path B · Pricing
            </div>
            <div className="mt-1 text-lg font-bold tabular-nums text-neutral-950 dark:text-neutral-50">
              {goalPaths.neededPriceIncreasePct !== null
                ? `${goalPaths.neededPriceIncreasePct >= 0 ? "+" : ""}${goalPaths.neededPriceIncreasePct.toFixed(1)}% prices`
                : "Add services first"}
            </div>
            <div className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
              Keep {baseBookings} bookings / mo
            </div>
          </div>

          <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-3.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Path C · Balanced
            </div>
            <div className="mt-1 text-lg font-bold tabular-nums text-neutral-950 dark:text-neutral-50">
              +10% price &amp;{" "}
              {goalPaths.balancedBookings !== null
                ? `${goalPaths.balancedBookings} bookings`
                : "—"}
            </div>
            <div className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
              Smallest bump in both price &amp; volume
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}

function SliderControl({
  label,
  valueLabel,
  min,
  max,
  step,
  value,
  onChange,
}: {
  label: string;
  valueLabel: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-xs">
        <span className="font-medium text-neutral-700 dark:text-neutral-300">{label}</span>
        <span className="font-mono-nums font-semibold text-neutral-950 dark:text-neutral-50">
          {valueLabel}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-neutral-200 accent-neutral-950 dark:bg-neutral-800 dark:accent-neutral-100"
      />
    </div>
  );
}
