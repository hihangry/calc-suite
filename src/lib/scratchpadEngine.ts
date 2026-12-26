import {
  CURRENCIES,
  DEFAULT_USD_RATES,
  formatMoney,
  type ExchangeRates,
} from "./currency";
import type { CurrencyCode } from "../types/calculator";

export interface ScratchpadLineResult {
  lineNumber: number;
  raw: string;
  kind: "empty" | "comment" | "value" | "error";
  variableName?: string;
  numericValue?: number;
  displayValue: string;
  currency?: CurrencyCode;
  hint?: string;
}

const CURRENCY_SYMBOL_MAP: Record<string, CurrencyCode> = {
  "₱": "PHP",
  "$": "USD",
  "€": "EUR",
  "£": "GBP",
  "¥": "JPY",
};

function tokenizeAndEval(expr: string): number {
  // Safe recursive-descent arithmetic parser: supports +, -, *, /, ^, parentheses, unary +/-
  let pos = 0;
  const src = expr.replace(/\s+/g, "");

  function parseExpression(): number {
    let left = parseTerm();
    while (pos < src.length && (src[pos] === "+" || src[pos] === "-")) {
      const op = src[pos++];
      const right = parseTerm();
      left = op === "+" ? left + right : left - right;
    }
    return left;
  }

  function parseTerm(): number {
    let left = parsePower();
    while (pos < src.length && (src[pos] === "*" || src[pos] === "/")) {
      const op = src[pos++];
      const right = parsePower();
      if (op === "/") {
        if (right === 0) throw new Error("Division by zero");
        left = left / right;
      } else {
        left = left * right;
      }
    }
    return left;
  }

  function parsePower(): number {
    let base = parseUnary();
    if (pos < src.length && src[pos] === "^") {
      pos++;
      const exp = parsePower();
      base = Math.pow(base, exp);
    }
    return base;
  }

  function parseUnary(): number {
    if (src[pos] === "+") {
      pos++;
      return parseUnary();
    }
    if (src[pos] === "-") {
      pos++;
      return -parseUnary();
    }
    return parsePrimary();
  }

  function parsePrimary(): number {
    if (src[pos] === "(") {
      pos++;
      const val = parseExpression();
      if (src[pos] !== ")") throw new Error("Unmatched parenthesis");
      pos++;
      return val;
    }
    const start = pos;
    while (pos < src.length && /[0-9.]/.test(src[pos])) {
      pos++;
    }
    if (pos === start) throw new Error("Unexpected token");
    const num = Number(src.slice(start, pos));
    if (!Number.isFinite(num)) throw new Error("Invalid number");
    return num;
  }

  if (!src) throw new Error("Empty expression");
  const result = parseExpression();
  if (pos !== src.length) throw new Error("Unexpected trailing input");
  return result;
}

interface SectionEntry {
  variableName?: string;
  value: number;
  currency?: CurrencyCode;
}

