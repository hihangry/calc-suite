import { describe, expect, it } from "vitest";
import {
  DEFAULT_FREELANCER_STATE,
  SAMPLE_SERVICE_STATE,
} from "../data/sampleServiceData";
import {
  convertAmount,
  convertFreelancerState,
  convertServicePricingState,
  DEFAULT_USD_RATES,
} from "./currency";
import {
  calculateCompoundInterest,
  calculateFreelanceRate,
  calculateFreelancerWorkbench,
  calculateLoan,
  calculateTipSplit,
} from "./financeMath";
import {
  calculateQuoteTotals,
  decodeQuoteFromHash,
  encodeQuoteToHash,
  type ClientQuote,
} from "./quoteShare";
import { evaluateScratchpad, SCRATCHPAD_PRESETS } from "./scratchpadEngine";
import { calculateServiceSummary } from "./serviceMath";

describe("Service Pricing math", () => {
  it("computes direct costs, overhead allocation, and monthly profit accurately", () => {
    const summary = calculateServiceSummary(SAMPLE_SERVICE_STATE, true);

    expect(summary.totalMonthlyBills).toBe(11800);
    expect(summary.totalFixedOverhead).toBe(26800);
    expect(summary.totalBookingsPerMonth).toBe(11);
    expect(summary.overheadPerBooking).toBeCloseTo(26800 / 11, 2);

    const pkg100 = summary.serviceResults["svc-100cup"];
    expect(pkg100.directCost).toBe(6270);
    expect(pkg100.finalPrice).toBe(15000);
    expect(pkg100.profitPerUnit).toBeGreaterThan(0);
    expect(summary.netMonthlyProfit).toBeGreaterThan(0);
  });

  it("computes startup capital, equipment depreciation, payroll, break-even, and payback", () => {
    const summary = calculateServiceSummary(
      {
        ...SAMPLE_SERVICE_STATE,
        startingCapital: 100000,
        startupCosts: [
          { id: "sc-1", name: "Permits & registration", category: "Legal", amount: 25000 },
          { id: "sc-2", name: "Initial inventory", category: "Supplies", amount: 15000 },
        ],
        equipment: [
          { id: "eq-1", name: "Espresso machine", cost: 120000, usefulLifeYears: 5 },
        ],
        employees: [
          { id: "emp-1", role: "Barista", count: 2, monthlyWage: 10000, burdenPercent: 10 },
        ],
      },
      true
    );

    expect(summary.totalStartupCosts).toBe(40000);
    expect(summary.totalEquipmentCost).toBe(120000);
    expect(summary.totalCapitalRequired).toBe(160000);
    expect(summary.fundingGap).toBe(60000);
    expect(summary.monthlyDepreciation).toBeCloseTo(2000, 2);
    expect(summary.monthlyPayroll).toBeCloseTo(22000, 2);
    expect(summary.totalFixedOverhead).toBeCloseTo(26800 + 2000 + 22000, 2);
    expect(summary.grossProfit).toBeCloseTo(
      summary.totalMonthlyRevenue - summary.totalMonthlyDirectCost,
      2
    );
    expect(summary.grossMarginPercent).toBeGreaterThan(0);
    expect(summary.breakEvenRevenue).toBeCloseTo(
      summary.totalFixedOverhead / (summary.grossMarginPercent / 100),
      2
    );
    expect(summary.paybackMonths).toBeCloseTo(
      summary.totalCapitalRequired / summary.netMonthlyProfit,
      2
    );
  });
});

