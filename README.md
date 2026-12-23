# CalcSuite

A free, browser-based financial workbench built for **small service businesses** and **freelancers**—with automatic live currency conversion, light/dark mode, and a one-click `A+` large-text accessibility toggle.

Built with **React 19 + TypeScript + Vite + Tailwind CSS v4**. Runs 100% client-side with zero backend or accounts required.

## Two Dedicated Modes

### Business Mode
- **Business Profile:** Business name, owner monthly salary, default profit markup %, tax & safety buffer, and working days.
- **Startup & Equipment:** Cash on hand, one-time startup costs (permits, deposits, branding), and equipment/assets with straight-line monthly depreciation, funding gap, and capital payback tracking.
- **Team & Payroll:** Salaried employees with headcount, monthly wages, and employer taxes/benefits burden %.
- **Unit Costs & Services & Pricing:** Reusable materials/shift labor feeding into per-service break-even and markup pricing.
- **Monthly Bills & Monthly Summary:** Full monthly projection showing Gross Margin %, Break-Even Revenue, Monthly Payroll, Equipment Depreciation, Net Profit, and Capital Payback (months).
- **What-If & Goals:** Interactive profit simulator, 3-scenario view, break-even chart, and reverse goal solver.

### Freelancer Mode
- **Hourly & Day Rates:** Calculate minimum hourly rate, day rate, required monthly income, and monthly tax set-aside using weekly hours, paid client time %, vacation, and holidays.
- **Projects & Retainers:** Price fixed-scope client projects (with revision cushion and deposit) and monthly retainers (with reserved hours and overage rates).

### Shared Tools
- **Smart Scratchpad:** Natural-language math editor supporting variables, markups/discounts, splits, `subtotal`/`prev`, live currency conversions, and an expandable **Guide Book**.
- **Quote Builder:** Import priced services or freelancer packages directly into a print-ready PDF proposal or zero-backend shareable client link (`?quote=...`).
- **Finance Calculators:** Loans & Mortgages (with yearly payoff breakdown), Savings & Growth, and Tip & Bill Split.
- **Live Currency Conversion:** Automatically converts all figures across `PHP`, `USD`, `EUR`, `GBP`, `JPY`, `SGD`, and `AUD` using live FX rates (with offline fallback).

## Run Locally

```bash
npm install
npm run dev
```

## Test & Build

```bash
npm test
npm run build
```
