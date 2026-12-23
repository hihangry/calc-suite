import type {
  CostLibraryItem,
  MonthlySummaryResult,
  ServiceCalculationResult,
  ServiceCostLine,
  ServicePricingState,
} from "../types/calculator";

export function calculateLineCost(
  line: ServiceCostLine,
  costMap: Map<string, CostLibraryItem>,
  includeMultiplier: boolean
): number {
  const item = costMap.get(line.costItemId);
  if (!item) return 0;
  const qty = Math.max(0, Number.isFinite(line.qty) ? line.qty : 0);
  const mult = includeMultiplier
    ? Math.max(0, Number.isFinite(line.multiplier) ? line.multiplier : 1)
    : 1;
  return qty * item.unitCost * mult;
}

export function calculateServiceSummary(
  state: ServicePricingState,
  includeMultiplier = true
): MonthlySummaryResult {
  const costMap = new Map<string, CostLibraryItem>(
    state.costLibrary.map((item) => [item.id, item])
  );

  const safeNonNeg = (value: number | undefined): number =>
    Math.max(0, Number.isFinite(value) ? (value as number) : 0);

  const startupCosts = state.startupCosts ?? [];
  const equipment = state.equipment ?? [];
  const employees = state.employees ?? [];
  const startingCapital = safeNonNeg(state.startingCapital ?? 0);

  const totalStartupCosts = startupCosts.reduce(
    (sum, item) => sum + safeNonNeg(item.amount),
    0
  );
  const totalEquipmentCost = equipment.reduce(
    (sum, asset) => sum + safeNonNeg(asset.cost),
    0
  );
  const totalCapitalRequired = totalStartupCosts + totalEquipmentCost;
  const fundingGap = Math.max(0, totalCapitalRequired - startingCapital);

  const monthlyDepreciation = equipment.reduce(
    (sum, asset) =>
      sum + safeNonNeg(asset.cost) / Math.max(1, safeNonNeg(asset.usefulLifeYears) * 12),
    0
  );
  const monthlyPayroll = employees.reduce(
    (sum, emp) =>
      sum +
      safeNonNeg(emp.count) *
        safeNonNeg(emp.monthlyWage) *
        (1 + safeNonNeg(emp.burdenPercent) / 100),
    0
  );

  const totalMonthlyBills = state.monthlyBills.reduce(
    (sum, bill) => sum + safeNonNeg(bill.amount),
    0
  );
  const ownerMonthlyPay = safeNonNeg(state.profile.ownerMonthlyPay);
  const totalFixedOverhead =
    totalMonthlyBills + ownerMonthlyPay + monthlyPayroll + monthlyDepreciation;

  const totalBookingsPerMonth = state.services.reduce(
    (sum, svc) => sum + Math.max(0, Number.isFinite(svc.bookingsPerMonth) ? svc.bookingsPerMonth : 0),
    0
  );

  const overheadPerBooking =
    totalBookingsPerMonth > 0 ? totalFixedOverhead / totalBookingsPerMonth : 0;

  const taxMultiplier =
    1 + Math.max(0, Number.isFinite(state.profile.taxOrBufferPercent) ? state.profile.taxOrBufferPercent : 0) / 100;

  const serviceResults: Record<string, ServiceCalculationResult> = {};
  let totalMonthlyRevenue = 0;
  let totalMonthlyDirectCost = 0;

  for (const svc of state.services) {
    const directCost = svc.costLines.reduce(
      (sum, line) => sum + calculateLineCost(line, costMap, includeMultiplier),
      0
    );

    const allocatedOverhead = overheadPerBooking;
    const breakEvenPrice = (directCost + allocatedOverhead) * taxMultiplier;
    const profitPct = Math.max(
      0,
      Number.isFinite(svc.targetProfitPercent) ? svc.targetProfitPercent : 0
    );
    const suggestedPrice = breakEvenPrice * (1 + profitPct / 100);
    const finalPrice =
      svc.pricingMode === "custom"
        ? Math.max(0, Number.isFinite(svc.customPrice) ? svc.customPrice : 0)
        : suggestedPrice;

    const profitPerUnit = finalPrice - breakEvenPrice;
    const profitMarginPercent = finalPrice > 0 ? (profitPerUnit / finalPrice) * 100 : 0;

    const bookings = Math.max(0, Number.isFinite(svc.bookingsPerMonth) ? svc.bookingsPerMonth : 0);
    const monthlyRevenue = finalPrice * bookings;
    const monthlyDirectCost = directCost * bookings;
    const monthlyNetProfit = profitPerUnit * bookings;

    totalMonthlyRevenue += monthlyRevenue;
    totalMonthlyDirectCost += monthlyDirectCost;

    serviceResults[svc.id] = {
      serviceId: svc.id,
      directCost,
      allocatedOverhead,
      breakEvenPrice,
      suggestedPrice,
      finalPrice,
      profitPerUnit,
      profitMarginPercent,
      monthlyRevenue,
      monthlyDirectCost,
      monthlyNetProfit,
    };
  }

  const grossProfit = totalMonthlyRevenue - totalMonthlyDirectCost;
  const grossMarginPercent =
    totalMonthlyRevenue > 0 ? (grossProfit / totalMonthlyRevenue) * 100 : 0;
  const breakEvenRevenue =
    grossMarginPercent > 0 ? totalFixedOverhead / (grossMarginPercent / 100) : 0;

  const netMonthlyProfit = totalMonthlyRevenue - totalMonthlyDirectCost - totalFixedOverhead;
  const overallMarginPercent =
    totalMonthlyRevenue > 0 ? (netMonthlyProfit / totalMonthlyRevenue) * 100 : 0;
  const paybackMonths =
    totalCapitalRequired > 0 && netMonthlyProfit > 0
      ? totalCapitalRequired / netMonthlyProfit
      : null;

  return {
    totalMonthlyBills,
    ownerMonthlyPay,
    totalFixedOverhead,
    totalBookingsPerMonth,
    overheadPerBooking,
    totalMonthlyRevenue,
    totalMonthlyDirectCost,
    netMonthlyProfit,
    overallMarginPercent,
    totalStartupCosts,
    totalEquipmentCost,
    totalCapitalRequired,
    fundingGap,
    monthlyDepreciation,
    monthlyPayroll,
    grossProfit,
    grossMarginPercent,
    breakEvenRevenue,
    paybackMonths,
    serviceResults,
  };
}
