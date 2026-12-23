import { useEffect, useState } from "react";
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
  convertFreelancerState,
  convertServicePricingState,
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

export function App() {
  const [workspaceMode, setWorkspaceMode] = useLocalStorage<WorkspaceMode>(
    "calcsuite:mode:v1",
    "business"
  );
  const [section, setSection] = useLocalStorage<AppSection>("calcsuite:section:v2", "home");
  const [currency, setCurrency] = useLocalStorage<CurrencyCode>("calcsuite:currency:v1", "PHP");
  const [theme, setTheme] = useLocalStorage<ThemeMode>("calcsuite:theme:v1", "light");
  const [largeText, setLargeText] = useLocalStorage<boolean>("calcsuite:large-text:v1", false);
  const [serviceStep, setServiceStep] = useState<ServiceStepKey>("services");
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
    document.documentElement.classList.toggle("text-large", largeText);
  }, [largeText]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [section, serviceStep, freelancerTab, financeTab, workspaceMode]);

  const handleCurrencyChange = (nextCurrency: CurrencyCode) => {
    if (nextCurrency === currency) return;
    setServiceState((prev) =>
      convertServicePricingState(prev, currency, nextCurrency, rates)
    );
    setFreelancerState((prev) =>
      convertFreelancerState(prev, currency, nextCurrency, rates)
    );
    setCurrency(nextCurrency);
  };

  if (sharedQuote) {
    return (
      <div className="studio-canvas min-h-screen text-[var(--ink-primary)] transition-colors">
        <SharedQuoteViewer
          quote={sharedQuote}
          onExit={() => {
            window.history.replaceState(null, "", window.location.pathname);
            setSharedQuote(null);
          }}
        />
      </div>
    );
  }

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

  return (
    <div className="studio-canvas min-h-screen text-[var(--ink-primary)] transition-colors">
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
        largeText={largeText}
        onToggleLargeText={() => setLargeText((v) => !v)}
        subItems={subItems}
        activeSubItem={activeSubItem}
        onSubItemChange={handleSubItemChange}
      />

      <div className="lg:pl-72">
        <main className="mx-auto max-w-7xl px-5 py-7 sm:px-10 sm:py-9">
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
        </main>
      </div>
    </div>
  );
}

export default App;
