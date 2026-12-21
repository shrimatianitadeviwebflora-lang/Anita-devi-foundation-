import { useId, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Frames UPI QR posters or gallery cards inside a crimson-and-gold gift
 * border topped with a sculptural satin bow at the top-left corner.
 */
export function GiftQrFrame({
  children,
  className,
  innerClassName,
  variant = "qr",
}: {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  variant?: "qr" | "gallery" | "hero";
}) {
  const uid = useId().replace(/:/g, "");
  const satinId = `gift-bow-satin-${uid}`;
  const tailId = `gift-bow-tail-${uid}`;
  const foldId = `gift-bow-fold-${uid}`;
  const goldId = `gift-bow-gold-${uid}`;
  const isGallery = variant === "gallery";
  const isHero = variant === "hero";

  return (
    <div
      className={cn(
        "relative w-full",
        isHero
          ? "flex h-full min-h-0 flex-col px-1 pt-2.5 pb-1 sm:px-2 sm:pt-3 md:py-3 md:pr-2 md:pl-4"
          : isGallery
            ? "inline-block pt-4 pl-4"
            : "inline-block pt-5 pl-3 sm:pt-6 sm:pl-4",
        className,
      )}
    >
      <div
        className={cn(
          "relative bg-linear-to-br from-[oklch(0.56_0.2_18)] via-[oklch(0.51_0.2_18)] to-[oklch(0.43_0.18_17)]",
          isHero && "flex min-h-0 flex-1 flex-col",
          isHero
            ? "p-[4px] shadow-[6px_12px_26px_-6px_oklch(0.24_0.06_15/0.32)] sm:p-[5px] md:p-[7px]"
            : isGallery
              ? "p-[5px] sm:p-[6px] shadow-[6px_12px_26px_-6px_oklch(0.24_0.06_15/0.32),0_2px_6px_-1px_oklch(0.24_0.06_15/0.16)]"
              : "p-[7px] sm:p-[9px] shadow-[6px_12px_26px_-6px_oklch(0.24_0.06_15/0.32),0_2px_6px_-1px_oklch(0.24_0.06_15/0.16)]",
        )}
      >
        {/* Crisp outer paper edge */}
        <div aria-hidden className="pointer-events-none absolute inset-0 border border-white/25" />

        {/* Inner brushed champagne-gold bevel */}
        <div
          className={cn(
            "bg-linear-to-br from-[oklch(0.9_0.08_85)] via-[oklch(0.81_0.11_80)] to-[oklch(0.71_0.11_74)] ring-1 ring-[oklch(0.4_0.11_70/0.35)]",
            isHero && "flex min-h-0 flex-1 flex-col",
            isHero
              ? "p-[2.5px] sm:p-[3.5px] md:p-[5px]"
              : isGallery
                ? "p-[3.5px] sm:p-[4px]"
                : "p-[5px] sm:p-[6px]",
          )}
        >
          <div
            className={cn(
              "relative overflow-hidden bg-background ring-1 ring-[oklch(0.52_0.1_72/0.45)]",
              isHero && "flex min-h-0 flex-1 flex-col",
              innerClassName,
            )}
          >
            {children}
          </div>
        </div>

        {/* Satin crimson ribbon bow with metallic gold trim on top-left corner */}
        <svg
          aria-hidden
          viewBox="0 0 156 138"
          className={cn(
            "pointer-events-none absolute z-10 h-auto drop-shadow-[2px_5px_6px_oklch(0.22_0.06_15/0.35)]",
            isHero
              ? "-top-3 -left-2.5 w-[3.4rem] sm:-top-4 sm:-left-3.5 sm:w-[4.25rem] md:-top-5 md:-left-5 md:w-[5.5rem]"
              : isGallery
                ? "-top-4 -left-4 w-[4.4rem] sm:w-[4.9rem]"
                : "-top-7 -left-7 w-[6.1rem] sm:-top-8 sm:-left-8 sm:w-[7rem]",
          )}
        >
          <defs>
            <linearGradient id={satinId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="oklch(0.62 0.21 19)" />
              <stop offset="48%" stopColor="oklch(0.52 0.21 18)" />
              <stop offset="100%" stopColor="oklch(0.38 0.17 17)" />
            </linearGradient>
            <linearGradient id={tailId} x1="15%" y1="0%" x2="85%" y2="100%">
              <stop offset="0%" stopColor="oklch(0.42 0.18 17)" />
              <stop offset="55%" stopColor="oklch(0.55 0.21 18)" />
              <stop offset="100%" stopColor="oklch(0.44 0.18 18)" />
            </linearGradient>
            <linearGradient id={foldId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="oklch(0.27 0.12 16)" />
              <stop offset="100%" stopColor="oklch(0.42 0.18 18)" />
            </linearGradient>
            <linearGradient id={goldId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="oklch(0.93 0.08 86)" />
              <stop offset="35%" stopColor="oklch(0.8 0.13 80)" />
              <stop offset="70%" stopColor="oklch(0.66 0.12 73)" />
              <stop offset="100%" stopColor="oklch(0.89 0.1 84)" />
            </linearGradient>
          </defs>

          <g transform="rotate(-26 70 52)">
            {/* Left swallowtail ribbon */}
            <path
              d="M65 53 L35 124 L50 116 L59 128 L71 58 Z"
              fill={`url(#${tailId})`}
              stroke={`url(#${goldId})`}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            {/* Right swallowtail ribbon */}
            <path
              d="M74 53 L95 122 L106 111 L117 119 L82 51 Z"
              fill={`url(#${tailId})`}
              stroke={`url(#${goldId})`}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />

            {/* Left bow loop */}
            <path
              d="M65 48 C48 25, 13 18, 12 41 C11 63, 45 64, 65 53 Z"
              fill={`url(#${satinId})`}
              stroke={`url(#${goldId})`}
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            {/* Left loop inner fold */}
            <path
              d="M63 50 C49 41, 30 39, 25 45 C31 52, 48 55, 63 52 Z"
              fill={`url(#${foldId})`}
              opacity="0.72"
            />

            {/* Right bow loop */}
            <path
              d="M75 48 C92 25, 127 18, 128 41 C129 63, 95 64, 75 53 Z"
              fill={`url(#${satinId})`}
              stroke={`url(#${goldId})`}
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            {/* Right loop inner fold */}
            <path
              d="M77 50 C91 41, 110 39, 115 45 C109 52, 92 55, 77 52 Z"
              fill={`url(#${foldId})`}
              opacity="0.72"
            />

            {/* Center pleated satin knot */}
            <rect
              x="61"
              y="40"
              width="18"
              height="18"
              rx="4.5"
              fill={`url(#${satinId})`}
              stroke={`url(#${goldId})`}
              strokeWidth="2"
            />
            {/* Gleaming gold wrap band */}
            <rect x="66.5" y="39" width="7" height="20" rx="2" fill={`url(#${goldId})`} />
          </g>
        </svg>
      </div>
    </div>
  );
}
