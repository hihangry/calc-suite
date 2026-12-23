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

export function evaluateScratchpad(
  text: string,
  defaultCurrency: CurrencyCode,
  rates: ExchangeRates = DEFAULT_USD_RATES
): ScratchpadLineResult[] {
  const lines = text.split(/\r?\n/);
  const vars = new Map<string, number>();
  let sectionRunningSum = 0;
  let lastNumericValue = 0;
  const results: ScratchpadLineResult[] = [];

  for (let i = 0; i < lines.length; i += 1) {
    const raw = lines[i];
    const trimmed = raw.trim();

    if (!trimmed) {
      sectionRunningSum = 0;
      results.push({ lineNumber: i + 1, raw, kind: "empty", displayValue: "" });
      continue;
    }

    if (trimmed.startsWith("#") || trimmed.startsWith("//")) {
      sectionRunningSum = 0;
      results.push({ lineNumber: i + 1, raw, kind: "comment", displayValue: "" });
      continue;
    }

    // Strip inline comment after //
    let work = trimmed.replace(/\s+\/\/.*$/, "").trim();

    // Check variable assignment: `my_var = ...` or `my var: ...`
    let variableName: string | undefined;
    const assignMatch = work.match(/^([a-zA-Z_][a-zA-Z0-9_\s]{0,24})\s*=\s*(.+)$/);
    if (assignMatch) {
      variableName = assignMatch[1].trim().replace(/\s+/g, "_");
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
        work = work.split(sym).join("");
      }
    }
    const codeMatch = work.match(/\b(PHP|USD|EUR|GBP|JPY|SGD|AUD)\b/i);
    if (codeMatch) {
      sourceCurrency = codeMatch[1].toUpperCase() as CurrencyCode;
      work = work.replace(new RegExp(`\\b${codeMatch[1]}\\b`, "gi"), "");
    }

    // Remove thousand commas in numbers (e.g., 15,000 -> 15000)
    work = work.replace(/(\d),(\d{3})\b/g, "$1$2").replace(/(\d),(\d{3})\b/g, "$1$2");

    // Natural language helpers
    // 1) "sum" / "total" / "subtotal"
    if (/^(sum|total|subtotal)$/i.test(work)) {
      const val = sectionRunningSum;
      const outCurrency = targetCurrency ?? sourceCurrency ?? defaultCurrency;
      const converted =
        targetCurrency && sourceCurrency && targetCurrency !== sourceCurrency
          ? (val / rates[sourceCurrency]) * rates[targetCurrency]
          : targetCurrency && targetCurrency !== defaultCurrency
            ? (val / rates[defaultCurrency]) * rates[targetCurrency]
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
    work = work.replace(/\b(prev|last)\b/gi, String(lastNumericValue));

    // 3) Substitute known variables (longest names first)
    const sortedVars = [...vars.entries()].sort((a, b) => b[0].length - a[0].length);
    for (const [name, val] of sortedVars) {
      work = work.replace(new RegExp(`\\b${name}\\b`, "gi"), `(${val})`);
    }

    // 4) Handle "X% tip on Y" or "X% of Y"
    work = work.replace(
      /([0-9.]+)\s*%\s*(?:tip|tax|margin|discount)?\s*(?:of|on)\s*([0-9.()+\-*/\s]+)/gi,
      (_, pct, base) => `((${pct}/100)*(${base.trim()}))`
    );

    // 5) Handle "split N ways" / "divided by N"
    work = work.replace(/\b(?:split|divided by)\s+([0-9.]+)\s*(?:ways|people|persons)?/gi, "/ $1");

    // 6) Handle "X + Y%" and "X - Y%" (e.g., 15000 + 20% margin -> 15000 * (1 + 20/100))
    work = work.replace(/([+-])\s*([0-9.]+)\s*%/g, (_, sign, pct) => {
      return sign === "+" ? `*(1+(${pct}/100))` : `*(1-(${pct}/100))`;
    });

    // 7) Standalone percentages like `25%` -> `(25/100)`
    work = work.replace(/([0-9.]+)\s*%/g, "($1/100)");

    // 8) Replace natural operators: `x` / `×` / `times` -> `*`, `÷` -> `/`, `plus` -> `+`, `minus` -> `-`
    work = work
      .replace(/×/g, "*")
      .replace(/÷/g, "/")
      .replace(/\btimes\b/gi, "*")
      .replace(/\bplus\b/gi, "+")
      .replace(/\bminus\b/gi, "-")
      .replace(/(\d)\s+x\s+(\d)/gi, "$1 * $2");

    // 9) Strip descriptive label words (e.g., "100 cups * 38 + 2 baristas * 3 hrs * 220")
    const cleaned = work.replace(/[a-zA-Z_]+/g, " ").trim();

    if (!cleaned || !/\d/.test(cleaned)) {
      results.push({ lineNumber: i + 1, raw, kind: "comment", displayValue: "" });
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
      sectionRunningSum += val;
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
    } catch {
      results.push({
        lineNumber: i + 1,
        raw,
        kind: "error",
        displayValue: "—",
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