export function evaluateScratchpad(
  text: string,
  defaultCurrency: CurrencyCode,
  rates: ExchangeRates = DEFAULT_USD_RATES
): ScratchpadLineResult[] {
  const lines = text.split(/\r?\n/);
  const vars = new Map<string, number>();
  let sectionEntries: SectionEntry[] = [];
  let referencedVarsInSection = new Set<string>();
  let lastNumericValue = 0;
  const results: ScratchpadLineResult[] = [];

  for (let i = 0; i < lines.length; i += 1) {
    const raw = lines[i];
    const trimmed = raw.trim();

    if (!trimmed) {
      sectionEntries = [];
      referencedVarsInSection = new Set();
      results.push({ lineNumber: i + 1, raw, kind: "empty", displayValue: "" });
      continue;
    }

    if (trimmed.startsWith("#") || trimmed.startsWith("//")) {
      sectionEntries = [];
      referencedVarsInSection = new Set();
      results.push({ lineNumber: i + 1, raw, kind: "comment", displayValue: "" });
      continue;
    }

    // Strip inline comment after //
    let work = trimmed.replace(/\s+\/\/.*$/, "").trim();

    // Check variable assignment: `my_var = ...` or `my var: ...`
    let variableName: string | undefined;
    const assignMatch = work.match(/^([a-zA-Z_][a-zA-Z0-9_\s-]{0,32})\s*(?:=|:)\s*(.+)$/);
    if (assignMatch) {
      variableName = assignMatch[1].trim().replace(/[\s-]+/g, "_");
      work = assignMatch[2].trim();
    }

    // Detect target currency conversion at end: `in USD`, `to PHP`
    let targetCurrency: CurrencyCode | undefined;
    const convMatch = work.match(/\b(?:in|to)\s+(PHP|USD|EUR|GBP|JPY|SGD|AUD)\b/i);
    if (convMatch) {
      targetCurrency = convMatch[1].toUpperCase() as CurrencyCode;
      work = work.replace(convMatch[0], "").trim();
    }

    // Detect source currency symbol or code
    let sourceCurrency: CurrencyCode | undefined;
    for (const [sym, code] of Object.entries(CURRENCY_SYMBOL_MAP)) {
      if (work.includes(sym)) {
        sourceCurrency = code;
        work = work.split(sym).join(" ");
      }
    }
    const codeMatch = work.match(/\b(PHP|USD|EUR|GBP|JPY|SGD|AUD)\b/i);
    if (codeMatch) {
      sourceCurrency = codeMatch[1].toUpperCase() as CurrencyCode;
      work = work.replace(new RegExp(`\\b${codeMatch[1]}\\b`, "gi"), " ");
    }

    // Remove thousand commas in numbers (e.g., 15,000 -> 15000)
    work = work
      .replace(/(\d),(\d{3})(?!\d)/g, "$1$2")
      .replace(/(\d),(\d{3})(?!\d)/g, "$1$2");

    // Natural language helpers
    // 1) "sum" / "total" / "subtotal"
    if (/^(sum|total|subtotal)$/i.test(work.trim())) {
      const val = sectionEntries.reduce((acc, entry) => {
        if (entry.variableName && referencedVarsInSection.has(entry.variableName)) {
          return acc;
        }
        return acc + entry.value;
      }, 0);
      const sectionCurrency = sectionEntries.find(
        (e) => !e.variableName || !referencedVarsInSection.has(e.variableName)
      )?.currency;
      const baseCurrency = sourceCurrency ?? sectionCurrency ?? defaultCurrency;
      const outCurrency = targetCurrency ?? baseCurrency;
      const converted =
        targetCurrency && targetCurrency !== baseCurrency
          ? (val / rates[baseCurrency]) * rates[targetCurrency]
          : val;
      if (variableName) vars.set(variableName.toLowerCase(), converted);
      lastNumericValue = converted;
      results.push({
        lineNumber: i + 1,
        raw,
        kind: "value",
        variableName,
        numericValue: converted,
        currency: outCurrency,
        displayValue: formatMoney(converted, outCurrency),
      });
      continue;
    }

    // 2) Replace `prev` / `last` with previous line's result
    work = work.replace(/\b(prev|last)\b/gi, `(${lastNumericValue})`);

    // 3) Substitute known variables (longest names first) and track references in current section
    const sortedVars = [...vars.entries()].sort((a, b) => b[0].length - a[0].length);
    for (const [name, val] of sortedVars) {
      const varPattern = new RegExp(`\\b${name.replace(/_/g, "[_\\s]+")}\\b`, "gi");
      if (varPattern.test(work)) {
        referencedVarsInSection.add(name);
        work = work.replace(varPattern, `(${val})`);
      }
    }

    // 4) Handle "X% tip/tax/margin/discount of/on Y"
    work = work.replace(
      /([0-9.]+)\s*%\s*(?:(?:tip|tax|margin|discount|markup|fee|deposit)\s+)?(?:of|on)\s+([0-9.()+\-*/\s]+)/gi,
      (_, pct, base) => `((${pct}/100)*(${base.trim()}))`
    );

    // 5) Handle "split N ways" / "divided by N"
    work = work.replace(
      /\b(?:split|divided\s+by)\s+([0-9.]+)\s*(?:ways|people|persons)?\b/gi,
      "/ $1"
    );

    // 6) Replace natural operators BEFORE percentage-of-base detection
    //    Supports `5 logos at 3000`, `5 items @ 3000`, `3 hours x 850`, `plus`, `minus`, `times`, `×`, `÷`
    work = work
      .replace(/×/g, "*")
      .replace(/÷/g, "/")
      .replace(/\btimes\b/gi, "*")
      .replace(/\bplus\b/gi, "+")
      .replace(/\bminus\b/gi, "-")
      .replace(
        /(\d+(?:\.\d+)?|\))\s*(?:[a-zA-Z_]+\s+)*?(?:@|\b(?:at|x)\b)\s*(?=[0-9.(])/gi,
        "$1 * "
      );

    // 7) Handle true profit margin: `X + Y% margin` -> `X / (1 - Y/100)`
    work = work.replace(
      /\+\s*([0-9.]+)\s*%\s*(?:profit\s+)?margin\b/gi,
      (_, pct) => `/(1-(${pct}/100))`
    );

    // 8) Handle "X + Y% [markup|tax|tip|...]" and "X - Y% [discount|off|fee|...]"
    work = work.replace(
      /([+-])\s*([0-9.]+)\s*%(?:\s+(?:markup|tax|tip|fee|buffer|vat|gst|interest|discount|off|less)\b)?/gi,
      (_, sign, pct) => {
        return sign === "+" ? `*(1+(${pct}/100))` : `*(1-(${pct}/100))`;
      }
    );

    // 9) Standalone percentages like `25%` -> `(25/100)`
    work = work.replace(/([0-9.]+)\s*%/g, "($1/100)");

    // 10) Strip remaining descriptive label words (e.g., "100 cups * 38 + 2 baristas * 3 hrs * 220")
    const cleaned = work.replace(/[a-zA-Z_]+/g, " ").trim();

    if (!cleaned || !/\d/.test(cleaned)) {
      results.push({ lineNumber: i + 1, raw, kind: "comment", displayValue: "" });
      continue;
    }

    // 11) CRITICAL: Never silently concatenate two numbers separated only by words/spaces
    if (/(\d|\))\s+(\d|\()/.test(cleaned)) {
      results.push({
        lineNumber: i + 1,
        raw,
        kind: "error",
        displayValue: "—",
        hint: "Add an operator (at, *, +, -, /) between numbers",
      });
      continue;
    }

    try {
      let val = tokenizeAndEval(cleaned);
      const fromCurr = sourceCurrency ?? defaultCurrency;
      let outCurrency: CurrencyCode | undefined = targetCurrency ?? sourceCurrency;

      if (targetCurrency && targetCurrency !== fromCurr) {
        val = (val / rates[fromCurr]) * rates[targetCurrency];
        outCurrency = targetCurrency;
      }

      if (variableName) {
        vars.set(variableName.toLowerCase(), val);
      }
      sectionEntries.push({
        variableName: variableName?.toLowerCase(),
        value: val,
        currency: outCurrency,
      });
      lastNumericValue = val;

      const displayValue = outCurrency
        ? formatMoney(val, outCurrency)
        : Number.isInteger(val)
          ? val.toLocaleString("en-US")
          : val.toLocaleString("en-US", {
              minimumFractionDigits: 0,
              maximumFractionDigits: 2,
            });

      results.push({
        lineNumber: i + 1,
        raw,
        kind: "value",
        variableName,
        numericValue: val,
        currency: outCurrency,
        displayValue,
      });
    } catch (err) {
      const message =
        err instanceof Error && err.message === "Division by zero"
          ? "Cannot divide by zero"
          : "Check expression syntax";
      results.push({
        lineNumber: i + 1,
        raw,
        kind: "error",
        displayValue: "—",
        hint: message,
      });
    }
  }

  return results;
}

