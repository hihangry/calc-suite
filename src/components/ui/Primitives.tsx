import {
  useId,
  useState,
  type ButtonHTMLAttributes,
  type ChangeEvent,
  type FocusEvent,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
} from "react";

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`cs-card-surface rounded-xl ${className}`}>
      {children}
    </div>
  );
}

export function SectionCard({
  title,
  subtitle,
  action,
  children,
  className = "",
}: {
  title?: ReactNode;
  subtitle?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`cs-card-surface rounded-xl ${className}`}>
      {(title || subtitle || action) && (
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-subtle)] px-5 py-4 sm:px-6">
          <div className="min-w-0">
            {title && (
              <h2 className="text-fluid-title font-semibold text-[var(--ink-primary)]">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="mt-0.5 text-[13px] text-[var(--ink-muted)]">
                {subtitle}
              </p>
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      <div className="p-5 sm:p-6">{children}</div>
    </section>
  );
}

export function DocumentCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <article
      className={`cs-card-surface rounded-xl divide-y divide-[var(--border-subtle)] ${className}`}
    >
      {children}
    </article>
  );
}

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export function Button({
  variant = "secondary",
  size = "md",
  className = "",
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
}) {
  const variantClasses: Record<ButtonVariant, string> = {
    primary:
      "border border-transparent bg-[var(--accent)] text-white shadow-xs hover:bg-[var(--accent-hover)]",
    secondary:
      "border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:border-[var(--ink-muted)] hover:bg-[var(--bg-subtle)]/60",
    ghost:
      "border border-transparent bg-transparent text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]",
    danger:
      "border border-[var(--negative)]/30 bg-transparent text-[var(--negative)] hover:border-[var(--negative)] hover:bg-[var(--negative)]/10",
  };

  const sizeClasses: Record<ButtonSize, string> = {
    sm: "min-h-[40px] sm:min-h-[34px] px-3 py-1.5 text-xs gap-1.5",
    md: "min-h-[44px] sm:min-h-[38px] px-4 py-2 text-[13px] gap-2",
    lg: "min-h-[44px] px-5 py-2.5 text-sm gap-2",
  };

  return (
    <button
      type={type}
      {...props}
      className={`inline-flex items-center justify-center rounded-lg font-semibold active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] disabled:pointer-events-none disabled:opacity-50 ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
    />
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
        <span className="text-xs text-[var(--ink-muted)]">{hint}</span>
      )}
    </div>
  );
}

export function Input({
  className = "",
  prefix,
  suffix,
  invalid,
  value,
  onChange,
  onFocus,
  onBlur,
  placeholder,
  ...props
}: Omit<InputHTMLAttributes<HTMLInputElement>, "prefix"> & {
  prefix?: string;
  suffix?: string;
  invalid?: boolean;
}) {
  const isControlledNumber = props.type === "number" && value !== undefined;
  const [isFocused, setIsFocused] = useState(false);
  const [draft, setDraft] = useState("");

  const numericClass = props.type === "number" ? "font-mono-nums" : "";
  const borderClass = invalid
    ? "border-[var(--negative)]/70 focus-within:border-[var(--negative)] focus-within:ring-[var(--negative)]/20 focus:border-[var(--negative)] focus:ring-[var(--negative)]/20"
    : "border-[var(--border-strong)] hover:border-[var(--ink-muted)] focus-within:border-[var(--accent)] focus-within:ring-[var(--focus-ring)]/20 focus:border-[var(--accent)] focus:ring-[var(--focus-ring)]/20";

  const isZeroValue = value === 0 || value === "0";
  const resolvedValue = isControlledNumber
    ? isFocused
      ? draft
      : isZeroValue
        ? ""
        : value
    : value;
  const resolvedPlaceholder =
    isControlledNumber && placeholder === undefined ? "0" : placeholder;

  const handleFocus = (e: FocusEvent<HTMLInputElement>) => {
    if (isControlledNumber) {
      setIsFocused(true);
      setDraft(isZeroValue ? "" : String(value));
    }
    onFocus?.(e);
  };

  const handleBlur = (e: FocusEvent<HTMLInputElement>) => {
    if (isControlledNumber) {
      setIsFocused(false);
    }
    onBlur?.(e);
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (isControlledNumber) {
      const cleaned = e.target.value.replace(/^(-?)0+(?=\d)/, "$1");
      if (cleaned !== e.target.value) {
        e.target.value = cleaned;
      }
      setDraft(cleaned);
    }
    onChange?.(e);
  };

  const sharedInputProps = {
    ...props,
    value: resolvedValue,
    placeholder: resolvedPlaceholder,
    onFocus: handleFocus,
    onBlur: handleBlur,
    onChange: handleChange,
    "aria-invalid": invalid || props["aria-invalid"],
  };

  if (prefix || suffix) {
    return (
      <div
        className={`flex min-h-[44px] sm:min-h-[40px] items-center rounded-lg border bg-[var(--bg-canvas)] transition-[background-color,border-color,box-shadow] duration-[var(--dur-fast)] ease-[var(--ease-out-expo)] focus-within:bg-[var(--bg-surface)] focus-within:ring-2 ${borderClass}`}
      >
        {prefix && (
          <span
            className="select-none pl-3.5 text-sm font-medium text-[var(--ink-muted)]"
            aria-hidden="true"
          >
            {prefix}
          </span>
        )}
        <input
          {...sharedInputProps}
          className={`w-full bg-transparent px-3 py-2 text-[15px] text-[var(--ink-primary)] outline-none placeholder:text-[var(--ink-muted)] ${numericClass} ${className}`}
        />
        {suffix && (
          <span
            className="select-none pr-3.5 text-xs font-medium text-[var(--ink-muted)]"
            aria-hidden="true"
          >
            {suffix}
          </span>
        )}
      </div>
    );
  }

  return (
    <input
      {...sharedInputProps}
      className={`min-h-[44px] sm:min-h-[40px] w-full rounded-lg border bg-[var(--bg-canvas)] px-3.5 py-2 text-[15px] text-[var(--ink-primary)] outline-none transition-[background-color,border-color,box-shadow] duration-[var(--dur-fast)] ease-[var(--ease-out-expo)] placeholder:text-[var(--ink-muted)] focus:bg-[var(--bg-surface)] focus:ring-2 ${borderClass} ${numericClass} ${className}`}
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
      className={`min-h-[44px] sm:min-h-[40px] w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 py-2 text-[15px] text-[var(--ink-primary)] outline-none transition-[background-color,border-color,box-shadow] duration-[var(--dur-fast)] ease-[var(--ease-out-expo)] hover:border-[var(--ink-muted)] focus:border-[var(--accent)] focus:bg-[var(--bg-surface)] focus:ring-2 focus:ring-[var(--focus-ring)]/20 ${className}`}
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
  const sliderId = useId();

  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <label
          htmlFor={sliderId}
          className="text-[13px] font-medium text-[var(--ink-secondary)]"
        >
          {label}
          {hint && (
            <span className="ml-1.5 font-normal text-[var(--ink-muted)]">
              · {hint}
            </span>
          )}
        </label>
        <span className="font-mono-nums rounded-md bg-[var(--accent-soft)] px-2 py-0.5 text-xs font-semibold text-[var(--accent-ink)]">
          {valueDisplay}
        </span>
      </div>
      <div className="flex min-h-[36px] items-center">
        <input
          id={sliderId}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="cs-range"
        />
      </div>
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

  const topRuleColor =
    tone === "negative"
      ? "bg-[var(--negative)]"
      : tone === "positive" || tone === "accent"
        ? "bg-[var(--accent)] dark:bg-[var(--accent-ink)]"
        : "bg-[var(--accent)]/60 dark:bg-[var(--accent-ink)]/50";

  return (
    <div className="cs-ledger-surface relative overflow-hidden rounded-xl p-6 sm:p-7">
      <div
        className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] ${topRuleColor}`}
        aria-hidden="true"
      />

      <div className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--ink-muted)]">
        {label}
      </div>
      <div className="text-fluid-figure mt-2 font-semibold text-[var(--ink-primary)]">
        {value}
      </div>
      {subtext && (
        <div className={`mt-2 text-[13px] font-medium ${subColor}`}>
          {subtext}
        </div>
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
                className="flex items-baseline justify-between gap-3 py-3 text-[14px] sm:text-[15px]"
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

      {footer && (
        <div className="mt-5 border-t border-[var(--border-subtle)] pt-4">
          {footer}
        </div>
      )}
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
    <div className="cs-card-surface rounded-xl p-4 sm:p-5">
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
