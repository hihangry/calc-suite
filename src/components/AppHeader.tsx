import {
  Briefcase,
  Calculator,
  Check,
  ChevronUp,
  Compass,
  FileText,
  Menu,
  Moon,
  RefreshCw,
  Sparkles,
  Sun,
  Wallet,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage";
import {
  CURRENCIES,
  CURRENCY_LIST,
  getExchangeRate,
  type ExchangeRates,
} from "../lib/currency";
import type {
  AppSection,
  CurrencyCode,
  ThemeMode,
  WorkspaceMode,
} from "../types/calculator";

export interface SidebarSubItem {
  key: string;
  label: string;
  prefix?: string;
}

interface AppHeaderProps {
  mode: WorkspaceMode;
  onModeChange: (mode: WorkspaceMode) => void;
  section: AppSection;
  onSectionChange: (section: AppSection) => void;
  currency: CurrencyCode;
  onCurrencyChange: (currency: CurrencyCode) => void;
  rates: ExchangeRates;
  rateSource: "live" | "fallback";
  isRefreshingRates: boolean;
  onRefreshRates: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  largeText: boolean;
  onToggleLargeText: () => void;
  subItems?: SidebarSubItem[];
  activeSubItem?: string;
  onSubItemChange?: (key: string) => void;
}

const NAV_ITEMS: { key: AppSection; label: string; icon: typeof Briefcase }[] = [
  { key: "home", label: "Overview", icon: Compass },
  { key: "service", label: "Service Pricing", icon: Briefcase },
  { key: "finance", label: "Finance", icon: Wallet },
  { key: "scratchpad", label: "Scratchpad", icon: Sparkles },
  { key: "quote", label: "Quote Builder", icon: FileText },
];

export function AppHeader({
  mode,
  onModeChange,
  section,
  onSectionChange,
  currency,
  onCurrencyChange,
  rates,
  rateSource,
  isRefreshingRates,
  onRefreshRates,
  theme,
  onToggleTheme,
  largeText,
  onToggleLargeText,
  subItems,
  activeSubItem,
  onSubItemChange,
}: AppHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [currencyMenuOpen, setCurrencyMenuOpen] = useState(false);
  const [compareMenuOpen, setCompareMenuOpen] = useState(false);
  const [compareCurrency, setCompareCurrency] = useLocalStorage<CurrencyCode>(
    "calcsuite:fx-compare:v1",
    currency === "USD" ? "PHP" : "USD"
  );
  const currencyMenuRef = useRef<HTMLDivElement>(null);
  const compareMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (compareCurrency === currency) {
      setCompareCurrency(currency === "USD" ? "PHP" : "USD");
    }
  }, [currency, compareCurrency]);

  useEffect(() => {
    if (!currencyMenuOpen && !compareMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        currencyMenuRef.current &&
        !currencyMenuRef.current.contains(e.target as Node)
      ) {
        setCurrencyMenuOpen(false);
      }
      if (
        compareMenuRef.current &&
        !compareMenuRef.current.contains(e.target as Node)
      ) {
        setCompareMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [currencyMenuOpen, compareMenuOpen]);

  const compareRate = getExchangeRate(currency, compareCurrency, rates);
  const formattedCompareRate =
    compareRate < 1
      ? compareRate.toFixed(4)
      : compareRate >= 100
        ? compareRate.toFixed(2)
        : compareRate.toFixed(2);

  const railContent = (
    <div className="flex h-full flex-col justify-between p-5">
      <div className="space-y-7">
        {/* Brand */}
        <div className="space-y-4 border-b border-[var(--border-subtle)] pb-5">
          <div className="flex items-center justify-between px-2">
            <button
              type="button"
              onClick={() => {
                onSectionChange("home");
                setMobileOpen(false);
              }}
              className="flex items-center gap-3 text-left"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent)] text-white shadow-xs">
                <Calculator className="h-5 w-5" />
              </div>
              <div>
                <div className="font-display text-lg font-semibold tracking-tight text-[var(--ink-primary)]">
                  CalcSuite
                </div>
                <div className="text-xs leading-tight text-[var(--ink-muted)]">
                  Financial Workbench
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation"
              className="rounded-lg p-1.5 text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)] lg:hidden"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Segmented Business | Freelancer Mode Toggle */}
          <div
            role="group"
            aria-label="Workspace mode"
            className="grid grid-cols-2 gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-1"
          >
            {(["business", "freelancer"] as const).map((m) => {
              const active = mode === m;
              return (
                <button
                  key={m}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onModeChange(m)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? "bg-[var(--accent)] text-white shadow-xs"
                      : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  {m === "business" ? "Business" : "Freelancer"}
                </button>
              );
            })}
          </div>
        </div>

        {/* Primary Modules */}
        <nav aria-label="Calculator modules" className="space-y-1.5">
          {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
            const active = section === key;
            const displayLabel =
              key === "service"
                ? mode === "freelancer"
                  ? "Freelancer Pricing"
                  : "Business Pricing"
                : label;
            return (
              <div key={key}>
                <button
                  type="button"
                  onClick={() => {
                    onSectionChange(key);
                    setMobileOpen(false);
                  }}
                  aria-current={active ? "page" : undefined}
                  className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-[15px] font-medium transition-colors ${
                    active
                      ? "bg-[var(--accent-soft)] font-semibold text-[var(--accent-ink)]"
                      : "text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  <Icon className="h-[18px] w-[18px] shrink-0" />
                  <span>{displayLabel}</span>
                </button>

                {/* Contextual Sub-steps nested cleanly under active module */}
                {active && subItems && subItems.length > 0 && onSubItemChange && (
                  <div className="mt-1.5 ml-4 space-y-1 border-l border-[var(--border-strong)] py-1 pl-3.5">
                    {subItems.map((sub) => {
                      const isSubActive = activeSubItem === sub.key;
                      return (
                        <button
                          key={sub.key}
                          type="button"
                          onClick={() => {
                            onSubItemChange(sub.key);
                            setMobileOpen(false);
                          }}
                          className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[13px] transition-colors ${
                            isSubActive
                              ? "bg-[var(--accent-soft)]/75 font-semibold text-[var(--accent-ink)]"
                              : "font-medium text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
                          }`}
                        >
                          {sub.prefix && (
                            <span className="font-mono-nums text-xs opacity-70">
                              {sub.prefix}
                            </span>
                          )}
                          <span className="truncate">{sub.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </div>

      {/* Footer: Currency + Live FX Rate + Theme */}
      <div className="space-y-3 border-t border-[var(--border-subtle)] pt-4">
        <div className="flex items-center gap-2">
          <div ref={currencyMenuRef} className="relative flex-1">
            <button
              type="button"
              aria-label="Currency"
              aria-expanded={currencyMenuOpen}
              onClick={() => setCurrencyMenuOpen((v) => !v)}
              className="flex w-full items-center justify-between rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--accent)]"
            >
              <span>{CURRENCIES[currency].label}</span>
              <ChevronUp
                className={`h-4 w-4 text-[var(--ink-muted)] transition-transform ${
                  currencyMenuOpen ? "" : "rotate-180"
                }`}
              />
            </button>

            {currencyMenuOpen && (
              <div className="absolute bottom-full left-0 z-40 mb-1.5 w-60 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-1.5 shadow-xl">
                {CURRENCY_LIST.map((c) => {
                  const selected = c.code === currency;
                  const relRate = getExchangeRate(currency, c.code, rates);
                  return (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => {
                        onCurrencyChange(c.code);
                        setCurrencyMenuOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition-colors ${
                        selected
                          ? "bg-[var(--accent-soft)] font-semibold text-[var(--accent-ink)]"
                          : "text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        {selected ? (
                          <Check className="h-3.5 w-3.5 shrink-0" />
                        ) : (
                          <span className="h-3.5 w-3.5 shrink-0" />
                        )}
                        {c.label}
                      </span>
                      <span className="font-mono-nums text-xs text-[var(--ink-muted)]">
                        {selected
                          ? "Active"
                          : `${c.symbol}${relRate < 1 ? relRate.toFixed(3) : relRate.toFixed(2)}`}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleLargeText}
            aria-pressed={largeText}
            aria-label={largeText ? "Switch to normal text size" : "Switch to larger text size"}
            title={largeText ? "Large text on (click for normal)" : "Enlarge text for easier reading"}
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border text-xs font-bold transition-colors ${
              largeText
                ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                : "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
            }`}
          >
            A+
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
          >
            {theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>
        </div>

        <div className="flex items-center justify-between gap-1 px-1 text-xs text-[var(--ink-muted)]">
          <div ref={compareMenuRef} className="relative flex items-center gap-1.5">
            <span
              className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                rateSource === "live" ? "bg-[var(--accent)]" : "bg-[var(--ink-muted)]"
              }`}
            />
            <span className="font-mono-nums">1 {currency} =</span>
            <button
              type="button"
              onClick={() => setCompareMenuOpen((v) => !v)}
              aria-label="Choose comparison currency"
              title="Pick currency to compare against"
              className="font-mono-nums inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--accent)]"
            >
              <span>
                {CURRENCIES[compareCurrency].symbol}
                {formattedCompareRate}
              </span>
              <span className="text-[10px] text-[var(--ink-muted)]">{compareCurrency}</span>
            </button>

            {compareMenuOpen && (
              <div className="absolute bottom-full left-0 z-40 mb-1.5 w-48 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-1.5 shadow-xl">
                <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                  Compare 1 {currency} to
                </div>
                {CURRENCY_LIST.filter((c) => c.code !== currency).map((c) => {
                  const selected = c.code === compareCurrency;
                  const r = getExchangeRate(currency, c.code, rates);
                  return (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => {
                        setCompareCurrency(c.code);
                        setCompareMenuOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-xs transition-colors ${
                        selected
                          ? "bg-[var(--accent-soft)] font-semibold text-[var(--accent-ink)]"
                          : "text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
                      }`}
                    >
                      <span>{c.label}</span>
                      <span className="font-mono-nums text-[11px] text-[var(--ink-muted)]">
                        {c.symbol}
                        {r < 1 ? r.toFixed(4) : r.toFixed(2)}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={onRefreshRates}
            title={rateSource === "live" ? "Live FX rate (click to refresh)" : "Reference rate (click to fetch live)"}
            aria-label="Refresh exchange rates"
            className="rounded p-1 text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
          >
            <RefreshCw className={`h-3 w-3 ${isRefreshingRates ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Top Bar */}
      <header className="no-print sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-rail)]/95 px-4 backdrop-blur-xs lg:hidden">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
          >
            <Menu className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onSectionChange("home")}
            className="flex items-center gap-2"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[var(--accent)] text-white">
              <Calculator className="h-3.5 w-3.5" />
            </div>
            <span className="font-display text-sm font-semibold tracking-tight text-[var(--ink-primary)]">
              CalcSuite
            </span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <select
            aria-label="Currency"
            value={currency}
            onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
            className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2 py-1 text-xs font-medium text-[var(--ink-primary)]"
          >
            {CURRENCY_LIST.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={onToggleLargeText}
            aria-pressed={largeText}
            aria-label={largeText ? "Switch to normal text size" : "Switch to larger text size"}
            className={`flex h-8 w-8 items-center justify-center rounded-lg border text-xs font-bold ${
              largeText
                ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                : "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]"
            }`}
          >
            A+
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]"
          >
            {theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-stone-950/45 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 h-full w-72 border-r border-[var(--border-subtle)] bg-[var(--bg-rail)] shadow-xl">
            {railContent}
          </aside>
        </div>
      )}

      {/* Desktop Persistent Left Rail */}
      <aside className="no-print hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-72 lg:border-r lg:border-[var(--border-subtle)] lg:bg-[var(--bg-rail)]">
        {railContent}
      </aside>
    </>
  );
}
