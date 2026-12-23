import type { FreelancerState } from "../types/calculator";

export interface LoanInput {
  principal: number;
  annualRatePercent: number;
  termYears: number;
  extraMonthlyPayment: number;
}

export interface LoanYearRow {
  year: number;
  principalPaid: number;
  interestPaid: number;
  endingBalance: number;
}

export interface LoanResult {
  baseMonthlyPayment: number;
  totalMonthlyPayment: number;
  totalPaid: number;
  totalInterest: number;
  interestSaved: number;
  monthsToPayoff: number;
  monthsSaved: number;
  yearlySchedule: LoanYearRow[];
}

export function calculateLoan(input: LoanInput): LoanResult {
  const principal = Math.max(0, input.principal);
  const annualRate = Math.max(0, input.annualRatePercent) / 100;
  const totalMonths = Math.max(1, Math.round(Math.max(0.5, input.termYears) * 12));
  const extra = Math.max(0, input.extraMonthlyPayment);
  const monthlyRate = annualRate / 12;

  const baseMonthlyPayment =
    monthlyRate === 0
      ? principal / totalMonths
      : (principal * (monthlyRate * Math.pow(1 + monthlyRate, totalMonths))) /
        (Math.pow(1 + monthlyRate, totalMonths) - 1);

  const baseTotalInterest = Math.max(0, baseMonthlyPayment * totalMonths - principal);

  let balance = principal;
  let month = 0;
  let totalInterest = 0;
  let totalPaid = 0;
  const yearlySchedule: LoanYearRow[] = [];

  let yearPrincipal = 0;
  let yearInterest = 0;

  while (balance > 0.01 && month < totalMonths * 2) {
    month += 1;
    const interest = balance * monthlyRate;
    const scheduledPayment = baseMonthlyPayment + extra;
    const payment = Math.min(balance + interest, scheduledPayment);
    const principalPayment = Math.max(0, payment - interest);

    balance = Math.max(0, balance - principalPayment);
    totalInterest += interest;
    totalPaid += payment;
    yearPrincipal += principalPayment;
    yearInterest += interest;

    if (month % 12 === 0 || balance <= 0.01) {
      yearlySchedule.push({
        year: Math.ceil(month / 12),
        principalPaid: yearPrincipal,
        interestPaid: yearInterest,
        endingBalance: balance,
      });
      yearPrincipal = 0;
      yearInterest = 0;
    }
  }

  return {
    baseMonthlyPayment,
    totalMonthlyPayment: baseMonthlyPayment + extra,
    totalPaid,
    totalInterest,
    interestSaved: Math.max(0, baseTotalInterest - totalInterest),
    monthsToPayoff: month,
    monthsSaved: Math.max(0, totalMonths - month),
    yearlySchedule,
  };
}

export interface CompoundInput {
  initialAmount: number;
  monthlyContribution: number;
  annualRatePercent: number;
  years: number;
  compoundsPerYear: number;
}

export interface CompoundYearRow {
  year: number;
  balance: number;
  contributed: number;
  interestEarned: number;
}

export interface CompoundResult {
  finalBalance: number;
  totalContributed: number;
  totalInterest: number;
  yearlyGrowth: CompoundYearRow[];
}

export function calculateCompoundInterest(input: CompoundInput): CompoundResult {
  const initial = Math.max(0, input.initialAmount);
  const monthly = Math.max(0, input.monthlyContribution);
  const rate = Math.max(0, input.annualRatePercent) / 100;
  const years = Math.max(1, Math.min(60, Math.round(input.years)));
  const n = Math.max(1, input.compoundsPerYear);

  let balance = initial;
  let contributed = initial;
  const yearlyGrowth: CompoundYearRow[] = [];

  // Simulate month-by-month with effective monthly rate matching compounding frequency
  const effectiveAnnual = Math.pow(1 + rate / n, n) - 1;
  const monthlyRate = Math.pow(1 + effectiveAnnual, 1 / 12) - 1;

  for (let y = 1; y <= years; y += 1) {
    for (let m = 1; m <= 12; m += 1) {
      balance = balance * (1 + monthlyRate) + monthly;
      contributed += monthly;
    }
    yearlyGrowth.push({
      year: y,
      balance,
      contributed,
      interestEarned: Math.max(0, balance - contributed),
    });
  }

  return {
    finalBalance: balance,
    totalContributed: contributed,
    totalInterest: Math.max(0, balance - contributed),
    yearlyGrowth,
  };
}

export interface FreelanceInput {
  targetMonthlyTakeHome: number;
  monthlyBusinessExpenses: number;
  taxRatePercent: number;
  billableHoursPerWeek: number;
  vacationWeeksPerYear: number;
  projectHours: number;
  bufferPercent: number;
}

export interface FreelanceResult {
  workingWeeksPerYear: number;
  billableHoursPerYear: number;
  requiredMonthlyRevenue: number;
  requiredAnnualRevenue: number;
  hourlyRate: number;
  dayRate: number;
  projectBaseQuote: number;
  projectRecommendedQuote: number;
}

