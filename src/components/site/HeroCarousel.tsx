import { DonationButton } from "@/components/donation/DonationProvider";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { getHeroSlides } from "@/content/site";
import { getUi } from "@/content/ui";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { ArrowIcon } from "./ArrowLink";
import { DonateHeartIcon } from "./DonateHeartIcon";

const DURATION = 7000;

export function HeroCarousel() {
  const [{ index, prevIndex, dir }, setSlideState] = useState<{
    index: number;
    prevIndex: number | null;
    dir: 1 | -1;
  }>({ index: 0, prevIndex: null, dir: 1 });
  const [hasTransitioned, setHasTransitioned] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [offscreen, setOffscreen] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [idleReady, setIdleReady] = useState(false);
  const rootRef = useRef<HTMLElement>(null);
  const drag = useRef<{ x: number; y: number; id: number } | null>(null);
  const { locale, isHindi } = useI18n();
  const t = getUi(locale);
  const heroSlides = getHeroSlides(locale);
  const total = heroSlides.length;
  const paused = userPaused || hoverPaused || offscreen || reduced;

  const go = useCallback(
    (n: number, stepDir?: 1 | -1) => {
      const target = ((n % total) + total) % total;
      setHasTransitioned(true);
      setSlideState((s) => {
        if (s.index === target) return s;
        const inferredDir: 1 | -1 = stepDir ?? (n < s.index ? -1 : 1);
        return { index: target, prevIndex: s.index, dir: inferredDir };
      });
    },
    [total],
  );
  const next = useCallback(() => go(index + 1, 1), [go, index]);
  const prev = useCallback(() => go(index - 1, -1), [go, index]);

  useEffect(() => {
    setHydrated(true);
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    const el = rootRef.current;
    const io =
      el && "IntersectionObserver" in window
        ? new IntersectionObserver(([e]) => setOffscreen(!(e?.isIntersecting ?? true)), {
            threshold: 0.25,
          })
        : null;
    if (el && io) io.observe(el);

    let idleId: number | null = null;
    let timerId: ReturnType<typeof globalThis.setTimeout> | null = null;
    const schedulePreload = () => {
      if (typeof window.requestIdleCallback === "function") {
        idleId = window.requestIdleCallback(() => setIdleReady(true), { timeout: 2500 });
      } else {
        timerId = globalThis.setTimeout(() => setIdleReady(true), 1200);
      }
    };
    if (document.readyState === "complete") {
      schedulePreload();
    } else {
      window.addEventListener("load", schedulePreload, { once: true });
    }

    return () => {
      mq.removeEventListener("change", on);
      io?.disconnect();
      window.removeEventListener("load", schedulePreload);
      if (idleId !== null && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleId);
      }
      if (timerId !== null) globalThis.clearTimeout(timerId);
    };
  }, []);

  useEffect(() => {
    if (paused || !hydrated) return;
    const timer = window.setTimeout(next, DURATION);
    return () => window.clearTimeout(timer);
  }, [paused, next, index, hydrated]);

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

  const slide = heroSlides[index] ?? heroSlides[0]!;
  const animateText = hasTransitioned && hydrated && !reduced;
  const nextNeighbor = (index + 1) % total;

  return (
    <section
      ref={rootRef}
      aria-roledescription="carousel"
      aria-label={t.hero.carouselAria}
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
      className="relative flex h-[max(500px,calc(100svh-3.8rem+2px))] min-h-[calc(100svh-3.8rem+2px)] w-full touch-pan-y select-none flex-col bg-brand-ink p-0 md:h-[max(540px,calc(100svh-4.75rem+2px))] md:min-h-[calc(100svh-4.75rem+2px)] lg:h-[max(580px,calc(100svh-5.25rem+2px))] lg:min-h-[calc(100svh-5.25rem+2px)]"
    >
      {/* Full-bleed edge-to-edge viewport hero; image fills 100% horizontally & vertically */}
      <div className="relative flex h-full w-full flex-1 flex-col justify-end overflow-hidden bg-brand-ink">
        {/* Full-bleed image container across all breakpoints */}
        <div className="absolute inset-0 z-0 overflow-hidden">
          {heroSlides.map((s, i) => {
            const isActive = i === index;
            const isPrev = i === prevIndex && prevIndex !== index;
            const isNextPreload = idleReady && i === nextNeighbor;
            const shouldMountImage = isActive || isPrev || isNextPreload;
            if (!shouldMountImage) return null;
            return (
              <div
                key={s.id}
                aria-hidden={!isActive}
                className={cn(
                  "absolute inset-0 overflow-hidden",
                  isActive
                    ? cn(
                        "z-10 opacity-100",
                        animateText &&
                          (dir === 1 ? "hero-image-enter-next" : "hero-image-enter-prev"),
                      )
                    : isPrev
                      ? "pointer-events-none z-[5] opacity-100"
                      : "pointer-events-none z-0 opacity-0",
                )}
              >
                <picture className="block size-full">
                  {s.photo.mobileAvifSrcSet && (
                    <source
                      type="image/avif"
                      media="(orientation: portrait)"
                      srcSet={s.photo.mobileAvifSrcSet}
                      sizes="100vw"
                    />
                  )}
                  {s.photo.mobileSrc && (
                    <source
                      media="(orientation: portrait)"
                      srcSet={s.photo.mobileSrcSet ?? s.photo.mobileSrc}
                      sizes="100vw"
                    />
                  )}
                  {s.photo.avifSrcSet && (
                    <source type="image/avif" srcSet={s.photo.avifSrcSet} sizes="100vw" />
                  )}
                  <img
                    src={s.photo.src}
                    {...(s.photo.srcSet ? { srcSet: s.photo.srcSet } : {})}
                    sizes="100vw"
                    alt={isActive ? s.photo.alt : ""}
                    width={s.photo.width}
                    height={s.photo.height}
                    draggable={false}
                    fetchPriority={isActive ? "high" : "low"}
                    loading={isActive || isPrev ? "eager" : "lazy"}
                    decoding="async"
                    className={cn("size-full object-cover", s.focalClass)}
                  />
                </picture>
              </div>
            );
          })}
        </div>

        {/* Directional readability scrim */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-3/5 bg-linear-to-t from-brand-ink/90 via-brand-ink/45 to-transparent"
        />

        {/* Stacked editorial stamp matching the ANITA DEVI logo graphic */}
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-4 z-20 w-max max-w-[calc(100%-2rem)] -translate-x-1/2 sm:left-8 sm:top-6 sm:translate-x-0 lg:left-10"
        >
          <div
            key={index}
            className={cn(
              "w-fit max-w-full rounded border border-brand-ink/15 bg-background/95 px-1 text-center font-[Georgia,'Times_New_Roman','Noto_Serif_Devanagari',serif] shadow-sm",
              animateText && "hero-line",
            )}
            style={animateText ? { animationDelay: "40ms" } : undefined}
          >
            <span
              className={cn(
                "my-0.5 block rounded bg-brand-action px-3 py-1 text-[clamp(0.875rem,4.2vw,1.125rem)] font-bold leading-tight text-background sm:text-lg",
                isHindi ? "tracking-normal" : "uppercase tracking-[0.08em]",
              )}
            >
              {slide.stamp.center}
            </span>
          </div>
        </div>

        {/* Editorial content */}
        <div className="relative z-20 flex flex-col gap-5 p-5 sm:gap-6 sm:p-8 lg:p-10">
          <div aria-live={userPaused ? "polite" : "off"} className="max-w-2xl">
            <h1
              key={`h-${index}`}
              className={cn(
                "font-display font-extrabold text-balance text-background [text-shadow:0_2px_10px_rgba(6,38,14,0.65)]",
                isHindi
                  ? "text-[1.85rem] leading-[1.22] tracking-normal sm:text-[2.5rem] lg:text-[3.25rem]"
                  : "text-[2rem] leading-[1.02] tracking-[-0.035em] sm:text-[2.75rem] lg:text-[3.5rem]",
              )}
            >
              {slide.headline.split(/(?<=\.)\s+/).map((part, i) => (
                <span
                  key={i}
                  className={cn("block", animateText && "hero-line")}
                  style={animateText ? { animationDelay: `${80 + i * 70}ms` } : undefined}
                >
                  {part}
                </span>
              ))}
            </h1>

            <p
              key={`p-${index}`}
              className={cn(
                "mt-2.5 max-w-xl text-sm leading-relaxed text-background [text-shadow:0_2px_10px_rgba(6,38,14,0.65)] sm:mt-3.5 sm:text-base lg:text-lg",
                animateText && "hero-line",
              )}
              style={animateText ? { animationDelay: "180ms" } : undefined}
            >
              {slide.copy}
            </p>

            <div className="mt-5 flex w-full items-stretch gap-2 sm:mt-6 sm:w-auto sm:flex-wrap sm:items-center sm:gap-3">
              {"secondary" in slide && slide.secondary ? (
                <Button
                  asChild
                  variant="outline"
                  className="min-h-11 h-auto shrink-0 whitespace-nowrap border-background/45 bg-brand-ink/88 px-3.5 py-2 text-[13px] text-background hover:bg-brand-ink hover:text-background sm:h-12 sm:px-6 sm:text-base"
                >
                  <Link to={slide.secondary.to}>{slide.secondary.label}</Link>
                </Button>
              ) : (
                <Button
                  asChild
                  variant="outline"
                  className="min-h-11 h-auto shrink-0 whitespace-nowrap border-background/45 bg-brand-ink/88 px-3.5 py-2 text-[13px] text-background hover:bg-brand-ink hover:text-background sm:h-12 sm:px-6 sm:text-base"
                >
                  <Link to="/what-we-do" hash={slide.cause}>
                    {t.hero.learnMore}
                  </Link>
                </Button>
              )}
              <Button
                asChild
                className="donate-btn-live min-h-11 h-auto min-w-0 flex-1 whitespace-nowrap px-3.5 py-2 text-[13px] sm:h-12 sm:flex-initial sm:px-6 sm:text-base"
              >
                <DonationButton search={{ cause: slide.cause }}>
                  <DonateHeartIcon className="size-3.5 sm:size-4.5" /> {slide.primary} <ArrowIcon />
                </DonationButton>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
