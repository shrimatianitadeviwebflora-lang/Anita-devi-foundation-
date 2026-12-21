import { useEffect, useRef, useState } from "react";
import { getUi } from "@/content/ui";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function AnimatedMarquee({ items, className }: { items?: string[]; className?: string }) {
  const { locale, isHindi } = useI18n();
  const t = getUi(locale);
  const resolvedItems = items ?? t.marquee.items;
  const rootRef = useRef<HTMLElement>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry) setPaused(!entry.isIntersecting);
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {resolvedItems.map((item) => (
        <li
          key={item}
          className={cn(
            "flex items-center whitespace-nowrap font-display text-[clamp(1.1rem,0.9rem+2.2vw,3rem)] font-extrabold",
            !isHindi && "uppercase tracking-tight",
          )}
        >
          <span className="px-4 md:px-9">{item}</span>
          <span aria-hidden className="text-[0.75em]">
            ✳
          </span>
        </li>
      ))}
    </ul>
  );

  return (
    <section
      ref={rootRef}
      aria-label={t.marquee.ariaLabel}
      className={cn(
        "relative w-full overflow-hidden border-y border-brand-action/20 bg-brand-gradient py-3.5 text-brand-ink md:py-5",
        paused && "marquee-paused",
        className,
      )}
    >
      <div className="marquee-track flex w-max will-change-transform motion-reduce:hidden">
        {row(false)}
        {row(true)}
      </div>
      <p
        className={cn(
          "hidden px-4 text-center font-display text-base font-extrabold sm:text-xl motion-reduce:block",
          !isHindi && "uppercase",
        )}
      >
        {resolvedItems.join(" ✳ ")}
      </p>
    </section>
  );
}
