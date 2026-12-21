import { DonationButton } from "@/components/donation/DonationProvider";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Photo } from "@/content/site";
import { getUi } from "@/content/ui";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { ArrowIcon } from "./ArrowLink";
import { IllustrativeTag } from "./Sections";

/* ---------- BoldMarquee ---------- */

export function BoldMarquee({
  items,
  variant = "brand",
  ariaLabel,
  className,
}: {
  items?: string[];
  variant?: "brand" | "ink";
  ariaLabel?: string;
  className?: string;
}) {
  const { locale, isHindi } = useI18n();
  const t = getUi(locale);
  const resolvedItems = items ?? t.marquee.items;
  const isInk = variant === "ink";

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
          <span aria-hidden className={cn("text-[0.75em]", isInk && "text-brand")}>
            ✳
          </span>
        </li>
      ))}
    </ul>
  );

  return (
    <section
      aria-label={ariaLabel ?? t.marquee.ariaLabel}
      className={cn(
        "relative w-full overflow-hidden py-3.5 md:py-5",
        isInk ? "bg-brand-ink text-background" : "bg-brand text-brand-ink",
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

/* ---------- AnimatedMediaCarousel ---------- */

export type MediaCarouselSlide = {
  photo: Photo;
  caption?: string;
  eyebrow?: string;
};

export function AnimatedMediaCarousel({
  slides,
  ariaLabel,
  className,
  autoPlayMs = 6000,
}: {
  slides: MediaCarouselSlide[];
  ariaLabel: string;
  className?: string;
  autoPlayMs?: number;
}) {
  const [index, setIndex] = useState(0);
  const [hasTransitioned, setHasTransitioned] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [offscreen, setOffscreen] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; id: number } | null>(null);
  const { locale, isHindi } = useI18n();
  const t = getUi(locale);

  const total = slides.length;
  const paused = userPaused || hoverPaused || offscreen || reduced || total <= 1;

  const go = useCallback(
    (n: number) => {
      if (total === 0) return;
      setHasTransitioned(true);
      setIndex(((n % total) + total) % total);
    },
    [total],
  );
  const next = useCallback(() => go(index + 1), [go, index]);
  const prev = useCallback(() => go(index - 1), [go, index]);

  useEffect(() => {
    setHydrated(true);
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    const el = rootRef.current;
    const io =
      el && "IntersectionObserver" in window
        ? new IntersectionObserver(([e]) => setOffscreen(!(e?.isIntersecting ?? true)), {
            threshold: 0.2,
          })
        : null;
    if (el && io) io.observe(el);
    return () => {
      mq.removeEventListener("change", onChange);
      io?.disconnect();
    };
  }, []);

  useEffect(() => {
    if (paused || !hydrated) return;
    const timer = window.setTimeout(next, autoPlayMs);
    return () => window.clearTimeout(timer);
  }, [paused, next, index, hydrated, autoPlayMs]);

  if (total === 0) return null;

  const current = slides[index] ?? slides[0]!;
  const animateSlide = hasTransitioned && hydrated && !reduced;

  const onPointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest("a,button")) return;
    drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - d.y)) {
      setUserPaused(true);
      if (dx < 0) next();
      else prev();
    }
  };

  return (
    <div
      ref={rootRef}
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      tabIndex={-1}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") {
          setUserPaused(true);
          next();
        }
        if (e.key === "ArrowLeft") {
          setUserPaused(true);
          prev();
        }
      }}
      onMouseEnter={() => setHoverPaused(true)}
      onMouseLeave={() => setHoverPaused(false)}
      onFocusCapture={() => setHoverPaused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setHoverPaused(false);
      }}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => (drag.current = null)}
      className={cn(
        "touch-pan-y select-none overflow-hidden rounded-[1.5rem] border border-brand/25 card-emerald-frost shadow-[0_14px_34px_-16px_oklch(0.45_0.13_150/0.22)] sm:rounded-[1.75rem]",
        className,
      )}
    >
      {/* Media frame */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-brand-ink sm:aspect-[16/9]">
        {slides.map((s, i) => (
          <div
            key={`${s.photo.src}-${i}`}
            aria-hidden={i !== index}
            className={cn(
              "absolute inset-0 overflow-hidden",
              i === index
                ? cn("z-10 opacity-100", animateSlide && "hero-image-enter")
                : "pointer-events-none z-0 opacity-0",
            )}
          >
            <img
              src={s.photo.src}
              {...(s.photo.srcSet ? { srcSet: s.photo.srcSet } : {})}
              sizes="(min-width:1024px) 75vw, 100vw"
              alt={i === index ? s.photo.alt : ""}
              width={s.photo.width}
              height={s.photo.height}
              draggable={false}
              fetchPriority={i === 0 ? "auto" : "low"}
              loading="lazy"
              decoding="async"
              className={cn(
                "size-full object-cover object-[center_22%]",
                i === index && hydrated && !reduced && "hero-image-zoom",
              )}
            />
          </div>
        ))}

        {current.photo.illustrative && (
          <div className="relative z-20">
            <IllustrativeTag />
          </div>
        )}

        {(current.caption || current.eyebrow) && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-linear-to-t from-brand-ink/85 via-brand-ink/40 to-transparent p-5 pt-14 sm:p-7">
            {current.eyebrow && (
              <p className={cn("eyebrow mb-1.5 text-brand", !isHindi && "tracking-wider")}>
                {current.eyebrow}
              </p>
            )}
            {current.caption && (
              <p className="max-w-2xl text-sm font-medium leading-relaxed text-background sm:text-base">
                {current.caption}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Controls */}
      {total > 1 && (
        <div className="flex items-center gap-3 border-t border-brand/20 card-emerald-frost px-4 py-3 sm:gap-4 sm:px-6 sm:py-4">
          <div className="flex flex-1 gap-2" role="group" aria-label={t.hero.chooseSlideAria}>
            {slides.map((s, i) => (
              <button
                key={`${s.photo.src}-btn-${i}`}
                type="button"
                onClick={() => {
                  setUserPaused(true);
                  go(i);
                }}
                aria-label={`${String(i + 1).padStart(2, "0")} — ${t.hero.slideOf(i + 1, total, s.eyebrow ?? s.photo.alt)}`}
                aria-current={i === index ? "true" : undefined}
                className={cn(
                  "group flex min-h-11 flex-1 cursor-pointer flex-col justify-center gap-1.5 text-left",
                  paused && "progress-paused",
                )}
              >
                <span
                  className={cn(
                    "font-display text-xs font-extrabold tabular-nums",
                    i === index ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="block h-1 overflow-hidden rounded-full bg-border">
                  {i === index && (
                    <span
                      key={`${index}-${reduced}`}
                      className={cn(
                        "block h-full bg-brand-action",
                        reduced || !hydrated ? "" : "progress-fill",
                      )}
                      style={{ ["--duration" as string]: `${autoPlayMs}ms` }}
                    />
                  )}
                  {i < index && <span className="block h-full bg-foreground/30" />}
                </span>
              </button>
            ))}
          </div>

          <div className="flex shrink-0 gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="size-11"
              onClick={() => {
                setUserPaused(true);
                prev();
              }}
              aria-label={t.hero.prevSlideAria}
            >
              <ChevronLeft />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="size-11"
              onClick={() => setUserPaused((p) => !p)}
              aria-label={userPaused || reduced ? t.hero.playAria : t.hero.pauseAria}
              disabled={reduced}
            >
              {userPaused || reduced ? <Play /> : <Pause />}
            </Button>
            <Button
              type="button"
              variant="ink"
              size="icon"
              className="size-11"
              onClick={() => {
                setUserPaused(true);
                next();
              }}
              aria-label={t.hero.nextSlideAria}
            >
              <ChevronRight />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- BentoCardsGrid ---------- */

export type BentoCardItem = {
  id: string;
  title: string;
  body: string;
  eyebrow?: string;
  photo?: Photo;
  tone?: "default" | "mint" | "brand" | "ink";
  span?: "wide" | "narrow" | "full";
  to?: string;
  ctaLabel?: string;
};

const TONE_CLASSES: Record<NonNullable<BentoCardItem["tone"]>, string> = {
  default:
    "card-emerald-frost border-brand/25 text-foreground shadow-[0_12px_28px_-14px_oklch(0.45_0.12_150/0.22)]",
  mint: "card-mint-elevated border-brand/30 text-brand-ink shadow-[0_12px_28px_-14px_oklch(0.45_0.14_150/0.24)]",
  brand:
    "surface-emerald-stage border-brand-action/25 text-brand-ink shadow-[0_12px_28px_-14px_oklch(0.45_0.16_150/0.28)]",
  ink: "surface-ink-emerald border-background/15 text-background shadow-[0_14px_32px_-16px_oklch(0.2_0.06_150/0.45)]",
};

export function BentoCardsGrid({
  items,
  className,
}: {
  items: BentoCardItem[];
  className?: string;
}) {
  const { isHindi } = useI18n();

  return (
    <div className={cn("grid gap-4 md:grid-cols-12 md:gap-6", className)}>
      {items.map((item, i) => {
        const spanType =
          item.span !== undefined
            ? item.span
            : (Math.floor(i / 2) + i) % 2 === 0
              ? "wide"
              : "narrow";
        const colSpan =
          spanType === "full"
            ? "md:col-span-12"
            : spanType === "wide"
              ? "md:col-span-7"
              : "md:col-span-5";
        const tone = item.tone ?? "default";

        if (item.photo) {
          return (
            <article
              key={item.id}
              className={cn(
                "group relative flex min-h-[300px] flex-col justify-end overflow-hidden rounded-[1.5rem] border border-border bg-brand-ink sm:min-h-[340px]",
                colSpan,
              )}
            >
              <img
                src={item.photo.src}
                {...(item.photo.srcSet ? { srcSet: item.photo.srcSet } : {})}
                sizes="(min-width:1024px) 50vw, 100vw"
                alt={item.photo.alt}
                width={item.photo.width}
                height={item.photo.height}
                loading="lazy"
                decoding="async"
                className="absolute inset-0 size-full object-cover object-[center_22%] transition-transform duration-700 ease-(--ease-expo) group-hover:scale-[1.03]"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-linear-to-t from-brand-ink/90 via-brand-ink/45 to-transparent"
              />
              {item.photo.illustrative && <IllustrativeTag />}
              <div className="relative z-10 p-6 sm:p-8">
                {item.eyebrow && (
                  <p className={cn("eyebrow mb-2 text-brand", !isHindi && "tracking-wider")}>
                    {item.eyebrow}
                  </p>
                )}
                <h3
                  className={cn(
                    "font-display text-xl font-extrabold text-background sm:text-2xl",
                    !isHindi && "tracking-tight",
                  )}
                >
                  {item.title}
                </h3>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-background/85 sm:text-base">
                  {item.body}
                </p>
                {item.to && item.ctaLabel && (
                  <ShowcaseLink
                    to={item.to}
                    className="group/link mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-brand hover:underline"
                  >
                    {item.ctaLabel} <ArrowIcon />
                  </ShowcaseLink>
                )}
              </div>
            </article>
          );
        }

        const isDark = tone === "ink";
        const isBrand = tone === "brand";

        return (
          <article
            key={item.id}
            className={cn(
              "flex flex-col justify-between rounded-[1.5rem] border border-border p-6 sm:p-8",
              TONE_CLASSES[tone],
              colSpan,
            )}
          >
            <div>
              {item.eyebrow && (
                <p
                  className={cn(
                    "eyebrow mb-2",
                    isDark ? "text-brand" : isBrand ? "text-brand-ink/80" : "text-brand-action",
                    !isHindi && "tracking-wider",
                  )}
                >
                  {item.eyebrow}
                </p>
              )}
              <h3
                className={cn(
                  "font-display text-xl font-extrabold sm:text-2xl",
                  !isHindi && "tracking-tight",
                )}
              >
                {item.title}
              </h3>
              <p
                className={cn(
                  "mt-3 text-sm leading-relaxed sm:text-base",
                  isDark
                    ? "text-background/80"
                    : isBrand
                      ? "text-brand-ink/90"
                      : "text-muted-foreground",
                )}
              >
                {item.body}
              </p>
            </div>
            {item.to && item.ctaLabel && (
              <div className="mt-6">
                <ShowcaseLink
                  to={item.to}
                  className={cn(
                    "group inline-flex min-h-11 items-center gap-2 text-sm font-bold hover:underline",
                    isDark ? "text-brand" : isBrand ? "text-brand-ink" : "text-brand-action",
                  )}
                >
                  {item.ctaLabel} <ArrowIcon />
                </ShowcaseLink>
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}

/* ---------- AnimatedStoryCardsGrid ---------- */

export type StoryCardItem = {
  id: string;
  title: string;
  body: string;
  number?: string;
  eyebrow?: string;
  photo?: Photo;
  tone?: "default" | "mint" | "secondary" | "ink";
  to?: string;
  ctaLabel?: string;
};

const STORY_TONE_CLASSES: Record<NonNullable<StoryCardItem["tone"]>, string> = {
  default:
    "card-emerald-frost border-brand/25 text-foreground shadow-[0_12px_28px_-14px_oklch(0.45_0.12_150/0.22)]",
  mint: "card-mint-elevated border-brand/30 text-brand-ink shadow-[0_12px_28px_-14px_oklch(0.45_0.14_150/0.24)]",
  secondary:
    "surface-sage-mist border-brand/20 text-foreground shadow-[0_10px_24px_-14px_oklch(0.45_0.12_150/0.16)]",
  ink: "surface-ink-emerald border-background/15 text-background shadow-[0_14px_32px_-16px_oklch(0.2_0.06_150/0.45)]",
};

export function AnimatedStoryCardsGrid({
  items,
  columns = 4,
  className,
}: {
  items: StoryCardItem[];
  columns?: 2 | 3 | 4;
  className?: string;
}) {
  const { isHindi } = useI18n();
  const gridCols =
    columns === 2
      ? "md:grid-cols-2"
      : columns === 3
        ? "md:grid-cols-2 lg:grid-cols-3"
        : "sm:grid-cols-2 lg:grid-cols-4";

  return (
    <div className={cn("grid gap-4 md:gap-6", gridCols, className)}>
      {items.map((item, i) => {
        const tone = item.tone ?? "default";
        const isDark = tone === "ink";

        return (
          <article
            key={item.id}
            data-reveal
            style={{ "--reveal-delay": `${i * 75}ms` } as React.CSSProperties}
            className={cn(
              "flex flex-col justify-between overflow-hidden rounded-[1.5rem] border border-border transition-transform duration-300 ease-(--ease-expo) hover:-translate-y-1",
              STORY_TONE_CLASSES[tone],
            )}
          >
            <div>
              {item.photo && (
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-brand-ink">
                  <img
                    src={item.photo.src}
                    {...(item.photo.srcSet ? { srcSet: item.photo.srcSet } : {})}
                    sizes="(min-width:768px) 33vw, 100vw"
                    alt={item.photo.alt}
                    width={item.photo.width}
                    height={item.photo.height}
                    loading="lazy"
                    decoding="async"
                    className="size-full object-cover object-[center_22%]"
                  />
                  {item.photo.illustrative && <IllustrativeTag />}
                </div>
              )}
              <div className="p-5 sm:p-6">
                {(item.number || item.eyebrow) && (
                  <div className="mb-2.5 flex items-center gap-2">
                    {item.number && (
                      <span
                        className={cn(
                          "font-display text-xs font-extrabold tabular-nums",
                          isDark ? "text-brand" : "text-brand-action",
                        )}
                      >
                        {item.number}
                      </span>
                    )}
                    {item.eyebrow && (
                      <p
                        className={cn(
                          "eyebrow",
                          isDark ? "text-brand" : "text-brand-action",
                          !isHindi && "tracking-wider",
                        )}
                      >
                        {item.eyebrow}
                      </p>
                    )}
                  </div>
                )}
                <h3
                  className={cn(
                    "font-display text-lg font-extrabold sm:text-xl",
                    !isHindi && "tracking-tight",
                  )}
                >
                  {item.title}
                </h3>
                <p
                  className={cn(
                    "mt-2.5 text-sm leading-relaxed",
                    isDark ? "text-background/80" : "text-muted-foreground",
                  )}
                >
                  {item.body}
                </p>
              </div>
            </div>
            {item.to && item.ctaLabel && (
              <div className="px-5 pb-5 sm:px-6 sm:pb-6">
                <ShowcaseLink
                  to={item.to}
                  className={cn(
                    "group inline-flex min-h-11 items-center gap-2 text-sm font-bold hover:underline",
                    isDark ? "text-brand" : "text-brand-action",
                  )}
                >
                  {item.ctaLabel} <ArrowIcon />
                </ShowcaseLink>
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}

/* ---------- EditorialCarouselCards ---------- */

export type EditorialCardItem = {
  id: string;
  title: string;
  body: string;
  eyebrow?: string;
  meta?: string;
  tone?: "default" | "mint" | "secondary" | "ink";
  to?: string;
  ctaLabel?: string;
};

export function EditorialCarouselCards({
  items,
  ariaLabel,
  className,
  autoPlayMs = 6500,
}: {
  items: EditorialCardItem[];
  ariaLabel: string;
  className?: string;
  autoPlayMs?: number;
}) {
  const [index, setIndex] = useState(0);
  const [hasTransitioned, setHasTransitioned] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [offscreen, setOffscreen] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; id: number } | null>(null);
  const { locale, isHindi } = useI18n();
  const t = getUi(locale);

  const total = items.length;
  const paused = userPaused || hoverPaused || offscreen || reduced || total <= 1;

  const go = useCallback(
    (n: number) => {
      if (total === 0) return;
      setHasTransitioned(true);
      setIndex(((n % total) + total) % total);
    },
    [total],
  );
  const next = useCallback(() => go(index + 1), [go, index]);
  const prev = useCallback(() => go(index - 1), [go, index]);

  useEffect(() => {
    setHydrated(true);
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    const el = rootRef.current;
    const io =
      el && "IntersectionObserver" in window
        ? new IntersectionObserver(([e]) => setOffscreen(!(e?.isIntersecting ?? true)), {
            threshold: 0.2,
          })
        : null;
    if (el && io) io.observe(el);
    return () => {
      mq.removeEventListener("change", onChange);
      io?.disconnect();
    };
  }, []);

  useEffect(() => {
    if (paused || !hydrated) return;
    const timer = window.setTimeout(next, autoPlayMs);
    return () => window.clearTimeout(timer);
  }, [paused, next, index, hydrated, autoPlayMs]);

  if (total === 0) return null;

  const primaryItem = items[index] ?? items[0]!;
  const secondaryItem = total > 1 ? (items[(index + 1) % total] ?? items[0]!) : null;
  const animateCard = hasTransitioned && hydrated && !reduced;

  const onPointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest("a,button")) return;
    drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - d.y)) {
      setUserPaused(true);
      if (dx < 0) next();
      else prev();
    }
  };

  const renderCard = (item: EditorialCardItem, hiddenOnMobile: boolean) => {
    const tone = item.tone ?? "default";
    const isDark = tone === "ink";

    return (
      <article
        key={`${item.id}-${index}`}
        className={cn(
          "flex flex-col justify-between rounded-[1.5rem] border border-border p-6 sm:p-8",
          STORY_TONE_CLASSES[tone],
          animateCard && "hero-line",
          hiddenOnMobile && "hidden md:flex",
        )}
      >
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            {item.eyebrow && (
              <p
                className={cn(
                  "eyebrow",
                  isDark ? "text-brand" : "text-brand-action",
                  !isHindi && "tracking-wider",
                )}
              >
                {item.eyebrow}
              </p>
            )}
            {item.meta && (
              <span
                className={cn(
                  "text-xs font-semibold tabular-nums",
                  isDark ? "text-background/70" : "text-muted-foreground",
                )}
              >
                {item.meta}
              </span>
            )}
          </div>
          <h3
            className={cn(
              "mt-3 font-display text-xl font-extrabold sm:text-2xl",
              !isHindi && "tracking-tight",
            )}
          >
            {item.title}
          </h3>
          <p
            className={cn(
              "mt-3 text-sm leading-relaxed sm:text-base",
              isDark ? "text-background/80" : "text-muted-foreground",
            )}
          >
            {item.body}
          </p>
        </div>
        {item.to && item.ctaLabel && (
          <div className="mt-5">
            <ShowcaseLink
              to={item.to}
              className={cn(
                "group inline-flex min-h-11 items-center gap-2 text-sm font-bold hover:underline",
                isDark ? "text-brand" : "text-brand-action",
              )}
            >
              {item.ctaLabel} <ArrowIcon />
            </ShowcaseLink>
          </div>
        )}
      </article>
    );
  };

  return (
    <div
      ref={rootRef}
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      tabIndex={-1}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") {
          setUserPaused(true);
          next();
        }
        if (e.key === "ArrowLeft") {
          setUserPaused(true);
          prev();
        }
      }}
      onMouseEnter={() => setHoverPaused(true)}
      onMouseLeave={() => setHoverPaused(false)}
      onFocusCapture={() => setHoverPaused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setHoverPaused(false);
      }}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => (drag.current = null)}
      className={cn("touch-pan-y select-none", className)}
    >
      <div className="grid gap-4 md:grid-cols-2 md:gap-6">
        {renderCard(primaryItem, false)}
        {secondaryItem && renderCard(secondaryItem, true)}
      </div>

      {total > 1 && (
        <div className="mt-5 flex items-center gap-3 sm:mt-6 sm:gap-4">
          <div className="flex flex-1 gap-2" role="group" aria-label={t.hero.chooseSlideAria}>
            {items.map((it, i) => (
              <button
                key={`${it.id}-btn-${i}`}
                type="button"
                onClick={() => {
                  setUserPaused(true);
                  go(i);
                }}
                aria-label={`${String(i + 1).padStart(2, "0")} — ${t.hero.slideOf(i + 1, total, it.eyebrow ?? it.title)}`}
                aria-current={i === index ? "true" : undefined}
                className={cn(
                  "group flex min-h-11 flex-1 cursor-pointer flex-col justify-center gap-1.5 text-left",
                  paused && "progress-paused",
                )}
              >
                <span
                  className={cn(
                    "font-display text-xs font-extrabold tabular-nums",
                    i === index ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="block h-1 overflow-hidden rounded-full bg-border">
                  {i === index && (
                    <span
                      key={`${index}-${reduced}`}
                      className={cn(
                        "block h-full bg-brand-action",
                        reduced || !hydrated ? "" : "progress-fill",
                      )}
                      style={{ ["--duration" as string]: `${autoPlayMs}ms` }}
                    />
                  )}
                  {i < index && <span className="block h-full bg-foreground/30" />}
                </span>
              </button>
            ))}
          </div>

          <div className="flex shrink-0 gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="size-11"
              onClick={() => {
                setUserPaused(true);
                prev();
              }}
              aria-label={t.hero.prevSlideAria}
            >
              <ChevronLeft />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="size-11"
              onClick={() => setUserPaused((p) => !p)}
              aria-label={userPaused || reduced ? t.hero.playAria : t.hero.pauseAria}
              disabled={reduced}
            >
              {userPaused || reduced ? <Play /> : <Pause />}
            </Button>
            <Button
              type="button"
              variant="ink"
              size="icon"
              className="size-11"
              onClick={() => {
                setUserPaused(true);
                next();
              }}
              aria-label={t.hero.nextSlideAria}
            >
              <ChevronRight />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- ProcessStepsGrid ---------- */

export type ProcessStepItem = {
  step: string;
  title: string;
  body: string;
  eyebrow?: string;
};

export function ProcessStepsGrid({
  items,
  columns = 4,
  className,
}: {
  items: ProcessStepItem[];
  columns?: 3 | 4;
  className?: string;
}) {
  const { isHindi } = useI18n();
  const gridCols = columns === 3 ? "md:grid-cols-3" : "sm:grid-cols-2 lg:grid-cols-4";

  return (
    <div className={cn("grid gap-4 md:gap-6", gridCols, className)}>
      {items.map((item, i) => (
        <article
          key={item.step}
          data-reveal
          style={{ "--reveal-delay": `${i * 75}ms` } as React.CSSProperties}
          className="rounded-[1.5rem] border border-brand/25 card-emerald-frost p-6 shadow-[0_12px_28px_-14px_oklch(0.45_0.12_150/0.2)] transition-[transform,border-color] duration-300 hover:-translate-y-0.5 hover:border-brand-action sm:p-7"
        >
          <span className="inline-flex size-11 items-center justify-center rounded-full border border-brand/30 card-mint-elevated font-display text-sm font-extrabold text-brand-ink tabular-nums">
            {item.step}
          </span>
          {item.eyebrow && (
            <p className={cn("eyebrow mt-4 text-brand-action", !isHindi && "tracking-wider")}>
              {item.eyebrow}
            </p>
          )}
          <h3
            className={cn(
              "font-display text-lg font-extrabold text-foreground sm:text-xl",
              item.eyebrow ? "mt-2" : "mt-4",
              !isHindi && "tracking-tight",
            )}
          >
            {item.title}
          </h3>
          <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
        </article>
      ))}
    </div>
  );
}

function ShowcaseLink({
  to,
  children,
  className,
}: {
  to: string;
  children: React.ReactNode;
  className: string;
}) {
  const url = new URL(to, "https://local.invalid");
  if (url.pathname === "/donate") {
    const cause = url.searchParams.get("cause");
    return (
      <DonationButton className={className} search={cause ? { cause } : {}}>
        {children}
      </DonationButton>
    );
  }
  return (
    <Link to={to} className={className}>
      {children}
    </Link>
  );
}
