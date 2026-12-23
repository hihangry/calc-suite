export type CurrencyCode = "PHP" | "USD" | "EUR" | "GBP" | "JPY" | "SGD" | "AUD";

export type ThemeMode = "light" | "dark";

export type AppSection = "home" | "service" | "finance" | "scratchpad" | "quote";

export type WorkspaceMode = "business" | "freelancer";

export type ServiceViewMode = "simple" | "advanced";

export type ServicePricingMode = "break_even_plus" | "custom";

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  label: string;
  locale: string;
  decimals: number;
}

export interface BusinessProfile {
  businessName: string;
  ownerMonthlyPay: number;
  defaultProfitPercent: number;
  taxOrBufferPercent: number;
  workingDaysPerMonth: number;
}

export interface CostLibraryItem {
  id: string;
  name: string;
  category: string;
  unitLabel: string;
  unitCost: number;
}

export interface ServiceCostLine {
  id: string;
  costItemId: string;
  qty: number;
  multiplier: number; // e.g., hours or days each (1 when unused)
}

export interface ServicePackage {
  id: string;
  name: string;
  category: string;
  chargedPer: string; // "event" | "hour" | "session" | "day" | "project"
  bookingsPerMonth: number;
  maxBookingsPerDay: number;
  bookAsGroup: boolean;
  pricedPerDay: boolean;
  pricingMode: ServicePricingMode;
  targetProfitPercent: number;
  customPrice: number;
  costLines: ServiceCostLine[];
}

export interface MonthlyBill {
  id: string;
  name: string;
  category: string;
  amount: number;
}

export interface StartupCostItem {
  id: string;
  name: string;
  category: string;
  amount: number;
}

export interface EquipmentAsset {
  id: string;
  name: string;
  cost: number;
  usefulLifeYears: number;
}

export interface EmployeeRole {
  id: string;
  role: string;
  count: number;
  monthlyWage: number;
  burdenPercent: number;
}

export interface ServicePricingState {
  profile: BusinessProfile;
  costLibrary: CostLibraryItem[];
  services: ServicePackage[];
  monthlyBills: MonthlyBill[];
  startingCapital?: number;
  startupCosts?: StartupCostItem[];
  equipment?: EquipmentAsset[];
  employees?: EmployeeRole[];
}

export interface ServiceCalculationResult {
  serviceId: string;
  directCost: number;
  allocatedOverhead: number;
  breakEvenPrice: number;
  suggestedPrice: number;
  finalPrice: number;
  profitPerUnit: number;
  profitMarginPercent: number;
  monthlyRevenue: number;
  monthlyDirectCost: number;
  monthlyNetProfit: number;
}

export interface MonthlySummaryResult {
  totalMonthlyBills: number;
  ownerMonthlyPay: number;
  totalFixedOverhead: number;
  totalBookingsPerMonth: number;
  overheadPerBooking: number;
  totalMonthlyRevenue: number;
  totalMonthlyDirectCost: number;
  netMonthlyProfit: number;
  overallMarginPercent: number;
  totalStartupCosts: number;
  totalEquipmentCost: number;
  totalCapitalRequired: number;
  fundingGap: number;
  monthlyDepreciation: number;
  monthlyPayroll: number;
  grossProfit: number;
  grossMarginPercent: number;
  breakEvenRevenue: number;
  paybackMonths: number | null;
  serviceResults: Record<string, ServiceCalculationResult>;
}

export interface FreelancerState {
  targetMonthlyTakeHome: number;
  monthlyBusinessExpenses: number;
  taxRatePercent: number;
  workHoursPerWeek: number;
  billableUtilizationPercent: number;
  vacationWeeksPerYear: number;
  holidaysPerYear: number;
  projectHours: number;
  revisionCushionPercent: number;
  depositPercent: number;
  retainerHoursPerMonth: number;
  retainerDiscountPercent: number;
  overageMultiplier: number;
}
