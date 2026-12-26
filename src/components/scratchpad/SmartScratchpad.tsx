import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Eraser,
  Plus,
  RotateCcw,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useLocalStorage } from "../../hooks/useLocalStorage";
import { DEFAULT_USD_RATES, type ExchangeRates } from "../../lib/currency";
import {
  evaluateScratchpad,
  getCurrencyReferenceNote,
  SCRATCHPAD_PRESETS,
} from "../../lib/scratchpadEngine";
import type { CurrencyCode } from "../../types/calculator";
import { Card } from "../ui/Primitives";

export function SmartScratchpad({
  currency,
  rates = DEFAULT_USD_RATES,
}: {
  currency: CurrencyCode;
  rates?: ExchangeRates;
}) {
  const [text, setText] = useLocalStorage<string>(
    "calcsuite:scratchpad:v1",
    SCRATCHPAD_PRESETS[0].content
  );
  const [copiedLine, setCopiedLine] = useState<number | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [clearedBackup, setClearedBackup] = useState<string | null>(null);
  const undoTimerRef = useRef<number | null>(null);
  const mobileInputRefs = useRef<Array<HTMLInputElement | null>>([]);

  const lines = useMemo(
    () => evaluateScratchpad(text, currency, rates),
    [text, currency, rates]
  );
  const rawLines = useMemo(() => text.split(/\r?\n/), [text]);
  const lineCount = Math.max(14, lines.length + 2);

  useEffect(() => {
    return () => {
      if (undoTimerRef.current !== null) {
        window.clearTimeout(undoTimerRef.current);
      }
    };
  }, []);

  const dismissUndoToast = () => {
    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }
    setClearedBackup(null);
  };

  const handleClear = () => {
    if (!text.trim()) {
      setText("");
      return;
    }
    setClearedBackup(text);
    setText("");
    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
    }
    undoTimerRef.current = window.setTimeout(() => {
      setClearedBackup(null);
      undoTimerRef.current = null;
    }, 8000);
  };

  const handleUndoClear = () => {
    if (clearedBackup !== null) {
      setText(clearedBackup);
      dismissUndoToast();
    }
  };

  const updateLineAt = (index: number, value: string) => {
    const next = [...rawLines];
    next[index] = value;
    setText(next.join("\n"));
  };

  const handleMobileKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    index: number
  ) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const input = e.currentTarget;
      const start = input.selectionStart ?? rawLines[index].length;
      const end = input.selectionEnd ?? start;
      const before = rawLines[index].slice(0, start);
      const after = rawLines[index].slice(end);
      const next = [...rawLines];
      next.splice(index, 1, before, after);
      setText(next.join("\n"));
      requestAnimationFrame(() => {
        const nextEl = mobileInputRefs.current[index + 1];
        if (nextEl) {
          nextEl.focus();
          nextEl.setSelectionRange(0, 0);
        }
      });
    } else if (
      e.key === "Backspace" &&
      rawLines[index] === "" &&
      rawLines.length > 1 &&
      index > 0
    ) {
      e.preventDefault();
      const prevLen = rawLines[index - 1].length;
      const next = [...rawLines];
      next.splice(index, 1);
      setText(next.join("\n"));
      requestAnimationFrame(() => {
        const prevEl = mobileInputRefs.current[index - 1];
        if (prevEl) {
          prevEl.focus();
          prevEl.setSelectionRange(prevLen, prevLen);
        }
      });
    } else if (e.key === "ArrowUp" && index > 0) {
      e.preventDefault();
      mobileInputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowDown" && index < rawLines.length - 1) {
      e.preventDefault();
      mobileInputRefs.current[index + 1]?.focus();
    }
  };

  const handleMobilePaste = (
    e: React.ClipboardEvent<HTMLInputElement>,
    index: number
  ) => {
    const pasted = e.clipboardData.getData("text");
    if (!pasted.includes("\n")) return;
    e.preventDefault();
    const input = e.currentTarget;
    const start = input.selectionStart ?? rawLines[index].length;
    const end = input.selectionEnd ?? start;
    const before = rawLines[index].slice(0, start);
    const after = rawLines[index].slice(end);
    const pastedLines = pasted.split(/\r?\n/);
    pastedLines[0] = before + pastedLines[0];
    pastedLines[pastedLines.length - 1] =
      pastedLines[pastedLines.length - 1] + after;
    const next = [...rawLines];
    next.splice(index, 1, ...pastedLines);
    setText(next.join("\n"));
  };

  const addMobileLine = () => {
    const next = [...rawLines, ""];
    setText(next.join("\n"));
    requestAnimationFrame(() => {
      mobileInputRefs.current[next.length - 1]?.focus();
    });
  };

  const copyLineValue = async (lineNum: number, val: string) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopiedLine(lineNum);
      setTimeout(() => setCopiedLine(null), 1200);
    } catch {
      // Ignore clipboard failure
    }
  };

  const copyAll = async () => {
    const formatted = lines
      .map((l) => (l.kind === "value" ? `${l.raw}  →  ${l.displayValue}` : l.raw))
      .join("\n");
    try {
      await navigator.clipboard.writeText(formatted);
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 1500);
    } catch {
      // Ignore clipboard failure
    }
  };

  const insertSnippet = (snippet: string) => {
    setText((prev) => (prev.trim().length > 0 ? `${prev.trimEnd()}\n${snippet}` : snippet));
  };

  return (
    <div className="space-y-6">
      {/* Document Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[var(--ink-primary)] sm:text-2xl">
            Smart Scratchpad
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">
            Type plain-English notes, variables, percentages, and currency conversions—answers update live beside each line.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={copyAll}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-subtle)]"
          >
            {copiedAll ? (
              <Check className="h-3.5 w-3.5 text-[var(--positive)]" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-[var(--ink-muted)]" />
            )}
            {copiedAll ? "Copied sheet" : "Copy sheet"}
          </button>
          <button
            type="button"
            onClick={handleClear}
            disabled={!text.trim()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--negative)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Eraser className="h-3.5 w-3.5" />
            Clear
          </button>
        </div>
      </div>

      {/* Undo Clear Toast */}
      {clearedBackup !== null && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs shadow-xs"
        >
          <span className="text-[var(--ink-secondary)]">
            Scratchpad cleared.
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleUndoClear}
              className="inline-flex items-center gap-1 rounded-md bg-[var(--accent-soft)] px-2.5 py-1 font-semibold text-[var(--accent-ink)] transition-colors hover:opacity-90"
            >
              <RotateCcw className="h-3 w-3" />
              Undo
            </button>
            <button
              type="button"
              onClick={dismissUndoToast}
              aria-label="Dismiss notification"
              className="rounded-md p-1 text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Presets Strip */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-[var(--ink-muted)]">Examples:</span>
        {SCRATCHPAD_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => {
              dismissUndoToast();
              setText(preset.content);
            }}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-medium text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent-ink)]"
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Responsive Sheet: Paired inline rows on mobile (< md), Split sheet + gutter on desktop (md+) */}
      <Card className="overflow-hidden shadow-xs">
        {/* Mobile (< md): Row-by-row paired input + inline live answer */}
        <div className="divide-y divide-[var(--border-subtle)] bg-[var(--bg-surface)] md:hidden">
          {lines.map((line, index) => (
            <div key={line.lineNumber} className="px-3.5 py-2">
              <div className="flex items-center gap-2">
                <input
                  ref={(el) => {
                    mobileInputRefs.current[index] = el;
                  }}
                  type="text"
                  value={rawLines[index] ?? ""}
                  onChange={(e) => updateLineAt(index, e.target.value)}
                  onKeyDown={(e) => handleMobileKeyDown(e, index)}
                  onPaste={(e) => handleMobilePaste(e, index)}
                  spellCheck={false}
                  aria-label={`Line ${line.lineNumber}`}
                  placeholder={
                    index === 0 && rawLines.length === 1
                      ? "e.g. 5 logos at 3000"
                      : ""
                  }
                  className={`font-mono-nums min-w-0 flex-1 bg-transparent py-1 text-sm outline-none placeholder:text-[var(--ink-muted)] ${
                    line.kind === "comment"
                      ? "font-medium text-[var(--ink-muted)]"
                      : "text-[var(--ink-primary)]"
                  }`}
                />
                {line.kind === "value" && (
                  <button
                    type="button"
                    onClick={() => copyLineValue(line.lineNumber, line.displayValue)}
                    title="Tap to copy result"
                    className="font-mono-nums shrink-0 rounded-md bg-[var(--bg-canvas)] px-2 py-0.5 text-xs font-semibold text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-soft)]"
                  >
                    {copiedLine === line.lineNumber ? (
                      <span className="text-[var(--positive)]">Copied</span>
                    ) : (
                      line.displayValue
                    )}
                  </button>
                )}
                {line.kind === "error" && (
                  <span
                    title={line.hint ?? "Could not evaluate line"}
                    className="font-mono-nums shrink-0 text-xs text-[var(--ink-muted)] opacity-60"
                  >
                    —
                  </span>
                )}
              </div>
              {line.kind === "error" && line.hint && (
                <p className="mt-0.5 text-[11px] text-[var(--ink-muted)]">
                  {line.hint}
                </p>
              )}
            </div>
          ))}
          <div className="bg-[var(--bg-canvas)]/60 px-3.5 py-2">
            <button
              type="button"
              onClick={addMobileLine}
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ink-secondary)] transition-colors hover:text-[var(--accent-ink)]"
            >
              <Plus className="h-3.5 w-3.5" />
              Add line
            </button>
          </div>
        </div>

        {/* Desktop (md+): Split Document Sheet + Live Answer Gutter */}
        <div className="hidden md:grid md:grid-cols-[1fr_240px] md:divide-x md:divide-[var(--border-subtle)]">
          {/* Left: Editor */}
          <div className="relative bg-[var(--bg-surface)]">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={lineCount}
              spellCheck={false}
              placeholder={`Type notes or math here...\nwebsite design: 25000\n5 logos at 3000`}
              className="font-mono-nums block w-full resize-none bg-transparent px-6 py-5 text-sm leading-7 text-[var(--ink-primary)] outline-none placeholder:text-[var(--ink-muted)]"
            />
          </div>

          {/* Right: Live Answers Gutter */}
          <div className="bg-[var(--bg-canvas)] px-5 py-5">
            <div className="space-y-0">
              {lines.map((line) => (
                <div
                  key={line.lineNumber}
                  className="flex h-7 items-center justify-end"
                >
                  {line.kind === "value" && (
                    <button
                      type="button"
                      onClick={() => copyLineValue(line.lineNumber, line.displayValue)}
                      title="Click to copy result"
                      className="font-mono-nums group inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-sm font-semibold text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-soft)]"
                    >
                      {copiedLine === line.lineNumber ? (
                        <span className="text-xs font-medium text-[var(--positive)]">
                          Copied
                        </span>
                      ) : (
                        <>
                          <span>{line.displayValue}</span>
                          <Copy className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-70" />
                        </>
                      )}
                    </button>
                  )}
                  {line.kind === "error" && (
                    <span
                      title={line.hint ?? "Could not evaluate line"}
                      className="font-mono-nums cursor-help text-xs text-[var(--ink-muted)] opacity-60"
                    >
                      —
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Clickable Syntax Reference Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-6 py-3 text-xs text-[var(--ink-muted)]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px]">Click to insert:</span>
            {[
              { code: "item: 120", label: "label", insert: "item: 120" },
              { code: "5 logos at 3000", label: "multiply", insert: "5 logos at 3000" },
              { code: "+ 20% markup", label: "markup", insert: "prev + 20% markup" },
              { code: "+ 30% margin", label: "margin", insert: "prev + 30% margin" },
              { code: "subtotal", label: "rollup", insert: "subtotal" },
              { code: "in USD", label: "convert", insert: "prev in USD" },
            ].map((chip) => (
              <button
                key={chip.code}
                type="button"
                onClick={() => insertSnippet(chip.insert)}
                className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent-ink)]"
              >
                <code className="font-mono-nums font-medium text-[var(--ink-primary)]">
                  {chip.code}
                </code>
                <span>{chip.label}</span>
              </button>
            ))}
          </div>
          <span>{getCurrencyReferenceNote(currency, rates)}</span>
        </div>
      </Card>

      {/* Guide Book — collapsible complete reference */}
      <Card className="overflow-hidden">
        <button
          type="button"
          onClick={() => setGuideOpen((v) => !v)}
          aria-expanded={guideOpen}
          className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left transition-colors hover:bg-[var(--bg-canvas)]/70"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent-ink)]">
              <BookOpen className="h-4 w-4" />
            </div>
            <div>
              <div className="text-sm font-semibold text-[var(--ink-primary)]">
                Guide Book
              </div>
              <div className="text-xs text-[var(--ink-muted)]">
                Everything you can type in the Scratchpad · click any example to insert it
              </div>
            </div>
          </div>

          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[var(--ink-secondary)]">
            {guideOpen ? (
              <>
                Collapse <ChevronUp className="h-4 w-4" />
              </>
            ) : (
              <>
                Expand <ChevronDown className="h-4 w-4" />
              </>
            )}
          </span>
        </button>

        {guideOpen && (
          <div className="border-t border-[var(--border-subtle)] p-6">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  title: "Basic math, powers & brackets",
                  example: "(15,000 + 2,500) * 2\n2 ^ 8",
                  note: "Supports +, -, *, /, ^ (power), parentheses, and commas in numbers",
                },
                {
                  title: "Natural word operators",
                  example: "5 logos at 3000\n500 plus 250\n15000 minus 20% discount",
                  note: "Use at, @, x, times, plus, minus, or ÷ for plain-English math",
                },
                {
                  title: "Math with plain words",
                  example: "12 items * 250\n2 staff * 4 hrs * 220",
                  note: "Unit words around operators are ignored automatically",
                },
                {
                  title: "Named values (variables)",
                  example: "website design: 25000\nrate = 850\n6 hrs * rate",
                  note: "Save a value with label: value or name = value and reuse it below",
                },
                {
                  title: "Markup, margin, tax & discounts",
                  example: "5000 + 20% markup\n5000 + 45% margin\n15000 - 20% off",
                  note: "+ % or + % markup adds on top of cost; + % margin computes true profit margin (cost ÷ (1 - %))",
                },
                {
                  title: "Percent of / on a number",
                  example: "50% of 12000\n10% tip on 2400",
                  note: "Works with % of, % tip on, % tax on, % margin of, or % discount on",
                },
                {
                  title: "Split & divide evenly",
                  example: "4800 split 4 ways\n3600 divided by 3 people",
                  note: "Supports split N ways, split N people, or divided by N",
                },
                {
                  title: "Section totals",
                  example: "1200\n850\nsubtotal",
                  note: "Use sum, total, or subtotal to add lines since the last blank line or heading",
                },
                {
                  title: "Previous answer",
                  example: "prev + 12%\nlast split 3 ways",
                  note: "Use prev or last to keep calculating from the line right above",
                },
                {
                  title: "Currency symbols & codes",
                  example: "$250 * 4\n€120 + 10%",
                  note: "Supports ₱, $, €, £, ¥ or PHP, USD, EUR, GBP, JPY, SGD, AUD",
                },
                {
                  title: "Live currency conversion",
                  example: "15000 in USD\n250 USD to PHP\nsubtotal in EUR",
                  note: "Add in [CODE] or to [CODE] at the end of any line to convert live",
                },
                {
                  title: "Headings & inline notes",
                  example: "# Project estimate\n5000 + 20% // with markup",
                  note: "Start a line with # or // for headings, or add // at the end of a line",
                },
              ].map((item) => (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => insertSnippet(item.example)}
                  className="group flex flex-col justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 text-left transition-colors hover:border-[var(--accent)] hover:bg-[var(--bg-surface)]"
                >
                  <div>
                    <div className="text-xs font-semibold text-[var(--ink-primary)]">
                      {item.title}
                    </div>
                    <pre className="font-mono-nums mt-2 whitespace-pre-wrap rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-2 text-xs text-[var(--accent-ink)] group-hover:border-[var(--accent)]/40">
                      {item.example}
                    </pre>
                  </div>
                  <div className="mt-2 text-[11px] leading-snug text-[var(--ink-muted)]">
                    {item.note}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
