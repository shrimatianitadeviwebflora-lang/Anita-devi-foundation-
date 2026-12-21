import { DonationButton } from "@/components/donation/DonationProvider";
import { useEffect, useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import { ArrowIcon } from "@/components/site/ArrowLink";
import { DonateHeartIcon } from "@/components/site/DonateHeartIcon";
import { getUi } from "@/content/ui";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * Show the shortcut past the hero, clear of the inline form and footer.
 */
export function FloatingDonateCta() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const { locale, isHindi } = useI18n();
  const label = getUi(locale).nav.donateNow;
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (path === "/donate") return;

    const footer = document.getElementById("site-footer");
    const homeDonate = document.getElementById("home-donate");
    const docsEl =
      path === "/transparency" ? document.getElementById("foundation-documents") : null;
    const heroTarget =
      document.querySelector<HTMLElement>("main > section") ??
      document.querySelector<HTMLElement>("main > div");
    const pageBanner = document.querySelector<HTMLElement>("main > header");

    // In real browsers, use pure IntersectionObservers (zero scroll listeners, zero getBoundingClientRect).
    // In jsdom tests (where IntersectionObserverEntry does not exist), fall back to scroll/resize listeners.
    if (
      typeof IntersectionObserver !== "undefined" &&
      typeof IntersectionObserverEntry !== "undefined"
    ) {
      const state = {
        footerInView: false,
        homeDonateInView: false,
        docsInView: false,
        pastBanner: !pageBanner,
        pastHero: !heroTarget,
      };

      const recompute = () => {
        if (state.footerInView || state.homeDonateInView || state.docsInView) {
          setVisible(false);
          return;
        }
        setVisible(state.pastBanner && state.pastHero);
      };

      const blockerIo = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (entry.target === footer) state.footerInView = entry.isIntersecting;
          else if (entry.target === homeDonate) state.homeDonateInView = entry.isIntersecting;
          else if (entry.target === docsEl) state.docsInView = entry.isIntersecting;
        }
        recompute();
      });

      if (footer) blockerIo.observe(footer);
      if (homeDonate) blockerIo.observe(homeDonate);
      if (docsEl) blockerIo.observe(docsEl);

      const thresholds = Array.from({ length: 21 }, (_, i) => i / 20);
      const heroIo = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.target === pageBanner) {
              state.pastBanner = !entry.isIntersecting || entry.boundingClientRect.top < -16;
            } else if (entry.target === heroTarget) {
              const threshold = Math.max(240, window.innerHeight - 100);
              const rect = entry.boundingClientRect;
              state.pastHero =
                (!entry.isIntersecting && rect.bottom <= 0) ||
                (rect.bottom <= threshold && (Boolean(pageBanner) || rect.top < -16));
            }
          }
          recompute();
        },
        { threshold: thresholds },
      );

      if (pageBanner) heroIo.observe(pageBanner);
      if (heroTarget) heroIo.observe(heroTarget);
      recompute();

      return () => {
        blockerIo.disconnect();
        heroIo.disconnect();
      };
    }

    const inView = (element: HTMLElement | null) => {
      const rect = element?.getBoundingClientRect();
      return rect && rect.top < window.innerHeight && rect.bottom > 0;
    };
    const evaluateVisibility = () => {
      if (inView(footer) || inView(homeDonate) || inView(docsEl)) {
        setVisible(false);
        return;
      }
      if (!heroTarget) {
        setVisible(window.scrollY > 110);
        return;
      }
      const rect = heroTarget.getBoundingClientRect();
      const threshold = Math.max(240, window.innerHeight - 100);
      setVisible(window.scrollY > 100 && rect.bottom <= threshold);
    };

    evaluateVisibility();
    window.addEventListener("scroll", evaluateVisibility, { passive: true });
    window.addEventListener("resize", evaluateVisibility, { passive: true });
    return () => {
      window.removeEventListener("scroll", evaluateVisibility);
      window.removeEventListener("resize", evaluateVisibility);
    };
  }, [path]);

  if (path === "/donate") return null;

  return (
    <div
      aria-hidden={!visible}
      className="pointer-events-none fixed inset-x-0 bottom-[max(1.15rem,env(safe-area-inset-bottom))] z-40 flex justify-center px-4"
    >
      <DonationButton
        disabled={!visible}
        tabIndex={visible ? 0 : -1}
        className={cn(
          "inline-flex min-h-14 items-center gap-3 rounded-full border-2 border-background bg-brand-gradient px-8 font-display text-base font-extrabold text-brand-ink ring-1 ring-brand-ink/20 shadow-[0_18px_40px_-8px_rgba(6,38,14,0.5),0_6px_16px_-2px_rgba(6,38,14,0.26)] transition-[opacity,transform,filter] duration-150 ease-out hover:-translate-y-0.5 hover:brightness-95 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-action focus-visible:ring-offset-2 motion-reduce:transition-none sm:min-h-[3.75rem] sm:px-10 sm:text-lg",
          isHindi ? "tracking-normal" : "tracking-[-0.02em]",
          visible
            ? "donate-btn-live pointer-events-auto translate-y-0 opacity-100"
            : "pointer-events-none translate-y-3 opacity-0",
        )}
      >
        <DonateHeartIcon />
        <span>{label}</span>
        <ArrowIcon className="size-4.5 sm:size-5" />
      </DonationButton>
    </div>
  );
}
