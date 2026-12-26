import type {
  CurrencyCode,
  CurrencyConfig,
  FreelancerState,
  ServicePricingState,
} from "../types/calculator";

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  PHP: { code: "PHP", symbol: "₱", label: "PHP (₱)", locale: "en-PH", decimals: 0 },
  USD: { code: "USD", symbol: "$", label: "USD ($)", locale: "en-US", decimals: 2 },
  EUR: { code: "EUR", symbol: "€", label: "EUR (€)", locale: "de-DE", decimals: 2 },
  GBP: { code: "GBP", symbol: "£", label: "GBP (£)", locale: "en-GB", decimals: 2 },
  JPY: { code: "JPY", symbol: "¥", label: "JPY (¥)", locale: "ja-JP", decimals: 0 },
  SGD: { code: "SGD", symbol: "S$", label: "SGD (S$)", locale: "en-SG", decimals: 2 },
  AUD: { code: "AUD", symbol: "A$", label: "AUD (A$)", locale: "en-AU", decimals: 2 },
};

export const CURRENCY_LIST: CurrencyConfig[] = Object.values(CURRENCIES);

export function detectDefaultCurrency(): CurrencyCode {
  if (typeof window === "undefined") return "USD";
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    if (tz.includes("Manila")) return "PHP";
    if (tz.includes("Tokyo")) return "JPY";
    if (tz.includes("Singapore")) return "SGD";
    if (tz.includes("London")) return "GBP";
    if (tz.startsWith("Australia/")) return "AUD";
    if (
      tz.startsWith("Europe/") &&
      !tz.includes("London")
    ) {
      return "EUR";
    }
    if (tz.startsWith("America/")) return "USD";

    const lang = (navigator.language || "").toUpperCase();
    if (lang.includes("-PH")) return "PHP";
    if (lang.includes("-GB")) return "GBP";
    if (lang.includes("-JP")) return "JPY";
    if (lang.includes("-SG")) return "SGD";
    if (lang.includes("-AU")) return "AUD";
    if (lang.includes("-DE") || lang.includes("-FR") || lang.includes("-ES") || lang.includes("-IT")) {
      return "EUR";
    }
  } catch {
    // Fallback to USD
  }
  return "USD";
}

export type ExchangeRates = Record<CurrencyCode, number>;

// Fallback reference rates relative to 1 USD (used immediately before live rates load or offline)
export const DEFAULT_USD_RATES: ExchangeRates = {
  USD: 1,
  PHP: 58.5,
  EUR: 0.92,
  GBP: 0.79,
  JPY: 154,
  SGD: 1.34,
  AUD: 1.54,
};

export function getExchangeRate(
  from: CurrencyCode,
  to: CurrencyCode,
  rates: ExchangeRates = DEFAULT_USD_RATES
): number {
  if (from === to) return 1;
  const fromRate = rates[from] || DEFAULT_USD_RATES[from];
  const toRate = rates[to] || DEFAULT_USD_RATES[to];
  return toRate / fromRate;
}

export function roundForCurrency(
  amount: number,
  currencyCode: CurrencyCode,
  preserveUnitPrecision = false
): number {
  if (!Number.isFinite(amount)) return 0;
  const baseDecimals = CURRENCIES[currencyCode].decimals;
  // Keep 2 decimals for small unit costs even in zero-decimal currencies if needed
  const decimals =
    preserveUnitPrecision && Math.abs(amount) > 0 && Math.abs(amount) < 10
      ? 2
      : baseDecimals;
  const factor = Math.pow(10, decimals);
  return Math.round(amount * factor) / factor;
}

export function convertAmount(
  amount: number,
  from: CurrencyCode,
  to: CurrencyCode,
  rates: ExchangeRates = DEFAULT_USD_RATES,
  options?: { preserveUnitPrecision?: boolean }
): number {
  if (!Number.isFinite(amount) || from === to) return amount;
  const converted = amount * getExchangeRate(from, to, rates);
  return roundForCurrency(converted, to, options?.preserveUnitPrecision);
}

export function convertServicePricingState(
  state: ServicePricingState,
  from: CurrencyCode,
  to: CurrencyCode,
  rates: ExchangeRates = DEFAULT_USD_RATES
): ServicePricingState {
  if (from === to) return state;
  return {
    ...state,
    profile: {
      ...state.profile,
      ownerMonthlyPay: convertAmount(state.profile.ownerMonthlyPay, from, to, rates),
    },
    costLibrary: state.costLibrary.map((item) => ({
      ...item,
      unitCost: convertAmount(item.unitCost, from, to, rates, {
        preserveUnitPrecision: true,
      }),
    })),
    services: state.services.map((svc) => ({
      ...svc,
      customPrice: convertAmount(svc.customPrice, from, to, rates),
    })),
    monthlyBills: state.monthlyBills.map((bill) => ({
      ...bill,
      amount: convertAmount(bill.amount, from, to, rates),
    })),
    ...(state.startingCapital !== undefined
      ? { startingCapital: convertAmount(state.startingCapital, from, to, rates) }
      : {}),
    ...(state.startupCosts !== undefined
      ? {
          startupCosts: state.startupCosts.map((item) => ({
            ...item,
            amount: convertAmount(item.amount, from, to, rates),
          })),
        }
      : {}),
    ...(state.equipment !== undefined
      ? {
          equipment: state.equipment.map((asset) => ({
            ...asset,
            cost: convertAmount(asset.cost, from, to, rates),
          })),
        }
      : {}),
    ...(state.employees !== undefined
      ? {
          employees: state.employees.map((emp) => ({
            ...emp,
            monthlyWage: convertAmount(emp.monthlyWage, from, to, rates),
          })),
        }
      : {}),
  };
}

export function convertFreelancerState(
  state: FreelancerState,
  from: CurrencyCode,
  to: CurrencyCode,
  rates: ExchangeRates = DEFAULT_USD_RATES
): FreelancerState {
  if (from === to) return state;
  return {
    ...state,
    targetMonthlyTakeHome: convertAmount(state.targetMonthlyTakeHome, from, to, rates),
    monthlyBusinessExpenses: convertAmount(state.monthlyBusinessExpenses, from, to, rates),
  };
}

export function formatMoney(
  amount: number,
  currencyCode: CurrencyCode,
  options?: { decimals?: number; showSign?: boolean }
): string {
  const cfg = CURRENCIES[currencyCode];
  const safe = Number.isFinite(amount) ? amount : 0;
  const decimals = options?.decimals ?? cfg.decimals;
  const absFormatted = Math.abs(safe).toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  if (safe < 0) {
    return `-${cfg.symbol}${absFormatted}`;
  }
  if (options?.showSign && safe > 0) {
    return `+${cfg.symbol}${absFormatted}`;
  }
  return `${cfg.symbol}${absFormatted}`;
}
