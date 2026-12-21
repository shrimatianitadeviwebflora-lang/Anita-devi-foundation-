import { DonationButton } from "@/components/donation/DonationProvider";
import { useEffect, useRef, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowUpRight, ChevronDown, Languages, Menu, Phone, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getCauses, getOrg } from "@/content/site";
import { getUi } from "@/content/ui";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { DonateHeartIcon } from "./DonateHeartIcon";
import { Logo } from "./Logo";

export function Header() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [workOpen, setWorkOpen] = useState(false);
  const isWorkActive =
    path === "/what-we-do" ||
    path === "/food-donation" ||
    path === "/cow-donation" ||
    path === "/women-empowerment" ||
    path === "/nature-care" ||
    path === "/blog" ||
    path === "/category/blog";
  const [mobileWorkOpen, setMobileWorkOpen] = useState(isWorkActive);
  const hoverTimerRef = useRef<number | null>(null);
  const hoverOpenedAtRef = useRef<number>(0);
  const drawerSwipeRef = useRef<{ x: number; y: number } | null>(null);
  const scrollSentinelRef = useRef<HTMLDivElement>(null);
  const { locale, isHindi, setLocale, toggleLocale } = useI18n();
  const t = getUi(locale);
  const org = getOrg(locale);
  const causes = getCauses(locale);

  const primaryLinks = [
    { to: "/" as const, label: t.nav.home },
    { to: "/about" as const, label: t.nav.about },
    { to: "/gallery" as const, label: t.nav.gallery },
    { to: "/transparency" as const, label: t.nav.transparency },
    { to: "/get-involved" as const, label: t.sections.finalCta.secondary },
    { to: "/contact-us" as const, label: t.nav.contact },
  ];

  useEffect(() => {
    setOpen(false);
    setWorkOpen(false);
    setMobileWorkOpen(isWorkActive);
  }, [path, isWorkActive]);
  useEffect(() => {
    return () => {
      if (hoverTimerRef.current !== null) {
        window.clearTimeout(hoverTimerRef.current);
      }
    };
  }, []);
  useEffect(() => {
    const sentinel = scrollSentinelRef.current;
    if (
      sentinel &&
      typeof IntersectionObserver !== "undefined" &&
      typeof IntersectionObserverEntry !== "undefined"
    ) {
      const io = new IntersectionObserver(([entry]) => {
        if (entry) setScrolled(!entry.isIntersecting);
      });
      io.observe(sentinel);
      return () => io.disconnect();
    }
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const clearHoverTimer = () => {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  };

  const openWorkByHover = () => {
    clearHoverTimer();
    if (!workOpen) {
      hoverOpenedAtRef.current = Date.now();
      setWorkOpen(true);
    }
  };

  const scheduleCloseWork = () => {
    clearHoverTimer();
    hoverTimerRef.current = window.setTimeout(() => {
      setWorkOpen(false);
    }, 140);
  };

  const campaignLinks = [
    { to: "/food-donation" as const, label: t.nav.foodCampaign },
    { to: "/women-empowerment" as const, label: t.nav.womenCampaign },
    { to: "/cow-donation" as const, label: t.nav.cowCampaign },
    { to: "/nature-care" as const, label: t.nav.natureCampaign },
  ];

  const navCls =
    "relative inline-flex min-h-10 items-center rounded-full px-3.5 text-[0.9rem] font-semibold text-foreground/80 transition-colors hover:bg-mint hover:text-brand-ink";

  return (
    <>
      <div className="relative h-0 w-full overflow-visible" aria-hidden="true">
        <div
          ref={scrollSentinelRef}
          className="pointer-events-none absolute top-0 left-0 h-2 w-px"
        />
      </div>
      <header
        className={cn(
          "sticky top-0 z-50 w-full border-b bg-background/95 transition-[border-color,box-shadow] duration-300",
          scrolled
            ? "border-brand/35 shadow-[0_6px_24px_-8px_rgba(16,26,19,0.12)]"
            : "border-brand/20",
        )}
      >
        <div className="container-site flex h-[3.8rem] items-center justify-between gap-2 md:h-[4.75rem] md:gap-4 lg:h-[5.25rem]">
          <Logo compact className="max-w-[calc(100%-8.5rem)] sm:max-w-none" />

          {/* Desktop Navigation */}
          <nav
            aria-label={t.nav.menuTitle}
            className="hidden items-center gap-0.5 rounded-full border border-border/70 bg-secondary/50 p-1 xl:flex"
          >
            <Link
              to="/about"
              className={navCls}
              activeProps={{ className: "bg-background text-brand-ink shadow-2xs" }}
            >
              {t.nav.about}
            </Link>

            <DropdownMenu
              open={workOpen}
              onOpenChange={(next) => {
                clearHoverTimer();
                setWorkOpen(next);
              }}
              modal={false}
            >
              <DropdownMenuTrigger
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") openWorkByHover();
                }}
                onPointerLeave={(e) => {
                  if (e.pointerType === "mouse") scheduleCloseWork();
                }}
                onPointerDown={(e) => {
                  if (
                    e.pointerType === "mouse" &&
                    workOpen &&
                    Date.now() - hoverOpenedAtRef.current < 350
                  ) {
                    e.preventDefault();
                  }
                }}
                onClick={(e) => {
                  if (workOpen && Date.now() - hoverOpenedAtRef.current < 350) {
                    e.preventDefault();
                  }
                }}
                className={cn(
                  navCls,
                  "group cursor-pointer gap-1 data-[state=open]:bg-background data-[state=open]:text-brand-ink data-[state=open]:shadow-2xs",
                  isWorkActive ? "bg-background text-brand-ink shadow-2xs" : undefined,
                )}
              >
                {t.nav.ourWork}
                <ChevronDown
                  aria-hidden
                  className="size-4 text-brand-action transition-transform duration-200 group-data-[state=open]:rotate-180"
                />
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="start"
                sideOffset={8}
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") clearHoverTimer();
                }}
                onPointerLeave={(e) => {
                  if (e.pointerType === "mouse") scheduleCloseWork();
                }}
                className="w-[34rem] max-w-[calc(100vw-2rem)] rounded-2xl border border-border bg-background p-3 shadow-lg duration-200 data-[state=closed]:duration-150"
              >
                <div className="grid grid-cols-2 gap-2">
                  <DropdownMenuItem
                    asChild
                    onSelect={() => setWorkOpen(false)}
                    className="cursor-pointer rounded-xl p-2.5"
                  >
                    <Link to="/what-we-do" className="flex items-center justify-between">
                      <span className="font-semibold">{t.nav.allProgrammes}</span>
                      <ArrowUpRight aria-hidden className="size-4 text-brand-action" />
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    asChild
                    onSelect={() => setWorkOpen(false)}
                    className="cursor-pointer rounded-xl p-2.5"
                  >
                    <Link to="/blog" className="flex items-center justify-between">
                      <span className="font-semibold">{t.nav.blog}</span>
                      <ArrowUpRight aria-hidden className="size-4 text-brand-action" />
                    </Link>
                  </DropdownMenuItem>
                </div>
                <DropdownMenuSeparator className="my-2" />
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    {causes.map((c) => (
                      <DropdownMenuItem
                        key={c.id}
                        asChild
                        onSelect={() => setWorkOpen(false)}
                        className="cursor-pointer rounded-xl px-2.5 py-2"
                      >
                        <Link to="/what-we-do" hash={c.id} className="flex items-start gap-2.5">
                          <span className="font-display text-xs font-extrabold text-brand-action">
                            {c.number}
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate font-semibold">{c.title}</span>
                            <span className="block truncate text-xs text-muted-foreground">
                              {c.label}
                            </span>
                          </span>
                        </Link>
                      </DropdownMenuItem>
                    ))}
                  </div>
                  <div className="space-y-1">
                    {campaignLinks.map((c) => (
                      <DropdownMenuItem
                        key={c.to}
                        asChild
                        onSelect={() => setWorkOpen(false)}
                        className="cursor-pointer rounded-xl bg-mint/45 px-3 py-2 text-brand-ink focus:bg-mint"
                      >
                        <Link to={c.to} className="flex items-center justify-between gap-2">
                          <span className="truncate font-semibold">{c.label}</span>
                          <ArrowUpRight aria-hidden className="size-4 shrink-0 text-brand-action" />
                        </Link>
                      </DropdownMenuItem>
                    ))}
                  </div>
                </div>
              </DropdownMenuContent>
            </DropdownMenu>

            {primaryLinks.slice(2).map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className={navCls}
                activeProps={{ className: "bg-background text-brand-ink shadow-2xs" }}
              >
                {l.label}
              </Link>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex shrink-0 items-center gap-2">
            {/* Desktop & tablet quick language switcher */}
            <button
              type="button"
              onClick={toggleLocale}
              aria-label={isHindi ? "Switch language to English" : "भाषा हिन्दी में बदलें"}
              className="hidden h-10 items-center gap-1.5 rounded-full border border-border bg-secondary/70 px-3 text-xs font-bold text-foreground transition-colors hover:border-brand-action hover:bg-mint hover:text-brand-ink sm:inline-flex"
            >
              <Languages aria-hidden className="size-4 text-brand-action" />
              <span>{isHindi ? "English" : "हिन्दी"}</span>
            </button>

            {/* Compact mobile Donate pill so mobile visitors always have 1-tap donate access */}
            <Button asChild size="sm" className="min-h-11 px-3.5 text-xs font-bold sm:hidden">
              <DonationButton>
                <DonateHeartIcon className="size-3.5 sm:size-3.5" /> {t.nav.donate}
              </DonationButton>
            </Button>

            {/* Desktop & tablet Donate CTA */}
            <Button asChild className="hidden sm:inline-flex">
              <DonationButton>
                <DonateHeartIcon className="size-4 sm:size-4" /> {t.nav.donateNow}
              </DonationButton>
            </Button>

            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="size-11 rounded-full border-brand-action/30 bg-brand/15 text-brand-action hover:bg-brand-ink hover:text-brand xl:hidden"
                  aria-label={t.nav.openMenuAria}
                >
                  <Menu className="size-5" />
                </Button>
              </SheetTrigger>
              <SheetContent
                side="right"
                onTouchStart={(e) => {
                  const touch = e.touches[0];
                  if (touch) drawerSwipeRef.current = { x: touch.clientX, y: touch.clientY };
                }}
                onTouchEnd={(e) => {
                  const start = drawerSwipeRef.current;
                  drawerSwipeRef.current = null;
                  const touch = e.changedTouches[0];
                  if (!start || !touch) return;
                  const dx = touch.clientX - start.x;
                  const dy = Math.abs(touch.clientY - start.y);
                  if (dx > 64 && dx > dy * 1.4) setOpen(false);
                }}
                onTouchCancel={() => {
                  drawerSwipeRef.current = null;
                }}
                closeButtonClassName="top-[calc(0.5rem+env(safe-area-inset-top,0px))] right-4 sm:top-[calc(0.75rem+env(safe-area-inset-top,0px))]"
                className="flex w-full max-w-md flex-col gap-0 border-l bg-background p-0"
              >
                <div className="flex h-[calc(3.75rem+env(safe-area-inset-top,0px))] shrink-0 items-center border-b px-4 pt-[env(safe-area-inset-top,0px)] pr-16 sm:h-[calc(4.25rem+env(safe-area-inset-top,0px))] sm:px-5">
                  <SheetTitle className="sr-only">{t.nav.menuTitle}</SheetTitle>
                  <Logo compact />
                </div>
                <SheetDescription className="sr-only">{t.nav.menuDesc}</SheetDescription>

                {/* Compact Single-Row Language Switcher */}
                <div className="flex shrink-0 items-center justify-between gap-2 border-b px-4 py-1.5 sm:px-5 sm:py-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                    <Languages aria-hidden className="size-4 text-brand-action" />
                    {t.nav.languageHeading}
                  </span>
                  <div
                    role="group"
                    aria-label={t.nav.languageGroupAria}
                    className="inline-flex rounded-full border border-border bg-secondary/60 p-0.5"
                  >
                    <button
                      type="button"
                      aria-pressed={locale === "en"}
                      onClick={() => setLocale("en")}
                      className={cn(
                        "min-h-9 cursor-pointer rounded-full px-2.5 text-xs font-bold transition-colors sm:px-3",
                        locale === "en"
                          ? "bg-brand text-brand-ink shadow-2xs"
                          : "text-foreground/75 hover:text-brand-ink",
                      )}
                    >
                      English
                    </button>
                    <button
                      type="button"
                      aria-pressed={locale === "hi"}
                      onClick={() => setLocale("hi")}
                      className={cn(
                        "min-h-9 cursor-pointer rounded-full px-2.5 text-xs font-bold transition-colors sm:px-3",
                        locale === "hi"
                          ? "bg-brand text-brand-ink shadow-2xs"
                          : "text-foreground/75 hover:text-brand-ink",
                      )}
                    >
                      हिन्दी
                    </button>
                  </div>
                </div>

                <nav
                  aria-label="Mobile"
                  className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-1.5 sm:px-5 sm:py-2.5"
                >
                  <ul className="mobile-nav-list divide-y divide-border/50">
                    {primaryLinks.slice(0, 2).map((l) => (
                      <li key={l.to}>
                        <Link
                          to={l.to}
                          className={cn(
                            "mobile-nav-link group flex items-center justify-between rounded-xl px-3.5 font-display leading-tight font-extrabold text-brand-ink transition-colors hover:bg-mint/70",
                            isHindi ? "tracking-normal" : "tracking-[-0.025em]",
                          )}
                          activeProps={{ className: "bg-mint text-brand-ink" }}
                        >
                          <span>{l.label}</span>
                          <ArrowUpRight
                            aria-hidden
                            className="size-[1.125rem] shrink-0 text-brand-action/70 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none sm:size-5"
                          />
                        </Link>
                      </li>
                    ))}

                    <li>
                      <div className="flex items-center justify-between gap-2">
                        <Link
                          to="/what-we-do"
                          className={cn(
                            "mobile-nav-link flex flex-1 items-center rounded-xl px-3.5 font-display leading-tight font-extrabold text-brand-ink transition-colors hover:bg-mint/70",
                            isHindi ? "tracking-normal" : "tracking-[-0.025em]",
                            isWorkActive && "bg-mint text-brand-ink",
                          )}
                        >
                          {t.nav.ourWork}
                        </Link>
                        <button
                          type="button"
                          aria-expanded={mobileWorkOpen}
                          aria-controls="mobile-our-work-submenu"
                          aria-label={t.nav.ourWork}
                          onClick={() => setMobileWorkOpen((v) => !v)}
                          className={cn(
                            "inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-border/70 bg-secondary/70 text-brand-ink transition-colors hover:border-brand-action hover:bg-mint",
                            mobileWorkOpen && "border-brand-action bg-mint",
                          )}
                        >
                          <ChevronDown
                            aria-hidden
                            className={cn(
                              "size-5 text-brand-action transition-transform duration-200 ease-(--ease-expo) motion-reduce:transition-none",
                              mobileWorkOpen && "rotate-180",
                            )}
                          />
                        </button>
                      </div>
                      <div
                        id="mobile-our-work-submenu"
                        className={cn(
                          "grid transition-[grid-template-rows,opacity] duration-200 ease-(--ease-expo) motion-reduce:transition-none",
                          mobileWorkOpen
                            ? "grid-rows-[1fr] opacity-100"
                            : "pointer-events-none grid-rows-[0fr] opacity-0",
                        )}
                      >
                        <div className="overflow-hidden">
                          <ul className="ml-3.5 space-y-0.5 border-l-2 border-border/80 py-1.5 pl-3.5">
                            {causes.map((c) => (
                              <li key={c.id}>
                                <Link
                                  to="/what-we-do"
                                  hash={c.id}
                                  className="group flex min-h-11 items-center gap-3 rounded-xl px-3 text-[0.9375rem] font-bold text-foreground transition-colors hover:bg-mint/60 hover:text-brand-ink sm:text-base"
                                >
                                  <span className="font-display text-xs font-extrabold tabular-nums text-brand-action">
                                    {c.number}
                                  </span>
                                  <span className="truncate">{c.title}</span>
                                </Link>
                              </li>
                            ))}
                            {campaignLinks.map((c) => (
                              <li key={c.to}>
                                <Link
                                  to={c.to}
                                  className="group flex min-h-11 items-center justify-between rounded-xl px-3 text-[0.9375rem] font-bold text-brand-ink transition-colors hover:bg-mint/60 sm:text-base"
                                >
                                  <span className="truncate">{c.label}</span>
                                  <ArrowUpRight
                                    aria-hidden
                                    className="size-4 shrink-0 text-brand-action opacity-75 transition-opacity group-hover:opacity-100"
                                  />
                                </Link>
                              </li>
                            ))}
                            <li>
                              <Link
                                to="/blog"
                                className="group flex min-h-11 items-center justify-between rounded-xl px-3 text-[0.9375rem] font-bold text-foreground transition-colors hover:bg-mint/60 hover:text-brand-ink sm:text-base"
                              >
                                <span className="truncate">{t.nav.blog}</span>
                                <ArrowUpRight
                                  aria-hidden
                                  className="size-4 shrink-0 text-brand-action opacity-75 transition-opacity group-hover:opacity-100"
                                />
                              </Link>
                            </li>
                          </ul>
                        </div>
                      </div>
                    </li>

                    {primaryLinks.slice(2).map((l) => (
                      <li key={l.to}>
                        <Link
                          to={l.to}
                          className={cn(
                            "mobile-nav-link group flex items-center justify-between rounded-xl px-3.5 font-display leading-tight font-extrabold text-brand-ink transition-colors hover:bg-mint/70",
                            isHindi ? "tracking-normal" : "tracking-[-0.025em]",
                          )}
                          activeProps={{ className: "bg-mint text-brand-ink" }}
                        >
                          <span>{l.label}</span>
                          <ArrowUpRight
                            aria-hidden
                            className="size-[1.125rem] shrink-0 text-brand-action/70 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none sm:size-5"
                          />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>

                <div className="shrink-0 border-t bg-background px-4 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom,0px))] sm:px-5 sm:py-3">
                  <Button asChild size="lg" className="h-11 w-full">
                    <DonationButton onClick={() => setOpen(false)}>
                      <DonateHeartIcon className="size-4 sm:size-4" /> {t.nav.donateNow}
                    </DonationButton>
                  </Button>
                  <div className="mt-1.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    <a
                      href={org.phoneHref}
                      className="inline-flex min-h-9 items-center gap-1.5 font-medium text-foreground/85 hover:text-brand-action"
                    >
                      <Phone aria-hidden className="size-3.5 text-brand-action" /> {org.phone}
                    </a>
                    <span className="inline-flex items-center gap-1 font-medium tabular-nums">
                      <ShieldCheck aria-hidden className="size-3.5 text-brand-action" />{" "}
                      {t.nav.regPrefix} {org.registrationNo}
                    </span>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>
    </>
  );
}
