import { Link } from "@tanstack/react-router";
import logo from "@/assets/foundation_logo.webp";
import logoNav from "@/assets/foundation_logo_nav.webp";
import { getUi } from "@/content/ui";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function Logo({
  className,
  inverted = false,
  compact = false,
}: {
  className?: string;
  inverted?: boolean;
  compact?: boolean;
}) {
  const { locale } = useI18n();
  const t = getUi(locale);

  return (
    <Link
      to="/"
      className={cn(
        "group inline-flex min-h-11 min-w-0 items-center",
        inverted && "w-fit rounded-xl bg-white px-4 py-2.5 shadow-xs",
        className,
      )}
      aria-label={t.brand.homeAria}
    >
      <img
        src={compact ? logoNav : logo}
        alt={t.brand.fullName}
        width={compact ? 360 : 560}
        height={compact ? 109 : 170}
        loading={compact ? "eager" : "lazy"}
        decoding="async"
        fetchPriority={compact ? "high" : "low"}
        className={cn(
          "max-w-full w-auto object-contain",
          compact ? "h-11 sm:h-[3.25rem] lg:h-[3.75rem]" : "h-14 sm:h-16",
        )}
      />
    </Link>
  );
}
