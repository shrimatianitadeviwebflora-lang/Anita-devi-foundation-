import { useEffect } from "react";
import { useRouterState } from "@tanstack/react-router";

/** Enables scroll reveals once JS runs; without JS every [data-reveal] stays visible. */
export function RevealObserver() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  useEffect(() => {
    const root = document.documentElement;
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      return;
    }
    root.classList.add("js-reveal");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            const target = e.target as HTMLElement;
            target.classList.add("is-visible");
            target.addEventListener(
              "animationend",
              () => target.removeAttribute("data-reveal-wait"),
              { once: true },
            );
            io.unobserve(target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    const raf = window.requestAnimationFrame(() => {
      const vh = window.innerHeight;
      const els = Array.from(
        document.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-visible)"),
      );
      const belowFold: HTMLElement[] = [];
      for (const el of els) {
        if (el.getBoundingClientRect().top <= vh * 0.96) {
          el.classList.add("is-visible");
        } else {
          belowFold.push(el);
        }
      }
      for (const el of belowFold) {
        el.setAttribute("data-reveal-wait", "");
        io.observe(el);
      }
    });
    return () => {
      window.cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [path]);
  return null;
}
