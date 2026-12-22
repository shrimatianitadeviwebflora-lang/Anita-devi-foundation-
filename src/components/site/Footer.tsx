import { DonationButton } from "@/components/donation/DonationProvider";
import { Link } from "@tanstack/react-router";
import {
  Building2,
  ChevronRight,
  Facebook,
  Heart,
  Instagram,
  Mail,
  MapPin,
  Phone,
  Youtube,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { getOrg } from "@/content/site";
import { getUi } from "@/content/ui";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { ArrowIcon } from "./ArrowLink";
import { Logo } from "./Logo";
import { MetaPixelConsent } from "./MetaPixelConsent";

export function Footer() {
  const { locale, isHindi } = useI18n();
  const t = getUi(locale);
  const org = getOrg(locale);

  const usefulLinks = [
    { to: "/" as const, label: t.nav.home },
    { to: "/about" as const, label: t.nav.about },
    { to: "/what-we-do" as const, label: t.nav.ourWork },
    { to: "/gallery" as const, label: t.nav.gallery },
    { to: "/transparency" as const, label: t.nav.transparency },
    { to: "/get-involved" as const, label: t.sections.finalCta.secondary },
    { to: "/contact-us" as const, label: t.nav.contact },
    { to: "/blog" as const, label: t.nav.blog },
    { to: "/80g-certificate" as const, label: t.nav.certificate80g },
    { to: "/donor-dashboard" as const, label: t.donorDashboard.eyebrow },
  ];

  const campaignLinks = [
    { to: "/food-donation" as const, label: t.nav.foodCampaign },
    { to: "/women-empowerment" as const, label: t.nav.womenCampaign },
    { to: "/cow-donation" as const, label: t.nav.cowCampaign },
    { to: "/nature-care" as const, label: t.nav.natureCampaign },
  ];

  const socialLinks = [
    {
      href: org.instagram,
      label: t.footer.instagram,
      icon: Instagram,
      external: true,
    },
    {
      href: org.facebook,
      label: "Facebook",
      icon: Facebook,
      external: true,
    },
    {
      href: org.youtube,
      label: "YouTube",
      icon: Youtube,
      external: true,
    },
    {
      href: org.phoneHref,
      label: isHindi ? `${org.phone} पर कॉल करें` : `Call ${org.phone}`,
      icon: Phone,
      external: false,
    },
  ];

  const legalLinks = [
    { to: "/privacy-policy-2" as const, label: t.footer.legal.privacy },
    { to: "/terms-and-conditions" as const, label: t.footer.legal.terms },
    { to: "/refund-cancellation" as const, label: t.footer.legal.refund },
    { to: "/disclaimers" as const, label: t.footer.legal.disclaimer },
  ];

  const linkClass =
    "group inline-flex min-h-9 items-center gap-1.5 py-0.5 text-[13px] leading-snug text-background/85 transition-colors hover:text-brand focus-visible:outline-brand sm:text-sm";

  return (
    <footer
      id="site-footer"
      className="relative overflow-hidden border-t border-background/15 bg-brand-ink text-background"
    >
      {/* Decorative botanical leaf watermark; low opacity keeps foreground contrast unobstructed */}
      <svg
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 280 280"
        fill="none"
        className="pointer-events-none absolute -right-10 -bottom-10 size-64 select-none text-brand opacity-[0.04] sm:size-80"
      >
        <path
          d="M250 265C190 230 142 178 108 112C88 73 76 42 70 18"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path d="M112 118C74 118 40 94 26 56C64 56 98 80 112 118Z" fill="currentColor" />
        <path d="M148 164C104 168 64 146 46 106C88 102 128 124 148 164Z" fill="currentColor" />
        <path d="M188 206C142 214 98 196 76 156C122 148 166 168 188 206Z" fill="currentColor" />
        <path d="M126 112C126 74 150 40 188 26C188 64 164 98 126 112Z" fill="currentColor" />
        <path d="M164 158C168 116 196 82 238 70C234 112 206 146 164 158Z" fill="currentColor" />
        <path d="M204 202C212 162 240 134 274 128C268 166 242 194 204 202Z" fill="currentColor" />
      </svg>

      <div className="container-site relative z-10 py-8 md:py-12">
        {/* Compact centered medallion, foundation identity & action row */}
        <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
          <div className="flex flex-col items-center gap-3 sm:flex-row sm:gap-5 sm:text-left">
            <div className="flex size-20 shrink-0 items-center justify-center rounded-full bg-background p-2.5 shadow-sm ring-2 ring-brand/30 sm:size-24">
              <Logo
                compact
                className="w-full justify-center focus-visible:outline-brand [&_img]:h-auto [&_img]:max-h-10 [&_img]:w-full"
              />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                <p
                  className={cn(
                    "font-display text-lg font-bold text-background sm:text-xl",
                    !isHindi && "tracking-tight",
                  )}
                >
                  {org.name}
                </p>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-background/20 bg-background/10 px-2.5 py-0.5 text-[11px] font-medium text-background/90 tabular-nums">
                  <span>{org.registrationNo}</span>
                  <span aria-hidden="true" className="text-brand">
                    ·
                  </span>
                  <span>PAN {org.pan}</span>
                </span>
              </div>
              <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-background/80 sm:text-sm">
                {t.footer.blurb}
              </p>
            </div>
          </div>

          <div
            className="mt-4 flex flex-wrap items-center justify-center gap-2.5"
            aria-label={t.footer.socialLabel}
          >
            {socialLinks.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.label}
                  href={item.href}
                  target={item.external ? "_blank" : undefined}
                  rel={item.external ? "noopener noreferrer" : undefined}
                  aria-label={item.label}
                  className="inline-flex size-10 items-center justify-center rounded-full border border-background/25 bg-background/10 text-background transition-colors duration-200 hover:border-brand hover:bg-brand hover:text-brand-ink focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-brand sm:size-11"
                >
                  <Icon aria-hidden="true" className="size-4 sm:size-5" />
                </a>
              );
            })}
            <Button
              asChild
              size="default"
              className="h-10 px-5 focus-visible:outline-brand sm:h-11"
            >
              <DonationButton>
                <Heart aria-hidden="true" /> {t.nav.donateNow} <ArrowIcon />
              </DonationButton>
            </Button>
          </div>
        </div>

        {/* Parallel navigation, causes & contact columns */}
        <div className="mt-7 border-t border-background/15 pt-7">
          <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
            <div className="min-w-0 lg:col-span-5">
              <h2 className="eyebrow text-brand">{t.footer.exploreTitle}</h2>
              <ul className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-0.5">
                {usefulLinks.map((item) => (
                  <li key={item.to}>
                    <Link to={item.to} className={linkClass}>
                      <ChevronRight
                        aria-hidden="true"
                        className="size-3.5 shrink-0 text-brand transition-transform duration-200 group-hover:translate-x-0.5"
                      />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="min-w-0 lg:col-span-3">
              <h2 className="eyebrow text-brand">{t.footer.causesTitle}</h2>
              <ul className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-0.5 lg:grid-cols-1">
                {campaignLinks.map((item) => (
                  <li key={item.to}>
                    <Link to={item.to} className={linkClass}>
                      <ChevronRight
                        aria-hidden="true"
                        className="size-3.5 shrink-0 text-brand transition-transform duration-200 group-hover:translate-x-0.5"
                      />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="min-w-0 lg:col-span-4">
              <h2 className="eyebrow text-brand">{t.footer.contactTitle}</h2>
              <ul className="mt-2.5 grid gap-2.5 text-[13px] text-background/85 sm:grid-cols-2 lg:grid-cols-1 lg:gap-2 sm:text-sm">
                <li>
                  <a
                    href={org.phoneHref}
                    className="group inline-flex min-h-9 items-center gap-2.5 transition-colors hover:text-brand focus-visible:outline-brand"
                  >
                    <span
                      aria-hidden="true"
                      className="flex size-8 shrink-0 items-center justify-center rounded-full border border-brand/30 bg-brand/15 text-brand transition-colors group-hover:bg-brand group-hover:text-brand-ink"
                    >
                      <Phone className="size-3.5" />
                    </span>
                    <span className="tabular-nums">{org.phone}</span>
                  </a>
                </li>
                <li>
                  <a
                    href={`mailto:${org.email}`}
                    className="group inline-flex min-h-9 items-center gap-2.5 break-all transition-colors hover:text-brand focus-visible:outline-brand"
                  >
                    <span
                      aria-hidden="true"
                      className="flex size-8 shrink-0 items-center justify-center rounded-full border border-brand/30 bg-brand/15 text-brand transition-colors group-hover:bg-brand group-hover:text-brand-ink"
                    >
                      <Mail className="size-3.5" />
                    </span>
                    <span>{org.email}</span>
                  </a>
                </li>
                <li className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full border border-brand/30 bg-brand/15 text-brand"
                  >
                    <MapPin className="size-3.5" />
                  </span>
                  <span className="leading-snug">{org.address}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full border border-brand/30 bg-brand/15 text-brand"
                  >
                    <Building2 className="size-3.5" />
                  </span>
                  <span className="leading-snug">
                    <span className="font-semibold text-background/75">
                      {t.footer.branchLabel}:{" "}
                    </span>
                    {org.branchAddress}
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom copyright & legal bar */}
        <div className="mt-6 flex flex-col justify-between gap-2.5 border-t border-background/15 pt-5 text-xs text-background/80 md:flex-row md:items-center">
          <p>{t.footer.copyright(new Date().getFullYear())}</p>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-0.5 sm:flex sm:flex-wrap sm:gap-x-5">
            {legalLinks.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="inline-flex min-h-9 items-center text-background/80 transition-colors hover:text-brand focus-visible:outline-brand focus-visible:underline"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <MetaPixelConsent />
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
