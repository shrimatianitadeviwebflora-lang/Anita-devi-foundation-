export type AuthoritySealId = "registered" | "80g" | "csr" | "reports";

/**
 * High-contrast vector authority emblems locked to Foundation green & forest ink tokens.
 * Match the four statutory trust symbols: rosette check, 80G Tax Free seal, CSR filing,
 * and annual report analytics.
 */
export function AuthoritySeal({
  id,
  className = "size-[4.5rem]",
}: {
  id: AuthoritySealId;
  className?: string;
}) {
  if (id === "registered") {
    return (
      <svg viewBox="0 0 80 80" fill="none" aria-hidden="true" className={className}>
        {/* Ribbon tails */}
        <path d="M28 47L21 72L32 66L38 74L41 51Z" className="fill-brand-action" />
        <path d="M52 47L59 72L48 66L42 74L39 51Z" className="fill-brand-ink" />
        {/* 16-point scalloped rosette badge */}
        <path
          d="M40 7L44.8 11.4L51.1 9.6L53.6 15.6L59.9 16.5L59.7 23L65.1 26.5L62.3 32.4L65.8 37.9L60.9 42.1L61.9 48.5L55.6 50.3L53.9 56.6L47.4 55.6L43.4 60.7L37.8 57.2L31.9 60.1L28.4 54.6L21.9 54.9L20.9 48.4L14.8 46L16.5 39.7L12.1 34.9L16.3 29.8L14.1 23.7L20.1 20.9L20.6 14.4L27.1 14.2L30.2 8.5L36.3 10.9L40 7Z"
          className="fill-brand"
        />
        <circle cx="40" cy="34" r="18.5" className="fill-brand-ink" />
        <circle cx="40" cy="34" r="15" className="stroke-brand" strokeWidth="2" />
        <path
          d="M32.5 34.5L37.5 39.5L48.5 28.5"
          className="stroke-background"
          strokeWidth="3.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (id === "80g") {
    return (
      <svg viewBox="0 0 80 80" fill="none" aria-hidden="true" className={className}>
        {/* Multi-tooth jagged stamp outer ring */}
        <path
          d="M40 5L44.2 10.3L50.4 7.7L52.3 14.1L58.9 13.7L58.5 20.4L64.8 22.2L62.2 28.4L67.5 32.6L63.1 37.7L66.7 43.4L60.8 46.8L62.2 53.3L55.6 54.5L54.7 61.1L48 60.1L44.8 66L38.7 62.9L33.5 67L29.1 61.9L22.7 63.8L20.4 57.5L13.8 57.1L13.9 50.4L7.7 48.2L10.2 42L5 37.5L9.5 32.5L6.1 26.6L12.1 23.4L11 16.8L17.6 15.8L18.8 9.2L25.5 10.4L29 4.6L35 7.9L40 5Z"
          transform="translate(3 4.5)"
          className="fill-brand-ink"
        />
        <circle cx="40" cy="40" r="24" className="fill-brand" />
        <circle cx="40" cy="40" r="20.5" className="stroke-brand-ink" strokeWidth="1.8" />
        <text
          x="40"
          y="37"
          textAnchor="middle"
          className="fill-brand-ink font-display font-extrabold"
          fontSize="14.5"
          letterSpacing="-0.5"
        >
          TAX
        </text>
        <text
          x="40"
          y="51"
          textAnchor="middle"
          className="fill-brand-ink font-display font-extrabold"
          fontSize="13.5"
          letterSpacing="0.2"
        >
          FREE
        </text>
      </svg>
    );
  }

  if (id === "csr") {
    return (
      <svg viewBox="0 0 80 80" fill="none" aria-hidden="true" className={className}>
        <circle cx="40" cy="40" r="33" className="fill-brand" />
        {/* Document */}
        <path
          d="M25 18C25 16.3431 26.3431 15 28 15H46.5L56 24.5V62C56 63.6569 54.6569 65 53 65H28C26.3431 65 25 63.6569 25 62V18Z"
          className="fill-background stroke-brand-ink"
          strokeWidth="2.5"
        />
        <path
          d="M46 15V25H56"
          className="stroke-brand-ink"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        {/* Lines on doc */}
        <rect x="30" y="22" width="12" height="3" rx="1.5" className="fill-brand-action" />
        <rect x="30" y="28" width="19" height="2.8" rx="1.4" className="fill-brand-ink/35" />
        <rect x="30" y="54" width="19" height="2.8" rx="1.4" className="fill-brand-ink/35" />
        {/* Bold CSR center ribbon */}
        <rect x="19" y="34" width="42" height="16" rx="4" className="fill-brand-ink" />
        <text
          x="40"
          y="46"
          textAnchor="middle"
          className="fill-background font-display font-extrabold"
          fontSize="12.5"
          letterSpacing="1"
        >
          CSR
        </text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 80 80" fill="none" aria-hidden="true" className={className}>
      <circle cx="40" cy="40" r="33" className="fill-brand" />
      {/* Back sheet */}
      <rect
        x="26"
        y="17"
        width="30"
        height="41"
        rx="3"
        className="fill-background/80 stroke-brand-ink"
        strokeWidth="2"
      />
      {/* Front report sheet */}
      <rect
        x="22"
        y="21"
        width="30"
        height="41"
        rx="3"
        className="fill-background stroke-brand-ink"
        strokeWidth="2.4"
      />
      {/* Report lines */}
      <rect x="27" y="45" width="19" height="2.8" rx="1.4" className="fill-brand-ink" />
      <rect x="27" y="50.5" width="15" height="2.8" rx="1.4" className="fill-brand-ink/60" />
      <rect x="27" y="56" width="18" height="2.8" rx="1.4" className="fill-brand-ink/40" />
      {/* Bar chart inside magnifying glass */}
      <circle cx="40" cy="34" r="9.5" className="fill-mint stroke-brand-ink" strokeWidth="2.6" />
      <rect x="34.5" y="34.5" width="2.6" height="4.5" rx="0.8" className="fill-brand-ink" />
      <rect x="38.7" y="31.5" width="2.6" height="7.5" rx="0.8" className="fill-brand-action" />
      <rect x="42.9" y="29" width="2.6" height="10" rx="0.8" className="fill-brand-ink" />
      <path
        d="M47 41L55.5 49.5"
        className="stroke-brand-ink"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}
