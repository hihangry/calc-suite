---
name: CalcSuite
description: Calm, document-like financial workbench for service pricing, personal finance, natural-math scratchpad, and client quotes.
colors:
  emerald-primary: "#047857"
  emerald-deep: "#065f46"
  emerald-dark-hover: "#05835b"
  emerald-dark-ink: "#34d399"
  emerald-tint: "#ecfdf5"
  obsidian-canvas: "#090a0c"
  obsidian-surface: "#111317"
  obsidian-elevated: "#161920"
  paper-canvas: "#f7f8f9"
  paper-surface: "#ffffff"
  neutral-rail: "#f1f3f5"
  hairline-border: "#e2e6eb"
  control-border: "#c5cdd6"
  ink-primary: "#0b0d10"
  ink-secondary: "#424a53"
  ink-muted: "#57606a"
  ink-dark-primary: "#f5f7fa"
  ink-dark-secondary: "#b4bcc8"
  ink-dark-muted: "#8d96a5"
  deficit-crimson: "#b91c1c"
  deficit-dark-crimson: "#f87171"
  caution-amber: "#b45309"
  caution-dark-amber: "#fbbf24"
typography:
  display:
    fontFamily: "Bricolage Grotesque, system-ui, -apple-system, sans-serif"
    fontSize: "clamp(2rem, 1.5rem + 1.8vw, 3rem)"
    fontWeight: 600
    lineHeight: 1.08
    letterSpacing: "-0.025em"
  figure:
    fontFamily: "JetBrains Mono, ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "clamp(1.875rem, 1.45rem + 1.25vw, 2.625rem)"
    fontWeight: 600
    lineHeight: 1.12
    letterSpacing: "-0.025em"
    fontFeature: "\"tnum\" 1"
  headline:
    fontFamily: "Bricolage Grotesque, system-ui, -apple-system, sans-serif"
    fontSize: "clamp(1.25rem, 1.1rem + 0.65vw, 1.625rem)"
    fontWeight: 600
    lineHeight: 1.24
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Bricolage Grotesque, system-ui, -apple-system, sans-serif"
    fontSize: "clamp(1rem, 0.95rem + 0.25vw, 1.125rem)"
    fontWeight: 600
    lineHeight: 1.35
  body:
    fontFamily: "Manrope, system-ui, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Manrope, system-ui, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 500
    lineHeight: 1.4
  caption:
    fontFamily: "Manrope, system-ui, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.35
motion:
  ease-out-expo: "cubic-bezier(0.22, 1, 0.36, 1)"
  ease-spring: "cubic-bezier(0.16, 1, 0.3, 1)"
  dur-fast: "150ms"
  dur-base: "200ms"
  dur-smooth: "240ms"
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
    padding: "8px 16px"
    minHeightMobile: "44px"
  button-primary-hover:
    backgroundColor: "{colors.emerald-deep}"
  button-secondary:
    backgroundColor: "{colors.paper-surface}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
    minHeightMobile: "44px"
  input-field:
    backgroundColor: "{colors.paper-canvas}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.md}"
    padding: "8px 14px"
    minHeightMobile: "44px"
  ledger-panel:
    backgroundColor: "{colors.paper-surface}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.lg}"
    padding: "28px"
---

# Design System: CalcSuite

## Overview
**Creative North Star: "The Calm Ledger"**

CalcSuite is designed as a quiet, document-like financial workbench calibrated to the clarity of Attio and Stripe in light mode and the precision layered surfaces of Linear and Raycast in dark mode. Rather than stacking repetitive monochrome stat boxes and multi-layered horizontal tab bars, every module pairs a clean input workspace on the left with a sticky live-summary ledger on the right so operators see the consequence of every number the moment they change it.

The system rejects heavy card-in-card nesting, decorative gradients, and equal-weight metric grids. Hairline architectural rules, crisp tabular numerals, and a single disciplined emerald primary accent carry focus across all modules—Service Pricing, Personal Finance, Freelancer Rate, Smart Scratchpad, and Quote Builder—with full dark-mode parity, WCAG AA/AAA contrast compliance, and crisp print output for client quotes.

**Key Characteristics:**
- Persistent 256px left navigation rail on desktop with contextual nested sub-steps and a clean slide-over drawer on mobile
- Responsive two-column split-view calculators pairing direct-manipulation sliders and inline tables with one sticky `HeroLedger`
- Single-accent emerald primary language reserved strictly for active navigation, primary actions, slider controls, and focus rings
- Global tabular numerals (`font-variant-numeric: tabular-nums`) across all numeric inputs, tables, and live totals
- Brand mark favicon served from `/logos/calcsuite-logo-1-ledger-monogram.svg`

## Colors & WCAG Contrast Craft
A restrained light-paper and dark-obsidian palette verified against WCAG 2.1 contrast standards across every surface pairing.

