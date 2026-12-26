import { useEffect, useRef, useState } from "react";
import { AppHeader, type SidebarSubItem } from "./components/AppHeader";
import { FinanceSuite, type FinanceTab } from "./components/finance/FinanceSuite";
import {
  FreelancerWorkspace,
  type FreelancerTab,
} from "./components/freelance/FreelancerWorkspace";
import { HomeOverview } from "./components/HomeOverview";
import { QuoteBuilder, SharedQuoteViewer } from "./components/quote/QuoteBuilder";
import { SmartScratchpad } from "./components/scratchpad/SmartScratchpad";
import {
  ServicePricingCalculator,
  type ServiceStepKey,
} from "./components/service/ServicePricingCalculator";
import {
  DEFAULT_FREELANCER_STATE,
  SAMPLE_SERVICE_STATE,
} from "./data/sampleServiceData";
import { useExchangeRates } from "./hooks/useExchangeRates";
import { useLocalStorage } from "./hooks/useLocalStorage";
import {
  CURRENCY_LIST,
  convertFreelancerState,
  convertServicePricingState,
  detectDefaultCurrency,
} from "./lib/currency";
import { decodeQuoteFromHash, type ClientQuote } from "./lib/quoteShare";
import type {
  AppSection,
  CurrencyCode,
  FreelancerState,
  ServicePricingState,
  ThemeMode,
  WorkspaceMode,
} from "./types/calculator";

const SERVICE_SUB_ITEMS: SidebarSubItem[] = [
  { key: "business", prefix: "1", label: "Business Profile" },
  { key: "startup", prefix: "2", label: "Startup & Equipment" },
  { key: "team", prefix: "3", label: "Team & Payroll" },
  { key: "costs", prefix: "4", label: "Unit Costs" },
  { key: "services", prefix: "5", label: "Services & Pricing" },
  { key: "bills", prefix: "6", label: "Monthly Bills" },
  { key: "summary", prefix: "7", label: "Monthly Summary" },
  { key: "simulator", prefix: "8", label: "What-If & Goals" },
];

const FREELANCER_SUB_ITEMS: SidebarSubItem[] = [
  { key: "rate", prefix: "1", label: "Hourly & Day Rates" },
  { key: "projects", prefix: "2", label: "Projects & Retainers" },
];

const FINANCE_SUB_ITEMS: SidebarSubItem[] = [
  { key: "loan", label: "Loan & Mortgage" },
  { key: "compound", label: "Savings & Growth" },
  { key: "tip", label: "Tip & Bill Split" },
];

function useViewReveal(viewKey: string) {
  const [visible, setVisible] = useState(true);
  const prevKeyRef = useRef(viewKey);

  useEffect(() => {
    if (prevKeyRef.current === viewKey) return;
    prevKeyRef.current = viewKey;

    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      setVisible(true);
      return;
    }

    setVisible(false);
    const frame = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(frame);
  }, [viewKey]);

  return visible;
}

