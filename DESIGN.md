---
name: CalcSuite
description: Calm, document-like financial workbench for service pricing, personal finance, natural-math scratchpad, and client quotes.
colors:
  emerald-primary: "#059669"
  emerald-deep: "#047857"
  emerald-tint: "#ecfdf5"
  obsidian-canvas: "#090a0c"
  obsidian-surface: "#111317"
  paper-canvas: "#f7f8f9"
  paper-surface: "#ffffff"
  neutral-rail: "#f1f3f5"
  hairline-border: "#e2e6eb"
  control-border: "#cbd2da"
  ink-primary: "#0b0d10"
  ink-secondary: "#424a53"
  ink-muted: "#6e7781"
  deficit-crimson: "#dc2626"
  caution-amber: "#d97706"
typography:
  display:
    fontFamily: "Bricolage Grotesque, system-ui, -apple-system, sans-serif"
    fontSize: "3rem"
    fontWeight: 600
    lineHeight: 1.08
    letterSpacing: "-0.025em"
  figure:
    fontFamily: "JetBrains Mono, ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "2.25rem"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "-0.025em"
    fontFeature: "\"tnum\" 1"
  headline:
    fontFamily: "Bricolage Grotesque, system-ui, -apple-system, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Bricolage Grotesque, system-ui, -apple-system, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.35
  body:
    fontFamily: "Manrope, system-ui, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Manrope, system-ui, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.4
  caption:
    fontFamily: "Manrope, system-ui, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 500
    lineHeight: 1.35
rounded:
  sm: "6px"
  md: "8px"
  lg: "12px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.emerald-primary}"
    textColor: "{colors.paper-surface}"
    rounded: "{rounded.md}"
    padding: "8px 14px"
  button-primary-hover:
    backgroundColor: "{colors.emerald-deep}"
  button-secondary:
    backgroundColor: "{colors.paper-surface}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.md}"
    padding: "8px 14px"
  input-field:
    backgroundColor: "{colors.paper-canvas}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.md}"
    padding: "8px 12px"
  ledger-panel:
    backgroundColor: "{colors.paper-surface}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.lg}"
    padding: "24px"
---

# Design System: CalcSuite

## Overview
**Creative North Star: "The Calm Ledger"**

CalcSuite is designed as a quiet, document-like financial workbench calibrated to the clarity and inline-editing ease of Notion and Coda. Rather than stacking repetitive monochrome stat boxes and multi-layered horizontal tab bars, every module pairs a clean input workspace on the left with a sticky live-summary ledger on the right so operators see the consequence of every number the moment they change it.

The system rejects heavy card-in-card nesting, decorative gradients, and equal-weight metric grids. Hairline slate rules, crisp tabular numerals, and a single cobalt primary accent carry focus across all four modules—Service Pricing, Finance, Smart Scratchpad, and Quote Builder—with full dark-mode parity and crisp print output for client quotes.

**Key Characteristics:**
- Persistent 256px left navigation rail on desktop with contextual nested sub-steps and a clean slide-over drawer on mobile
- Responsive two-column split-view calculators pairing direct-manipulation sliders and inline tables with one sticky `HeroLedger`
- Single-accent cobalt primary language reserved strictly for active navigation, primary actions, and focus rings
- Global tabular numerals (`font-variant-numeric: tabular-nums`) across all numeric inputs, tables, and live totals

## Colors
A restrained light-slate palette grounded in pure white working surfaces over a cool slate canvas, punctuated by one cobalt primary accent and semantic profit/loss ink.

### Primary
- **Cobalt Primary** (`#2563eb`): Primary CTA buttons, active slider thumbs, focus rings, and brand mark.
- **Cobalt Deep** (`#1d4ed8`): Hover state for primary actions and active navigation text (`--accent-ink`).
- **Cobalt Tint** (`#eff6ff`): Soft background fill for active sidebar items, selected service tabs, and text selection.

### Neutral
- **Slate Canvas** (`#f8fafc` / dark `#0b0f17`): Main application ground and recessed input fill.
- **Paper Surface** (`#ffffff` / dark `#111827`): Elevated document sheets, sidebar rail, and sticky `HeroLedger` cards.
- **Slate Subtle** (`#f1f5f9` / dark `#1e293b`): Hover rows, segmented control tracks, and syntax code chips.
- **Hairline Border** (`#e2e8f0` / dark `#1e293b`): Structural dividers, table rules, and card outlines.
- **Control Border** (`#cbd5e1` / dark `#334155`): Interactive input and secondary button outlines.
- **Ink Primary** (`#0f172a` / dark `#f8fafc`): Headings, primary numeric figures, and table totals.
- **Ink Secondary** (`#475569` / dark `#cbd5e1`): Field labels, inactive nav items, and supporting prose.
- **Ink Muted** (`#64748b` / dark `#94a3b8`): Subtitles, inline hints, and table headers.

### Semantic
- **Profit Emerald** (`#059669` / dark `#34d399`): Positive profit margins, interest saved, and compound growth bars.
- **Deficit Crimson** (`#dc2626` / dark `#f87171`): Negative margins, destructive delete hover states, and reset actions.
- **Caution Amber** (`#d97706` / dark `#fbbf24`): Tight-margin health warnings in What-If simulations.

### Named Rules
**The One-Hero-Figure Rule.** Every calculator view surfaces one display-scale decision number in the sticky `HeroLedger` and demotes all supporting numbers to compact hairline key–value rows.