### Primary Accent (Emerald)
- **Emerald Primary (`--accent`)**: `#047857` (light & dark fill; **5.48:1** contrast with white button text — passes WCAG AA).
- **Emerald Hover (`--accent-hover`)**: `#065f46` in light mode (**7.6:1** with white text) / `#05835b` in dark mode (**4.77:1** with white text).
- **Emerald Soft (`--accent-soft`)**: `#ecfdf5` in light mode / `rgba(16, 185, 129, 0.14)` in dark mode for active rail pills, selection highlights, and slider readout chips.
- **Emerald Ink (`--accent-ink`) & Focus Ring (`--focus-ring`)**: `#047857` in light mode / `#34d399` in dark mode (**9.7:1** on `#111317`).

### Neutral Surfaces & Borders
- **Canvas (`--bg-canvas`)**: `#f7f8f9` (light) / `#090a0c` (dark)
- **Surface (`--bg-surface`)**: `#ffffff` (light) / `#111317` (dark)
- **Elevated Surface (`--surface-elevated`)**: `#ffffff` (light) / `#161920` (dark) — used for `HeroLedger` and elevated panels
- **Subtle Fill (`--bg-subtle`)**: `#eaeef2` (light) / `#1a1d24` (dark)
- **Navigation Rail (`--bg-rail`)**: `#f1f3f5` (light) / `#0d0f12` (dark)
- **Hairline Border (`--border-hairline`)**: `rgba(11, 13, 16, 0.08)` (light) / `rgba(245, 247, 250, 0.08)` (dark)
- **Subtle Border (`--border-subtle`)**: `#e2e6eb` (light) / `#1f242d` (dark)
- **Control Border (`--border-strong`)**: `#c5cdd6` (light) / `#323a48` (dark)

### Ink Hierarchy
- **Ink Primary (`--ink-primary`)**: `#0b0d10` (light, **19.5:1** AAA) / `#f5f7fa` (dark, **17.6:1** AAA)
- **Ink Secondary (`--ink-secondary`)**: `#424a53` (light, **8.9:1** AAA) / `#b4bcc8` (dark, **9.7:1** AAA)
- **Ink Muted (`--ink-muted`)**: `#57606a` (light, **6.0:1+** AA+ across all light surfaces) / `#8d96a5` (dark, **5.6:1+** AA+ across all dark surfaces)

### Semantic Status
- **Profit Emerald (`--positive`)**: `#047857` (light, **5.48:1** AA) / `#34d399` (dark, **9.7:1** AAA)
- **Deficit Crimson (`--negative`)**: `#b91c1c` (light, **6.48:1** AA+) / `#f87171` (dark, **5.6:1** AA)
- **Caution Amber (`--warning`)**: `#b45309` (light, **5.02:1** AA) / `#fbbf24` (dark, **10.4:1** AAA)

### Named Rules
**The One-Hero-Figure Rule.** Every calculator view surfaces one display-scale decision number in the sticky `HeroLedger` and demotes all supporting numbers to compact hairline key–value rows.

**The Accent Discipline Rule.** Emerald appears only on primary actions, active navigation/selection states, focus rings, slider controls, and the `HeroLedger` top hairline—never as decorative card fills.

## Typography & Fluid Scaling
Three purpose-built Google Fonts loaded with `display=swap` in `index.html`:
- **Display & Headings (`--font-display`)**: `Bricolage Grotesque` (weights `500`, `600`, `700`) — expressive editorial precision for titles and module headers.
- **UI & Body (`--font-sans`)**: `Manrope` (weights `400`, `500`, `600`, `700`) — clean geometric legibility for forms, prose, and labels.
- **Figures & Scratchpad (`--font-mono`)**: `JetBrains Mono` (weights `400`, `500`, `600`) with `font-variant-numeric: tabular-nums` — rock-steady column alignment across live calculations.

### Bounded Fluid Type Scale (`clamp()`)
Unbounded `vw` scaling is strictly avoided so text never shrinks below legible floors on laptops or blows up on `768px` tablets:
- **Root Scale**: `clamp(15px, 14.5px + 0.2vw, 17px)` (and `clamp(17px, 16.5px + 0.25vw, 20px)` in `html.text-large` accessibility mode).
- **`.text-fluid-display`**: `clamp(2rem, 1.5rem + 1.8vw, 3rem)`, `1.08` line-height, `-0.025em` tracking.
- **`.text-fluid-figure`**: `clamp(1.875rem, 1.45rem + 1.25vw, 2.625rem)`, `1.12` line-height, `-0.025em` tracking, `tabular-nums`.
- **`.text-fluid-headline`**: `clamp(1.25rem, 1.1rem + 0.65vw, 1.625rem)`, `1.24` line-height, `-0.02em` tracking.
- **`.text-fluid-title`**: `clamp(1rem, 0.95rem + 0.25vw, 1.125rem)`, `1.35` line-height, `-0.01em` tracking.