describe("Finance & Freelance math", () => {
  it("computes loan payment and interest savings with extra payments", () => {
    const base = calculateLoan({
      principal: 1000000,
      annualRatePercent: 6,
      termYears: 10,
      extraMonthlyPayment: 0,
    });
    const accelerated = calculateLoan({
      principal: 1000000,
      annualRatePercent: 6,
      termYears: 10,
      extraMonthlyPayment: 5000,
    });

    expect(base.baseMonthlyPayment).toBeCloseTo(11102.05, 1);
    expect(accelerated.monthsToPayoff).toBeLessThan(base.monthsToPayoff);
    expect(accelerated.interestSaved).toBeGreaterThan(0);
  });

  it("computes compound interest growth", () => {
    const res = calculateCompoundInterest({
      initialAmount: 10000,
      monthlyContribution: 1000,
      annualRatePercent: 10,
      years: 5,
      compoundsPerYear: 12,
    });
    expect(res.totalContributed).toBe(70000);
    expect(res.finalBalance).toBeGreaterThan(res.totalContributed);
    expect(res.yearlyGrowth).toHaveLength(5);
  });

  it("computes freelance hourly and project quotes", () => {
    const res = calculateFreelanceRate({
      targetMonthlyTakeHome: 50000,
      monthlyBusinessExpenses: 5000,
      taxRatePercent: 20,
      billableHoursPerWeek: 25,
      vacationWeeksPerYear: 4,
      projectHours: 20,
      bufferPercent: 25,
    });
    expect(res.billableHoursPerYear).toBe(1200);
    expect(res.hourlyRate).toBeCloseTo(675, 1);
    expect(res.projectRecommendedQuote).toBeCloseTo(675 * 20 * 1.25, 1);
  });

  it("computes freelancer workbench rates, project quotes, deposits, and retainers", () => {
    const res = calculateFreelancerWorkbench({
      targetMonthlyTakeHome: 80000,
      monthlyBusinessExpenses: 10000,
      taxRatePercent: 20,
      workHoursPerWeek: 40,
      billableUtilizationPercent: 75,
      vacationWeeksPerYear: 4,
      holidaysPerYear: 10,
      projectHours: 20,
      revisionCushionPercent: 25,
      depositPercent: 50,
      retainerHoursPerMonth: 15,
      retainerDiscountPercent: 10,
      overageMultiplier: 1.5,
    });

    // 52 - 4 - 10/5 = 46 working weeks; 40 * 0.75 = 30 billable hrs/wk => 1380 hrs/yr
    expect(res.workingWeeksPerYear).toBe(46);
    expect(res.billableHoursPerWeek).toBe(30);
    expect(res.billableHoursPerYear).toBe(1380);
    // gross take-home = 80000 / 0.8 = 100000 => tax set-aside = 20000, req monthly = 110000
    expect(res.monthlyTaxSetAside).toBeCloseTo(20000, 2);
    expect(res.requiredMonthlyRevenue).toBeCloseTo(110000, 2);
    expect(res.requiredAnnualRevenue).toBeCloseTo(1320000, 2);
    expect(res.hourlyRate).toBeCloseTo(1320000 / 1380, 2);
    expect(res.dayRate).toBeCloseTo(res.hourlyRate * 8, 2);
    expect(res.projectBaseQuote).toBeCloseTo(res.hourlyRate * 20, 2);
    expect(res.projectRecommendedQuote).toBeCloseTo(res.projectBaseQuote * 1.25, 2);
    expect(res.projectDeposit).toBeCloseTo(res.projectRecommendedQuote * 0.5, 2);
    expect(res.retainerMonthlyPrice).toBeCloseTo(res.hourlyRate * 15 * 0.9, 2);
    expect(res.retainerOverageRate).toBeCloseTo(res.hourlyRate * 1.5, 2);
  });

  it("computes tip and bill split with round-up", () => {
    const res = calculateTipSplit({
      subtotal: 1000,
      taxPercent: 12,
      tipPercent: 10,
      people: 3,
      roundUpPerPerson: true,
    });
    expect(res.grandTotal).toBe(1220);
    expect(res.perPersonExact).toBeCloseTo(406.67, 2);
    expect(res.perPersonFinal).toBe(407);
  });
});

