# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary users:** Small service business owners and freelancers who need to price service packages accurately, model personal and freelance finances, run quick math, and generate client quotes without setting up spreadsheets or paid software.
- **Secondary audience:** Portfolio reviewers (recruiters, hiring managers, and prospective clients) evaluating product thinking, usability, and engineering craft.

## Product Purpose

CalcSuite is an all-in-one personal and freelance finance calculator suite that turns everyday pricing, loan, savings, and quoting math into fast, local, privacy-first workflows. Success means a user can open the app, load a template or enter their own numbers, immediately understand their real costs, margins, or monthly payments, and export or share a clean result without sign-ups or friction.

## Positioning

An all-in-one personal and freelance finance calculator suite that runs 100% client-side at $0 cost—combining service-package unit economics, personal/freelance finance calculators, a natural-math scratchpad, and a client quote builder in one private, zero-account web workbench.

## Operating Context

- Used on desktop and mobile browsers for ad-hoc pricing checks, monthly profit modeling, loan/investment planning, and preparing client-ready quotes.
- All user data persists locally in the browser (`localStorage`), with no backend server, authentication, or third-party data collection.
- Evaluators in a portfolio context often land on the app cold and explore sample data (such as the default coffee cart business) to judge clarity, speed, and polish within the first minute.

## Capabilities and Constraints

- **Must preserve:**
  - All four core modules:
    1. **Service Pricing Calculator** (Business & pay, Cost library, Services, Monthly bills, Prices & month, What-If & Goals)
    2. **Finance & Freelance Calculators** (Loan & Mortgage, Compound Interest, Freelance Rate, Tip & Bill Split)
    3. **Smart Scratchpad** (natural-language math with variables, percentages, and currency conversion)
    4. **Quote Builder** (line items, totals, and client-facing quote view)
  - 100% client-side `localStorage` architecture (zero backend, zero accounts, zero paid APIs).
  - Industry starter templates (e.g., RND Coffee Cart and other service presets) for instant onboarding and testing.
  - `Simple` / `Advanced` pricing mode toggle inside Service Pricing.
- **Currently implemented in codebase:**
  - React 19 + TypeScript + Vite + Tailwind CSS v4 (`npm run dev`, `npm test`, `npm run build`).
  - Multi-currency selector (defaulting to `PHP`), light/dark theme toggle, JSON backup export/import, URL-encoded `?quote=` shareable client links, and `@media print` quote sheets.

## Brand Commitments

- **Product name:** CalcSuite.
- **Voice:** Practical, direct, plain-English financial clarity; no jargon-heavy bloat or paywall pressure.
- **Craft bar:** Notion / Coda — calm document-like workspace, clean tables, effortless inline editing, and clean light-slate SaaS conventions executed without clutter.

## Evidence on Hand

- Existing working web application in `src/` with unit-tested math engines (`src/lib/serviceMath.ts`, `src/lib/financeMath.ts`, `src/lib/scratchpadEngine.ts`, `src/lib/quoteShare.ts`) and sample industry templates (`src/data/industryTemplates.ts`, `src/data/sampleServiceData.ts`).
- No external testimonials, user benchmarks, or third-party press on hand—do not fabricate any.

## Product Principles

1. **Private and instant by default:** Every calculation runs locally with zero sign-up wall and immediate feedback.
2. **One coherent suite, not four disconnected tools:** Service costing, personal finance, scratchpad math, and client quoting should feel like parts of one unified workbench.
3. **Clarity over ceremony:** Surface the decision-making number first and reveal advanced modeling controls progressively.
4. **Real-world readiness:** Starter templates and realistic defaults make the app immediately useful on first load for both real operators and portfolio reviewers.
