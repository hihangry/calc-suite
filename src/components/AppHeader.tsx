import {
  Briefcase,
  Check,
  ChevronDown,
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
import { BrandLogo } from "./ui/BrandLogo";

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
    if (!mobileOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen]);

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
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setCurrencyMenuOpen(false);
        setCompareMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [currencyMenuOpen, compareMenuOpen]);

  const compareRate = getExchangeRate(currency, compareCurrency, rates);
  const formattedCompareRate =
    compareRate < 1
      ? compareRate.toFixed(4)
      : compareRate >= 100
        ? compareRate.toFixed(2)
        : compareRate.toFixed(2);

  const railContent = (
    <div className="flex h-full flex-col justify-between overflow-y-auto p-5">
      <div className="space-y-6">
        {/* Brand */}
        <div className="space-y-4 border-b border-[var(--border-subtle)] pb-5">
          <div className="flex items-center justify-between gap-2 px-1">
            <button
              type="button"
              onClick={() => {
                onSectionChange("home");
                setMobileOpen(false);
              }}
              className="group flex min-h-11 items-center gap-3 rounded-xl px-1.5 py-1 text-left transition-colors hover:bg-[var(--bg-subtle)]/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              <BrandLogo variant={1} size={30} className="shrink-0" />
              <div>
                <div className="font-display text-[17px] font-semibold leading-tight tracking-tight text-[var(--ink-primary)]">
                  CalcSuite
                </div>
                <div className="text-[11px] font-medium tracking-[0.02em] text-[var(--ink-muted)]">
                  Financial Workbench
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] lg:hidden"
            >
              <X className="h-5 w-5" aria-hidden="true" />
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
                  className={`min-h-9 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--accent)] ${
                    active
                      ? "bg-[var(--accent)] text-white shadow-xs"
                      : "text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]/70 hover:text-[var(--ink-primary)]"
                  }`}
                >
                  {m === "business" ? "Business" : "Freelancer"}
                </button>
              );
            })}
          </div>
        </div>

        {/* Primary Modules */}
        <nav aria-label="Calculator modules" className="space-y-1">
          <div className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
            Modules
          </div>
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
                  className={`group relative flex min-h-11 w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-[14.5px] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                    active
                      ? "border border-[var(--accent)]/15 bg-[var(--accent-soft)] font-semibold text-[var(--accent-ink)]"
                      : "border border-transparent font-medium text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]/80 hover:text-[var(--ink-primary)]"
                  }`}
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute top-1/2 left-0 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-[var(--accent)]"
                    />
                  )}
                  <Icon
                    aria-hidden="true"
                    className={`h-[17px] w-[17px] shrink-0 transition-colors ${
                      active
                        ? "text-[var(--accent)]"
                        : "text-[var(--ink-muted)] group-hover:text-[var(--ink-primary)]"
                    }`}
                  />
                  <span className="truncate">{displayLabel}</span>
                </button>

                {/* Contextual Sub-steps nested cleanly under active module */}
                {active && subItems && subItems.length > 0 && onSubItemChange && (
                  <div
                    role="group"
                    aria-label={`${displayLabel} sections`}
                    className="mt-1.5 mb-2 ml-4 space-y-0.5 border-l border-[var(--border-subtle)] py-0.5 pl-3"
                  >
                    {subItems.map((sub) => {
                      const isSubActive = activeSubItem === sub.key;
                      return (
                        <button
                          key={sub.key}
                          type="button"
                          aria-current={isSubActive ? "step" : undefined}
                          onClick={() => {
                            onSubItemChange(sub.key);
                            setMobileOpen(false);
                          }}
                          className={`relative flex min-h-9 w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-[13px] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--accent)] ${
                            isSubActive
                              ? "bg-[var(--accent-soft)]/80 font-semibold text-[var(--accent-ink)]"
                              : "font-medium text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)]/80 hover:text-[var(--ink-primary)]"
                          }`}
                        >
                          {isSubActive && (
                            <span
                              aria-hidden="true"
                              className="absolute top-1/2 -left-[13.5px] h-3.5 w-[2px] -translate-y-1/2 rounded-full bg-[var(--accent)]"
                            />
                          )}
                          {sub.prefix && (
                            <span
                              className={`font-mono-nums text-[11px] ${
                                isSubActive ? "text-[var(--accent)]" : "opacity-65"
                              }`}
                            >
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
      <div className="mt-6 space-y-3 border-t border-[var(--border-subtle)] pt-4">
        <div className="flex items-center gap-2">
          <div ref={currencyMenuRef} className="relative flex-1">
            <button
              type="button"
              aria-label="Currency"
              aria-expanded={currencyMenuOpen}
              onClick={() => setCurrencyMenuOpen((v) => !v)}
              className="flex min-h-10 w-full items-center justify-between rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              <span>{CURRENCIES[currency].label}</span>
              <ChevronUp
                aria-hidden="true"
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
                      className={`flex min-h-9 w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition-colors ${
                        selected
                          ? "bg-[var(--accent-soft)] font-semibold text-[var(--accent-ink)]"
                          : "text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        {selected ? (
                          <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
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
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            {theme === "light" ? (
              <Moon className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Sun className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        <div className="flex items-center justify-between gap-1 px-1 text-xs text-[var(--ink-muted)]">
          <div ref={compareMenuRef} className="relative flex items-center gap-1.5">
            <span
              aria-hidden="true"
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
              className="font-mono-nums inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--accent)]"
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
                      className={`flex min-h-8 w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-xs transition-colors ${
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
            className="flex h-7 w-7 items-center justify-center rounded-md text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--accent)]"
          >
            <RefreshCw
              aria-hidden="true"
              className={`h-3 w-3 ${isRefreshingRates ? "animate-spin" : ""}`}
            />
          </button>
        </div>

        <div
          className="flex items-center gap-1.5 px-1 text-[11px] font-medium text-[var(--ink-muted)]"
          title="Your entries are automatically saved in this browser"
        >
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--positive)]"
          />
          <span>Saved on this device</span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Top Bar */}
      <header className="no-print sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-rail)]/95 px-3 backdrop-blur-sm lg:hidden">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation"
            aria-expanded={mobileOpen}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-subtle)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onSectionChange("home")}
            className="flex h-10 items-center gap-2 rounded-xl px-2 transition-colors hover:bg-[var(--bg-subtle)]/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            <BrandLogo variant={1} size={26} className="shrink-0" />
            <span className="font-display text-sm font-semibold tracking-tight text-[var(--ink-primary)]">
              CalcSuite
            </span>
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="relative flex h-10 items-center">
            <select
              aria-label="Currency"
              value={currency}
              onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
              className="h-10 appearance-none rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] py-0 pr-7 pl-3 text-xs font-semibold text-[var(--ink-primary)] transition-colors hover:border-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              {CURRENCY_LIST.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute right-2 h-3.5 w-3.5 text-[var(--ink-muted)]"
            />
          </div>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            {theme === "light" ? (
              <Moon className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Sun className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </header>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Workspace navigation"
          className="no-print fixed inset-0 z-50 flex lg:hidden"
        >
          <div
            aria-hidden="true"
            className="fixed inset-0 bg-stone-950/50 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileOpen(false)}
          />
          <aside
            aria-label="Workspace navigation"
            className="relative z-10 h-full w-72 max-w-[85vw] border-r border-[var(--border-subtle)] bg-[var(--bg-rail)] shadow-2xl"
          >
            {railContent}
          </aside>
        </div>
      )}

      {/* Desktop Persistent Left Rail */}
      <aside
        aria-label="Workspace navigation"
        className="no-print hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-72 lg:border-r lg:border-[var(--border-subtle)] lg:bg-[var(--bg-rail)]"
      >
        {railContent}
      </aside>
    </>
  );
}