describe("Smart Scratchpad engine", () => {
  it("evaluates variables, percentages, splits, and currency conversions", () => {
    const script = [
      "# Test",
      "cups = 100",
      "direct = cups * 38 + 2 baristas * 3 hrs * 220",
      "quote = direct + 20% margin",
      "quote split 4 ways",
      "₱5850 in USD",
    ].join("\n");

    const lines = evaluateScratchpad(script, "PHP");
    expect(lines[1].numericValue).toBe(100);
    expect(lines[2].numericValue).toBe(5120);
    // True 20% profit margin: 5120 / (1 - 0.20) = 6400
    expect(lines[3].numericValue).toBeCloseTo(6400, 2);
    expect(lines[4].numericValue).toBeCloseTo(1600, 2);
    expect(lines[5].numericValue).toBeCloseTo(100, 1);
    expect(lines[5].currency).toBe("USD");
  });

  it("handles natural English multiplication and never silently concatenates numbers", () => {
    const script = [
      "5 logos at 3000",
      "5 items @ 3000",
      "3 hours at 850",
      "5 logos 3000",
      "2 dogs and 3 cats",
    ].join("\n");

    const lines = evaluateScratchpad(script, "PHP");
    expect(lines[0].kind).toBe("value");
    expect(lines[0].numericValue).toBe(15000);
    expect(lines[1].kind).toBe("value");
    expect(lines[1].numericValue).toBe(15000);
    expect(lines[2].kind).toBe("value");
    expect(lines[2].numericValue).toBe(2550);

    // Unknown words between numbers must return error with hint, NEVER 53000 or 23
    expect(lines[3].kind).toBe("error");
    expect(lines[3].numericValue).toBeUndefined();
    expect(lines[3].hint).toBeTruthy();
    expect(lines[4].kind).toBe("error");
    expect(lines[4].numericValue).toBeUndefined();
    expect(lines[4].hint).toBeTruthy();
  });

  it("handles percentage discounts and taxes with trailing words", () => {
    const script = [
      "15000 minus 20% discount",
      "15000 - 20% off",
      "10000 + 12% tax",
      "10000 plus 15% tip",
    ].join("\n");

    const lines = evaluateScratchpad(script, "PHP");
    expect(lines[0].numericValue).toBeCloseTo(12000, 2);
    expect(lines[1].numericValue).toBeCloseTo(12000, 2);
    expect(lines[2].numericValue).toBeCloseTo(11200, 2);
    expect(lines[3].numericValue).toBeCloseTo(11500, 2);
  });

  it("supports colon label assignments and reuses them as variables", () => {
    const script = [
      "website design: 25000",
      "logo package: 5 logos at 3000",
      "website design + logo package",
    ].join("\n");

    const lines = evaluateScratchpad(script, "PHP");
    expect(lines[0].kind).toBe("value");
    expect(lines[0].numericValue).toBe(25000);
    expect(lines[1].kind).toBe("value");
    expect(lines[1].numericValue).toBe(15000);
    expect(lines[2].kind).toBe("value");
    expect(lines[2].numericValue).toBe(40000);
  });

  it("excludes referenced unit-rate variables from subtotal in Freelance Website Sprint", () => {
    const preset = SCRATCHPAD_PRESETS.find((p) => p.id === "freelance-sprint");
    expect(preset).toBeDefined();

    const lines = evaluateScratchpad(preset!.content, "PHP");
    const subtotalLine = lines.find((l) => l.raw.trim().toLowerCase() === "subtotal");
    expect(subtotalLine).toBeDefined();
    // design (10,200) + frontend (20,400) + qa_deploy (5,100) = 35,700 (excludes hourly_rate = 850)
    expect(subtotalLine!.numericValue).toBeCloseTo(35700, 2);
  });

  it("distinguishes true profit margin from markup", () => {
    const script = [
      "cost = 10000",
      "with_markup = cost + 45% markup",
      "with_margin = cost + 45% margin",
    ].join("\n");

    const lines = evaluateScratchpad(script, "PHP");
    expect(lines[1].numericValue).toBeCloseTo(14500, 2);
    expect(lines[2].numericValue).toBeCloseTo(10000 / (1 - 0.45), 2);
  });
});