## Motion, Tactile States & Accessibility
- **Curated Easing Curves**:
  - `--ease-out-expo: cubic-bezier(0.22, 1, 0.36, 1)` for state transitions, borders, surfaces, and press feedback.
  - `--ease-spring: cubic-bezier(0.16, 1, 0.3, 1)` for slider thumbs and subtle micro-interactions.
- **Duration Tiers**: `--dur-fast: 150ms`, `--dur-base: 200ms`, `--dur-smooth: 240ms`. Only GPU-composited properties (`transform`, `opacity`, `color`, `background-color`, `border-color`, `box-shadow`) are transitioned.
- **Tactile Press**: Interactive buttons apply `active:scale-[0.985]` for physical responsiveness without layout shift.
- **Keyboard Focus Visibility**: Global `:focus-visible { outline: 2px solid var(--focus-ring); outline-offset: 2px; }`. Never remove outlines without a high-contrast replacement ring.
- **Touch Targets**: All primary form inputs, selects, and buttons enforce `40px–44px` minimum height on mobile viewports (`min-h-[44px] sm:min-h-[40px]`).
- **Reduced Motion**: Global `@media (prefers-reduced-motion: reduce)` collapses all transition and animation durations to `0.01ms` and disables smooth scroll inertia.

## Layout & Elevation
- **App Shell**: Fixed 256px left navigation rail (`lg:w-64`) on desktop (`≥1024px`) with a `max-w-6xl` centered content workspace. Below `1024px`, collapses into a sticky top bar with a slide-over drawer.
- **Split-View Workbench**: Primary calculators pair editable inputs on the left with a sticky `HeroLedger` (`xl:grid-cols-[1fr_360px] gap-6 items-start`, `xl:sticky xl:top-8`).
- **Layered Elevation & Dark Inner Highlight**:
  - `.cs-card-surface` uses `--shadow-card` (subtle contact shadow in light mode; crisp `inset 0 1px 0 rgba(255, 255, 255, 0.06)` top edge highlight in dark mode).
  - `.cs-ledger-surface` elevates `HeroLedger` on `--surface-elevated` with `--shadow-ledger` and a 2px semantic top accent hairline.

## Components (`src/components/ui/Primitives.tsx`)
- **`Button`**: Four clear variants (`primary`, `secondary`, `ghost`, `danger`) and three sizes (`sm`, `md`, `lg`), 40–44px mobile hit targets, `active:scale-[0.985]`, and crisp `:focus-visible` ring.
- **`Card` / `SectionCard` / `DocumentCard`**: Calm hairline containers with zero card-in-card clutter; `SectionCard` adds an optional header bar with `title`, `subtitle`, and `action`; `DocumentCard` applies `divide-y` hairline dividers.
- **`Input` & `Select`**: Recessed `--bg-canvas` controls transitioning to `--bg-surface` on focus with 2px `--focus-ring` halo, `aria-invalid` support, comfortable 44px mobile height, and automatic `font-mono-nums` on numeric inputs.
- **`RangeSlider`**: Accessible `<label htmlFor>` binding via `useId()`, pill-framed monospace value readout, 36px touch wrapper, and spring-animated thumb.
- **`HeroLedger`**: Signature sticky summary panel with a 2px top accent hairline, tracked uppercase eyebrow, `.text-fluid-figure` hero value, semantic subtext, hairline `dl` key–value rows, and optional footer slot.
- **`StatCard`**: Compact secondary metric tile on `.cs-card-surface` with tabular figures.

## Do's and Don'ts

### Do:
- **Do** pair editable calculator inputs on the left with a sticky `HeroLedger` on the right on desktop (`xl:grid-cols-[1fr_360px]`).
- **Do** enforce `font-mono-nums` (`JetBrains Mono` + `tabular-nums`) on every numeric input, table column, and summary figure.
- **Do** use bounded `clamp()` utility classes (`.text-fluid-display`, `.text-fluid-figure`, `.text-fluid-headline`) instead of unbounded `vw` sizing.
- **Do** preserve `@media print` clarity on `.print-sheet` in Quote Builder by hiding `.no-print`, `header`, and `aside`.
- **Do** keep dark mode token-driven via `:root` and `html.dark` CSS custom properties in `src/index.css`.

### Don't:
- **Don't** stack 4 equal-weight `StatCard` boxes when one primary decision figure should lead the view.
- **Don't** nest bordered cards inside bordered cards; use hairline dividers (`divide-y divide-[var(--border-subtle)]`) inside a single `DocumentCard` or `SectionCard` instead.
- **Don't** remove `:focus-visible` outlines or drop interactive controls below `40px–44px` hit targets on mobile.
- **Don't** use emerald primary fills for inactive controls or decorative badges.
