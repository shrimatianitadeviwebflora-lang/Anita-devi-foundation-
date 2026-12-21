import { cn } from "@/lib/utils";

/**
 * Minimal GPU-composited animated heart SVG emblem used across Donate CTAs.
 * Gently pulses a double-beat rhythm with an expanding kindness aura and
 * disables motion automatically under `prefers-reduced-motion: reduce`.
 */
export function DonateHeartIcon({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative inline-flex size-4.5 shrink-0 items-center justify-center sm:size-5",
        className,
      )}
    >
      {/* Subtle outward kindness ripple ring */}
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="donate-heart-aura pointer-events-none absolute inset-0 size-full text-current"
      >
        <path
          d="M19.5 12.572l-7.5 7.428l-7.5 -7.428a5 5 0 1 1 7.5 -6.566a5 5 0 1 1 7.5 6.572"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {/* Primary rhythmic beating heart emblem */}
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="donate-heart-beat relative size-full text-current"
      >
        <path
          d="M19.5 12.572l-7.5 7.428l-7.5 -7.428a5 5 0 1 1 7.5 -6.566a5 5 0 1 1 7.5 6.572"
          fill="currentColor"
          fillOpacity="1"
          stroke="currentColor"
          strokeWidth="2.35"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}
