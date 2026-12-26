export type LogoVariant = 1 | 2 | 3;

export interface BrandLogoProps {
  variant?: LogoVariant;
  size?: number;
  className?: string;
  title?: string;
}

export function BrandLogo({
  variant = 1,
  size = 32,
  className = "",
  title,
}: BrandLogoProps) {
  const accessibilityProps = title
    ? { role: "img" as const, "aria-label": title }
    : { "aria-hidden": true as const };

  if (variant === 2) {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 40 40"
        width={size}
        height={size}
        fill="none"
        className={`shrink-0 ${className}`.trim()}
        {...accessibilityProps}
      >
        {title ? <title>{title}</title> : null}
        <rect
          x="3"
          y="3"
          width="20"
          height="15"
          rx="4"
          fill="var(--bg-subtle, #1e242c)"
          stroke="var(--border-strong, #475569)"
          strokeWidth="1.25"
        />
        <rect
          x="7"
          y="9.5"
          width="10"
          height="2"
          rx="1"
          fill="var(--ink-muted, #64748b)"
        />
        <rect
          x="26"
          y="3"
          width="11"
          height="15"
          rx="4"
          fill="var(--bg-subtle, #1e242c)"
          stroke="var(--border-strong, #475569)"
          strokeWidth="1.25"
        />
        <rect
          x="3"
          y="21"
          width="11"
          height="16"
          rx="4"
          fill="var(--bg-subtle, #1e242c)"
          stroke="var(--border-strong, #475569)"
          strokeWidth="1.25"
        />
        <rect
          x="17"
          y="21"
          width="20"
          height="16"
          rx="4"
          fill="var(--accent, #059669)"
        />
        <rect x="23" y="26" width="8" height="2" rx="1" fill="#ffffff" />
        <rect x="23" y="30" width="8" height="2" rx="1" fill="#ffffff" />
      </svg>
    );
  }

  if (variant === 3) {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 40 40"
        width={size}
        height={size}
        fill="none"
        className={`shrink-0 ${className}`.trim()}
        {...accessibilityProps}
      >
        {title ? <title>{title}</title> : null}
        <path
          d="M6 12L20 4L34 12"
          stroke="var(--ink-primary, #0b0d10)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect
          x="11"
          y="16"
          width="18"
          height="3"
          rx="1.5"
          fill="var(--accent, #059669)"
        />
        <rect
          x="11"
          y="21"
          width="18"
          height="3"
          rx="1.5"
          fill="var(--ink-primary, #0b0d10)"
        />
        <path
          d="M6 28L20 36L34 28"
          stroke="var(--accent, #059669)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  // Variant 1 (default): "The Calm Ledger" Monogram
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 40 40"
      width={size}
      height={size}
      fill="none"
      className={`shrink-0 ${className}`.trim()}
      {...accessibilityProps}
    >
      {title ? <title>{title}</title> : null}
      <rect x="2" y="2" width="36" height="36" rx="10" fill="#0b0d10" />
      <rect
        x="2.5"
        y="2.5"
        width="35"
        height="35"
        rx="9.5"
        stroke="var(--border-strong, #334155)"
        strokeWidth="1"
      />
      <path
        d="M27 12H15C12.7909 12 11 13.7909 11 16V24C11 26.2091 12.7909 28 15 28H27"
        stroke="#f5f7fa"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="17" y="17" width="11" height="2" rx="1" fill="#94a3b8" />
      <rect
        x="17"
        y="21"
        width="14"
        height="3"
        rx="1.5"
        fill="var(--accent, #10b981)"
      />
    </svg>
  );
}