describe("Quote Builder & Shareable URL codec", () => {
  it("calculates quote totals and round-trips through URL encoding", () => {
    const quote: ClientQuote = {
      businessName: "RND Coffee Cart",
      businessContact: "test@example.com",
      clientName: "Jane Doe",
      quoteNumber: "QT-001",
      issueDate: "2026-12-23",
      validUntil: "2027-01-06",
      currency: "PHP",
      discountPercent: 10,
      taxPercent: 12,
      depositPercent: 50,
      notes: "Thank you!",
      items: [{ id: "1", title: "100-cup package", description: "", qty: 1, unitPrice: 10000 }],
    };

    const totals = calculateQuoteTotals(quote);
    expect(totals.subtotal).toBe(10000);
    expect(totals.discountAmount).toBe(1000);
    expect(totals.taxAmount).toBe(1080);
    expect(totals.grandTotal).toBe(10080);
    expect(totals.depositDue).toBe(5040);

    const encoded = encodeQuoteToHash(quote);
    const decoded = decodeQuoteFromHash(encoded);
    expect(decoded).toEqual(quote);
  });
});

describe("Automatic currency conversion", () => {
  it("converts monetary amounts and service pricing states accurately", () => {
    expect(convertAmount(5850, "PHP", "USD", DEFAULT_USD_RATES)).toBe(100);
    expect(convertAmount(100, "USD", "PHP", DEFAULT_USD_RATES)).toBe(5850);
    expect(convertAmount(100, "USD", "USD", DEFAULT_USD_RATES)).toBe(100);

    const converted = convertServicePricingState(
      SAMPLE_SERVICE_STATE,
      "PHP",
      "USD",
      DEFAULT_USD_RATES
    );
    expect(converted.profile.ownerMonthlyPay).toBeCloseTo(
      SAMPLE_SERVICE_STATE.profile.ownerMonthlyPay / DEFAULT_USD_RATES.PHP,
      1
    );
    expect(converted.services[1].customPrice).toBeCloseTo(
      SAMPLE_SERVICE_STATE.services[1].customPrice / DEFAULT_USD_RATES.PHP,
      1
    );

    const businessWithCapex = convertServicePricingState(
      {
        ...SAMPLE_SERVICE_STATE,
        startingCapital: 58500,
        startupCosts: [{ id: "s1", name: "Permit", category: "Legal", amount: 5850 }],
        equipment: [{ id: "e1", name: "Cart", cost: 11700, usefulLifeYears: 3 }],
        employees: [{ id: "m1", role: "Helper", count: 1, monthlyWage: 5850, burdenPercent: 10 }],
      },
      "PHP",
      "USD",
      DEFAULT_USD_RATES
    );
    expect(businessWithCapex.startingCapital).toBe(1000);
    expect(businessWithCapex.startupCosts?.[0].amount).toBe(100);
    expect(businessWithCapex.equipment?.[0].cost).toBe(200);
    expect(businessWithCapex.employees?.[0].monthlyWage).toBe(100);

    const convertedFreelancer = convertFreelancerState(
      { ...DEFAULT_FREELANCER_STATE, targetMonthlyTakeHome: 58500, monthlyBusinessExpenses: 5850 },
      "PHP",
      "USD",
      DEFAULT_USD_RATES
    );
    expect(convertedFreelancer.targetMonthlyTakeHome).toBe(1000);
    expect(convertedFreelancer.monthlyBusinessExpenses).toBe(100);
    expect(convertedFreelancer.taxRatePercent).toBe(DEFAULT_FREELANCER_STATE.taxRatePercent);
  });
});