export function App() {
  const [workspaceMode, setWorkspaceMode] = useLocalStorage<WorkspaceMode>(
    "calcsuite:mode:v1",
    "business"
  );
  const [section, setSection] = useLocalStorage<AppSection>("calcsuite:section:v2", "home");
  const [currency, setCurrency] = useLocalStorage<CurrencyCode>(
    "calcsuite:currency:v1",
    detectDefaultCurrency()
  );
  const [currencyMode, setCurrencyMode] = useLocalStorage<"symbol" | "convert">(
    "calcsuite:currency-mode:v1",
    "symbol"
  );
  const [theme, setTheme] = useLocalStorage<ThemeMode>("calcsuite:theme:v1", "light");
  const [serviceStep, setServiceStep] = useState<ServiceStepKey>("business");
  const [freelancerTab, setFreelancerTab] = useState<FreelancerTab>("rate");
  const [financeTab, setFinanceTab] = useState<FinanceTab>("loan");
  const [quoteImportTrigger, setQuoteImportTrigger] = useState(0);
  const [serviceState, setServiceState] = useLocalStorage<ServicePricingState>(
    "calcsuite:service-pricing:v1",
    SAMPLE_SERVICE_STATE
  );
  const [freelancerState, setFreelancerState] = useLocalStorage<FreelancerState>(
    "calcsuite:freelancer:v1",
    DEFAULT_FREELANCER_STATE
  );

  const { rates, source: rateSource, isRefreshing, refreshRates } = useExchangeRates();

  const [sharedQuote, setSharedQuote] = useState<ClientQuote | null>(() => {
    const params = new URLSearchParams(window.location.search);
    const encoded = params.get("quote");
    return encoded ? decodeQuoteFromHash(encoded) : null;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [theme]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [section, serviceStep, freelancerTab, financeTab, workspaceMode]);

  const handleCurrencyChange = (nextCurrency: CurrencyCode) => {
    if (nextCurrency === currency) return;
    if (currencyMode === "convert") {
      setServiceState((prev) =>
        convertServicePricingState(prev, currency, nextCurrency, rates)
      );
      setFreelancerState((prev) =>
        convertFreelancerState(prev, currency, nextCurrency, rates)
      );
    }
    setCurrency(nextCurrency);
  };

  const subItems =
    section === "service"
      ? workspaceMode === "freelancer"
        ? FREELANCER_SUB_ITEMS
        : SERVICE_SUB_ITEMS
      : section === "finance"
        ? FINANCE_SUB_ITEMS
        : undefined;
  const activeSubItem =
    section === "service"
      ? workspaceMode === "freelancer"
        ? freelancerTab
        : serviceStep
      : section === "finance"
        ? financeTab
        : undefined;
  const handleSubItemChange = (key: string) => {
    if (section === "service") {
      if (workspaceMode === "freelancer") {
        setFreelancerTab(key as FreelancerTab);
      } else {
        setServiceStep(key as ServiceStepKey);
      }
    }
    if (section === "finance") setFinanceTab(key as FinanceTab);
  };

  const viewKey = `${section}:${workspaceMode}:${activeSubItem ?? ""}`;
  const viewVisible = useViewReveal(viewKey);

  if (sharedQuote) {
    return (
      <div className="studio-canvas min-h-screen text-[var(--ink-primary)] transition-colors">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-lg focus:bg-[var(--accent)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
        >
          Skip to main content
        </a>
        <main id="main-content" tabIndex={-1} className="outline-none">
          <SharedQuoteViewer
            quote={sharedQuote}
            onExit={() => {
              window.history.replaceState(null, "", window.location.pathname);
              setSharedQuote(null);
            }}
          />
        </main>
      </div>
    );
  }

  return (
    <div className="studio-canvas min-h-screen text-[var(--ink-primary)] transition-colors">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-lg focus:bg-[var(--accent)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
      >
        Skip to main content
      </a>

      <AppHeader
        mode={workspaceMode}
        onModeChange={setWorkspaceMode}
        section={section}
        onSectionChange={setSection}
        currency={currency}
        onCurrencyChange={handleCurrencyChange}
        rates={rates}
        rateSource={rateSource}
        isRefreshingRates={isRefreshing}
        onRefreshRates={refreshRates}
        theme={theme}
        onToggleTheme={() => setTheme(theme === "light" ? "dark" : "light")}
        subItems={subItems}
        activeSubItem={activeSubItem}
        onSubItemChange={handleSubItemChange}
      />

      <div className="lg:pl-72">
        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto max-w-7xl px-5 py-7 outline-none sm:px-10 sm:py-9"
        >
          <div className="no-print mb-5 flex flex-wrap items-center justify-end gap-2">
            <div className="inline-flex flex-wrap items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 shadow-xs">
              <label
                htmlFor="workspace-currency-select"
                className="text-[11px] font-medium text-[var(--ink-muted)]"
              >
                Currency
              </label>
              <select
                id="workspace-currency-select"
                aria-label="Workspace currency"
                value={currency}
                onChange={(e) => handleCurrencyChange(e.target.value as CurrencyCode)}
                className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2 py-1 text-xs font-semibold text-[var(--ink-primary)] outline-none transition-colors hover:border-[var(--ink-muted)] focus-visible:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]/20"
              >
                {CURRENCY_LIST.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>

              <div
                role="group"
                aria-label="Currency switch behavior"
                className="inline-flex rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-0.5 text-[11px]"
              >
                <button
                  type="button"
                  onClick={() => setCurrencyMode("symbol")}
                  title="Change the currency symbol only without altering your numbers"
                  className={`rounded px-2 py-0.5 font-medium transition-colors ${
                    currencyMode === "symbol"
                      ? "bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs"
                      : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  Symbol only
                </button>
                <button
                  type="button"
                  onClick={() => setCurrencyMode("convert")}
                  title="Convert existing numbers using live exchange rates"
                  className={`rounded px-2 py-0.5 font-medium transition-colors ${
                    currencyMode === "convert"
                      ? "bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs"
                      : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  Convert FX
                </button>
              </div>
            </div>
          </div>

          <div
            className={
              viewVisible
                ? "translate-y-0 opacity-100 transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                : "translate-y-1.5 opacity-0 motion-reduce:translate-y-0 motion-reduce:opacity-100"
            }
          >
            {section === "home" && (
              <HomeOverview
                mode={workspaceMode}
                currency={currency}
                serviceState={serviceState}
                freelancerState={freelancerState}
                onOpenSection={setSection}
              />
            )}
            {section === "service" &&
              (workspaceMode === "freelancer" ? (
                <FreelancerWorkspace
                  currency={currency}
                  rates={rates}
                  state={freelancerState}
                  onStateChange={setFreelancerState}
                  activeTab={freelancerTab}
                  onTabChange={setFreelancerTab}
                  onOpenQuote={() => {
                    setQuoteImportTrigger((n) => n + 1);
                    setSection("quote");
                  }}
                />
              ) : (
                <ServicePricingCalculator
                  currency={currency}
                  rates={rates}
                  state={serviceState}
                  onStateChange={setServiceState}
                  activeStep={serviceStep}
                  onStepChange={setServiceStep}
                  onOpenQuote={() => {
                    setQuoteImportTrigger((n) => n + 1);
                    setSection("quote");
                  }}
                />
              ))}
            {section === "finance" && (
              <FinanceSuite
                currency={currency}
                rates={rates}
                activeTab={financeTab}
                onTabChange={setFinanceTab}
              />
            )}
            {section === "scratchpad" && (
              <SmartScratchpad currency={currency} rates={rates} />
            )}
            {section === "quote" && (
              <QuoteBuilder
                mode={workspaceMode}
                currency={currency}
                rates={rates}
                serviceState={serviceState}
                freelancerState={freelancerState}
                autoImportToken={quoteImportTrigger}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