export const SCRATCHPAD_PRESETS: { id: string; label: string; content: string }[] = [
  {
    id: "coffee-event",
    label: "Coffee Cart Event",
    content: `# Weekend Wedding Quote (120 cups)
cups = 120
cup_cost = 38
baristas = 2 * 4 hrs * ₱220
transport = ₱850

direct_cost = cups * cup_cost + baristas + transport
quote_price = direct_cost + 45% margin
quote_price in USD`,
  },
  {
    id: "freelance-sprint",
    label: "Freelance Website Sprint",
    content: `# Client Website Redesign
hourly_rate = ₱850
design = 12 hrs * hourly_rate
frontend = 24 hrs * hourly_rate
qa_deploy = 6 hrs * hourly_rate
subtotal
total_with_buffer = prev + 20%
deposit_50 = 50% of total_with_buffer
total_with_buffer in USD`,
  },
  {
    id: "dinner-split",
    label: "Team Dinner Split",
    content: `# Friday Team Dinner
food = ₱3,850
drinks = ₱1,450
subtotal
with_tax_and_tip = prev + 12% + 10%
with_tax_and_tip split 6 ways`,
  },
];

export function getCurrencyReferenceNote(
  code: CurrencyCode,
  rates: ExchangeRates = DEFAULT_USD_RATES
): string {
  const rate = rates[code] ?? DEFAULT_USD_RATES[code];
  return `FX rate: 1 USD ≈ ${CURRENCIES[code].symbol}${rate.toFixed(2)}`;
}