export function calculateFreelanceRate(input: FreelanceInput): FreelanceResult {
  const takeHome = Math.max(0, input.targetMonthlyTakeHome);
  const expenses = Math.max(0, input.monthlyBusinessExpenses);
  const taxRate = Math.min(80, Math.max(0, input.taxRatePercent)) / 100;
  const hoursPerWeek = Math.max(1, input.billableHoursPerWeek);
  const vacationWeeks = Math.min(48, Math.max(0, input.vacationWeeksPerYear));

  const workingWeeksPerYear = Math.max(1, 52 - vacationWeeks);
  const billableHoursPerYear = workingWeeksPerYear * hoursPerWeek;

  const grossTakeHomeMonthly = takeHome / Math.max(0.01, 1 - taxRate);
  const requiredMonthlyRevenue = grossTakeHomeMonthly + expenses;
  const requiredAnnualRevenue = requiredMonthlyRevenue * 12;

  const hourlyRate = requiredAnnualRevenue / billableHoursPerYear;
  const dayRate = hourlyRate * 8;

  const projectHours = Math.max(0, input.projectHours);
  const buffer = Math.max(0, input.bufferPercent) / 100;
  const projectBaseQuote = hourlyRate * projectHours;
  const projectRecommendedQuote = projectBaseQuote * (1 + buffer);

  return {
    workingWeeksPerYear,
    billableHoursPerYear,
    requiredMonthlyRevenue,
    requiredAnnualRevenue,
    hourlyRate,
    dayRate,
    projectBaseQuote,
    projectRecommendedQuote,
  };
}

export interface FreelancerWorkbenchResult {
  workingWeeksPerYear: number;
  billableHoursPerWeek: number;
  billableHoursPerYear: number;
  requiredAnnualRevenue: number;
  requiredMonthlyRevenue: number;
  monthlyTaxSetAside: number;
  hourlyRate: number;
  dayRate: number;
  projectBaseQuote: number;
  projectRecommendedQuote: number;
  projectDeposit: number;
  retainerMonthlyPrice: number;
  retainerOverageRate: number;
}

export function calculateFreelancerWorkbench(
  state: FreelancerState
): FreelancerWorkbenchResult {
  const safe = (value: number, fallback = 0): number =>
    Number.isFinite(value) ? value : fallback;

  const takeHome = Math.max(0, safe(state.targetMonthlyTakeHome));
  const expenses = Math.max(0, safe(state.monthlyBusinessExpenses));
  const taxRate = Math.min(80, Math.max(0, safe(state.taxRatePercent))) / 100;

  const workHoursPerWeek = Math.max(1, safe(state.workHoursPerWeek, 40));
  const utilization =
    Math.min(100, Math.max(1, safe(state.billableUtilizationPercent, 70))) / 100;
  const vacationWeeks = Math.min(48, Math.max(0, safe(state.vacationWeeksPerYear)));
  const holidays = Math.min(60, Math.max(0, safe(state.holidaysPerYear)));

  const workingWeeksPerYear = Math.max(1, 52 - vacationWeeks - holidays / 5);
  const billableHoursPerWeek = workHoursPerWeek * utilization;
  const billableHoursPerYear = Math.max(1, workingWeeksPerYear * billableHoursPerWeek);

  const grossTakeHomeMonthly = takeHome / Math.max(0.01, 1 - taxRate);
  const monthlyTaxSetAside = grossTakeHomeMonthly - takeHome;
  const requiredMonthlyRevenue = grossTakeHomeMonthly + expenses;
  const requiredAnnualRevenue = requiredMonthlyRevenue * 12;

  const hourlyRate = requiredAnnualRevenue / billableHoursPerYear;
  const dayRate = hourlyRate * 8;

  const projectHours = Math.max(0, safe(state.projectHours));
  const revisionCushion = Math.max(0, safe(state.revisionCushionPercent)) / 100;
  const depositRate = Math.min(100, Math.max(0, safe(state.depositPercent))) / 100;

  const projectBaseQuote = hourlyRate * projectHours;
  const projectRecommendedQuote = projectBaseQuote * (1 + revisionCushion);
  const projectDeposit = projectRecommendedQuote * depositRate;

  const retainerHours = Math.max(0, safe(state.retainerHoursPerMonth));
  const retainerDiscount =
    Math.min(90, Math.max(0, safe(state.retainerDiscountPercent))) / 100;
  const overageMultiplier = Math.max(1, safe(state.overageMultiplier, 1));

  const retainerMonthlyPrice = hourlyRate * retainerHours * (1 - retainerDiscount);
  const retainerOverageRate = hourlyRate * overageMultiplier;

  return {
    workingWeeksPerYear,
    billableHoursPerWeek,
    billableHoursPerYear,
    requiredAnnualRevenue,
    requiredMonthlyRevenue,
    monthlyTaxSetAside,
    hourlyRate,
    dayRate,
    projectBaseQuote,
    projectRecommendedQuote,
    projectDeposit,
    retainerMonthlyPrice,
    retainerOverageRate,
  };
}

export interface TipSplitInput {
  subtotal: number;
  taxPercent: number;
  tipPercent: number;
  people: number;
  roundUpPerPerson: boolean;
}

export interface TipSplitResult {
  taxAmount: number;
  tipAmount: number;
  grandTotal: number;
  perPersonExact: number;
  perPersonFinal: number;
}

export function calculateTipSplit(input: TipSplitInput): TipSplitResult {
  const subtotal = Math.max(0, input.subtotal);
  const taxAmount = subtotal * (Math.max(0, input.taxPercent) / 100);
  const tipAmount = subtotal * (Math.max(0, input.tipPercent) / 100);
  const grandTotal = subtotal + taxAmount + tipAmount;
  const people = Math.max(1, Math.round(input.people));
  const perPersonExact = grandTotal / people;
  const perPersonFinal = input.roundUpPerPerson
    ? Math.ceil(perPersonExact)
    : perPersonExact;

  return {
    taxAmount,
    tipAmount,
    grandTotal,
    perPersonExact,
    perPersonFinal,
  };
}
