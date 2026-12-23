import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from "react";

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] ${className}`}
    >
      {children}
    </div>
  );
}

export function FieldLabel({
  children,
  hint,
  htmlFor,
  required,
}: {
  children: ReactNode;
  hint?: string;
  htmlFor?: string;
  required?: boolean;
}) {
  return (
    <div className="mb-1.5 flex items-baseline justify-between gap-2">
      <label
        htmlFor={htmlFor}
        className="text-[13px] font-medium text-[var(--ink-secondary)]"
      >
        {children}
        {required && (
          <span
            className="ml-0.5 font-semibold text-[var(--negative)]"
            aria-hidden="true"
          >
            *
          </span>
        )}
      </label>
      {hint && (
        <span className="text-[11px] text-[var(--ink-muted)]">{hint}</span>
      )}
    </div>
  );
}

export function Input({
  className = "",
  prefix,
  suffix,
  invalid,
  ...props
}: Omit<InputHTMLAttributes<HTMLInputElement>, "prefix"> & {
  prefix?: string;
  suffix?: string;
  invalid?: boolean;
}) {
  const numericClass = props.type === "number" ? "font-mono-nums" : "";
  const borderClass = invalid
    ? "border-[var(--negative)]/60 focus-within:border-[var(--negative)] focus:border-[var(--negative)]"
    : "border-[var(--border-strong)] hover:border-slate-400 focus-within:border-[var(--accent)] focus:border-[var(--accent)] dark:hover:border-slate-500";

  if (prefix || suffix) {
    return (
      <div
        className={`flex items-center rounded-lg border bg-[var(--bg-canvas)] transition-colors focus-within:bg-[var(--bg-surface)] focus-within:ring-2 focus-within:ring-[var(--accent)]/15 ${borderClass}`}
      >
        {prefix && (
          <span className="select-none pl-3 text-sm font-medium text-[var(--ink-muted)]">
            {prefix}
          </span>
        )}
        <input
          {...props}
          className={`w-full bg-transparent px-3 py-2.5 text-[15px] text-[var(--ink-primary)] outline-none placeholder:text-[var(--ink-muted)] ${numericClass} ${className}`}
        />
        {suffix && (
          <span className="select-none pr-3 text-xs font-medium text-[var(--ink-muted)]">
            {suffix}
          </span>
        )}
      </div>
    );
  }

  return (
    <input
      {...props}
      className={`w-full rounded-lg border bg-[var(--bg-canvas)] px-3.5 py-2.5 text-[15px] text-[var(--ink-primary)] outline-none transition-colors placeholder:text-[var(--ink-muted)] focus:bg-[var(--bg-surface)] focus:ring-2 focus:ring-[var(--accent)]/15 ${borderClass} ${numericClass} ${className}`}
    />
  );
}

export function Select({
  className = "",
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={`w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-[15px] text-[var(--ink-primary)] outline-none transition-colors hover:border-slate-400 focus:border-[var(--accent)] focus:bg-[var(--bg-surface)] focus:ring-2 focus:ring-[var(--accent)]/15 dark:hover:border-slate-500 ${className}`}
    >
      {children}
    </select>
  );
}

export function RangeSlider({
  label,
  valueDisplay,
  min,
  max,
  step = 1,
  value,
  onChange,
  hint,
}: {
  label: string;
  valueDisplay: string;
  min: number;
  max: number;
  step?: number;
  value: number;
  onChange: (next: number) => void;
  hint?: string;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-xs font-medium text-[var(--ink-secondary)]">
          {label}
          {hint && (
            <span className="ml-1.5 font-normal text-[var(--ink-muted)]">
              · {hint}
            </span>
          )}
        </span>
        <span className="font-mono-nums text-xs font-semibold text-[var(--accent-ink)]">
          {valueDisplay}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="cs-range"
      />
    </div>
  );
}

export interface LedgerRow {
  label: string;
  value: string;
  tone?: "neutral" | "positive" | "negative" | "accent";
  bold?: boolean;
}

export function HeroLedger({
  label,
  value,
  subtext,
  tone = "neutral",
  rows,
  children,
  footer,
}: {
  label: string;
  value: string;
  subtext?: string;
  tone?: "neutral" | "positive" | "negative" | "accent";
  rows?: LedgerRow[];
  children?: ReactNode;
  footer?: ReactNode;
}) {
  const subColor =
    tone === "positive"
      ? "text-[var(--positive)]"
      : tone === "negative"
        ? "text-[var(--negative)]"
        : tone === "accent"
          ? "text-[var(--accent-ink)]"
          : "text-[var(--ink-secondary)]";

  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-7 shadow-xs">
      <div className="text-[13px] font-medium text-[var(--ink-muted)]">{label}</div>
      <div className="font-mono-nums mt-2 text-4xl font-semibold tracking-tight text-[var(--ink-primary)] sm:text-[42px]">
        {value}
      </div>
      {subtext && (
        <div className={`mt-2 text-[13px] font-medium ${subColor}`}>{subtext}</div>
      )}

      {children && <div className="mt-5">{children}</div>}

      {rows && rows.length > 0 && (
        <dl className="mt-5 divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]">
          {rows.map((row) => {
            const valTone =
              row.tone === "positive"
                ? "text-[var(--positive)]"
                : row.tone === "negative"
                  ? "text-[var(--negative)]"
                  : row.tone === "accent"
                    ? "text-[var(--accent-ink)]"
                    : "text-[var(--ink-primary)]";
            return (
              <div
                key={row.label}
                className="flex items-baseline justify-between gap-3 py-3 text-[15px]"
              >
                <dt className="text-[var(--ink-secondary)]">{row.label}</dt>
                <dd
                  className={`font-mono-nums text-right ${
                    row.bold ? "font-semibold" : "font-medium"
                  } ${valTone}`}
                >
                  {row.value}
                </dd>
              </div>
            );
          })}
        </dl>
      )}

      {footer && <div className="mt-5 pt-4 border-t border-[var(--border-subtle)]">{footer}</div>}
    </div>
  );
}

export function StatCard({
  label,
  value,
  subtext,
  tone = "neutral",
}: {
  label: string;
  value: string;
  subtext?: string;
  tone?: "neutral" | "positive" | "negative";
}) {
  const valueColor =
    tone === "positive"
      ? "text-[var(--positive)]"
      : tone === "negative"
        ? "text-[var(--negative)]"
        : "text-[var(--ink-primary)]";

  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <div className="text-xs font-medium text-[var(--ink-muted)]">{label}</div>
      <div
        className={`font-mono-nums mt-1.5 text-2xl font-semibold tracking-tight ${valueColor}`}
      >
        {value}
      </div>
      {subtext && (
        <div className="mt-1 text-xs text-[var(--ink-muted)]">{subtext}</div>
      )}
    </div>
  );
}