**The Accent Discipline Rule.** Cobalt appears only on primary actions, active navigation/selection states, focus rings, and slider controls—never as decorative card fills.

## Typography
**UI Sans:** `Inter, system-ui, -apple-system, BlinkMacSystemFont, sans-serif`. **Numeric & Scratchpad Mono:** `JetBrains Mono, ui-monospace, SFMono-Regular, Menlo, monospace`. Clean, neutral workhorse faces keep attention on the operator's numbers rather than typographic ornament.

### Hierarchy
- **Display (`HeroLedger` value)** (600, `2.25rem`, `1.15`, `-0.025em`, `tabular-nums`): The single headline figure per calculator (recommended price, monthly payment, hourly rate, per-person split).
- **Headline (`h1`)** (600, `1.5rem`, `1.25`, `-0.02em`): Module and step document headers.
- **Title (`h2`)** (600, `0.875rem`, `1.4`): Section and table headers inside document cards.
- **Body** (400, `0.875rem`, `1.5`): Form inputs, table cells, and descriptive subtitles.
- **Label** (500, `0.75rem`, `1.4`): Field labels, compact toolbar buttons, and sidebar sub-steps.

## Layout
- **App Shell:** Fixed 256px left navigation rail (`lg:w-64`) on desktop (`≥1024px`) with a `max-w-6xl` centered content workspace (`px-4 py-6 sm:px-8 sm:py-8`). On viewports below `1024px`, the rail collapses into a 56px sticky top bar with a slide-over navigation drawer and compact inline sub-step pills.
- **Split-View Workbench:** Primary calculators use a two-column grid (`xl:grid-cols-[1fr_360px] gap-6 items-start`), keeping editable inputs and inline tables on the left and a sticky `HeroLedger` (`xl:sticky xl:top-8`) on the right.
- **Spacing Rhythm:** 24px (`1.5rem`) between major page sections and card interiors (`p-6`), 16px (`1rem`) between form fields (`gap-4`), and 8px (`0.5rem`) between tightly coupled controls.

## Elevation & Depth
CalcSuite uses crisp hairline borders and subtle surface contrast (`Slate Canvas` vs. `Paper Surface`) rather than heavy drop shadows.

**Shadow Vocabulary:**
- **Subtle Ledger Lift** (`0 1px 2px rgba(15, 23, 42, 0.05)`): Applied to `HeroLedger`, `SmartScratchpad` sheet, and active segmented toggle buttons.
- **Popover Float** (`0 10px 15px -3px rgba(15, 23, 42, 0.1), 0 4px 6px -4px rgba(15, 23, 42, 0.1)`): Applied to overflow menus and mobile drawers.

## Shapes
- **Document Cards & Ledgers:** Gently rounded 12px corners (`rounded-xl`) with 1px `Hairline Border`.
- **Inputs, Selects & Buttons:** Crisp 8px corners (`rounded-lg`) with 1px `Control Border`.
- **Nested Chips & Segmented Items:** Compact 6px corners (`rounded-md`).
- **Proportional Split Bars & Slider Tracks:** Full pill radius (`9999px`) at 6px–10px height.

## Components
- **Primary Button:** Confident cobalt action trigger; 8px radius, `#2563eb` fill (`#1d4ed8` hover), white 600-weight 12px text, `8px 14px` padding, 2px cobalt focus-visible ring.
- **Secondary Button:** Quiet utility control; 8px radius, `#ffffff` fill with 1px `#cbd5e1` border, `#0f172a` text, `#f1f5f9` hover fill.
- **Input & Select:** Calm recessed form control; 8px radius, `#f8fafc` ground transitioning to `#ffffff` on focus with `#2563eb` border and soft 15% focus halo; numeric inputs enforce `JetBrains Mono` + `tabular-nums`.
- **RangeSlider:** Direct-manipulation scrubber with 6px track, 16px cobalt thumb with 2px white border, and right-aligned monospace value readout.
- **HeroLedger:** Signature sticky right-hand summary panel combining one 36px monospace headline figure, semantic subtext, optional proportional bar, hairline `dl` key–value rows, and an optional primary next-step CTA.
- **Sidebar Rail (`AppHeader`):** Persistent left navigation with brand header, 4 module links, nested left-bordered sub-steps for the active module, and bottom currency + theme controls.

## Do's and Don'ts

### Do:
- **Do** pair editable calculator inputs on the left with a sticky `HeroLedger` on the right on desktop (`xl:grid-cols-[1fr_360px]`).
- **Do** enforce `font-mono-nums` (`JetBrains Mono` + `tabular-nums`) on every numeric input, table column, and summary figure.
- **Do** preserve `@media print` clarity on `.print-sheet` in Quote Builder by hiding `.no-print`, `header`, and `aside`.
- **Do** keep dark mode token-driven via `:root` and `html.dark` CSS custom properties in `src/index.css`.

### Don't:
- **Don't** stack 4 equal-weight `StatCard` boxes when one primary decision figure should lead the view.
- **Don't** nest bordered cards inside bordered cards; use hairline dividers (`divide-y divide-[var(--border-subtle)]`) inside a single document card instead.
- **Don't** add extra horizontal tab bars on desktop for sub-steps that already live in the left sidebar rail.
- **Don't** use cobalt primary fills for inactive controls or decorative badges.
