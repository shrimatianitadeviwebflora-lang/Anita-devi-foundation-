import { DonationButton } from "@/components/donation/DonationProvider";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, Mail, Phone, ShieldCheck } from "lucide-react";
import { ArrowIcon } from "@/components/site/ArrowLink";
import {
  AnimatedStoryCardsGrid,
  BentoCardsGrid,
  BoldMarquee,
  EditorialCarouselCards,
} from "@/components/site/PageShowcase";
import { SectionHeading } from "@/components/site/SectionHeading";
import { FinalCTA } from "@/components/site/Sections";
import { Button } from "@/components/ui/button";
import { getOrg } from "@/content/site";
import { getUi } from "@/content/ui";
import { useDocumentTitle, useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/donation-confirmation")({
  head: () => ({
    meta: [
      { title: "Donation Confirmation & Receipt Guide — Shrimati Anita Devi Foundation" },
      {
        name: "description",
        content:
          "Simple steps to share your UPI or bank transfer details and receive your official 80G donation receipt.",
      },
      {
        property: "og:title",
        content: "Donation Confirmation & Receipt Guide — Shrimati Anita Devi Foundation",
      },
      {
        property: "og:description",
        content: "Share your payment reference and get your official 80G receipt.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DonationConfirmationPage,
});

function DonationConfirmationPage() {
  const { locale } = useI18n();
  const ui = getUi(locale);
  const t = ui.donationConfirmation;
  const meta = ui.routeMeta.donationConfirmation;
  const org = getOrg(locale);
  useDocumentTitle(meta.title, meta.desc);

  const bentoSteps = t.steps.map((step, idx) => ({
    id: `confirm-step-${step.step}`,
    eyebrow: step.step,
    title: step.title,
    body: step.body,
    tone: idx === 0 ? ("mint" as const) : idx === 3 ? ("brand" as const) : ("default" as const),
    span: idx === 0 || idx === 3 ? ("wide" as const) : ("narrow" as const),
  }));

  return (
    <>
      <section
        aria-labelledby="confirm-hero-h"
        className="border-b border-brand/20 surface-daylight-green"
      >
        <div className="container-site section-y grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7">
            <p className="eyebrow mb-4 flex items-center gap-3 text-brand-action">
              <CheckCircle2 aria-hidden className="size-4" />
              {t.eyebrow}
            </p>
            <h1 id="confirm-hero-h" className="text-display text-balance">
              {t.title}
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground text-pretty">
              {t.intro}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <DonationButton>
                  {t.ctaPrimary} <ArrowIcon />
                </DonationButton>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/donor-dashboard">
                  {t.ctaSecondary} <ArrowIcon />
                </Link>
              </Button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-[2rem] border border-brand/30 card-mint-elevated p-6 text-brand-ink shadow-[0_16px_38px_-16px_oklch(0.45_0.14_150/0.24)] sm:p-8">
              <div className="flex items-center gap-2 text-brand-action">
                <ShieldCheck aria-hidden className="size-6" />
                <span className="eyebrow">{t.verifyCardTitle}</span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-brand-ink/85">{t.verifyCardBody}</p>
              <dl className="mt-6 space-y-4 text-sm">
                <div className="border-t border-brand-ink/15 pt-3">
                  <dt className="eyebrow text-brand-ink/70">{t.emailLabel}</dt>
                  <dd className="mt-1">
                    <a
                      href={`mailto:${org.email}`}
                      className="inline-flex min-h-10 items-center gap-2 font-bold break-all hover:underline"
                    >
                      <Mail aria-hidden className="size-4 shrink-0 text-brand-action" />
                      {org.email}
                    </a>
                  </dd>
                </div>
                <div className="border-t border-brand-ink/15 pt-3">
                  <dt className="eyebrow text-brand-ink/70">{t.phoneLabel}</dt>
                  <dd className="mt-1">
                    <a
                      href={org.phoneHref}
                      className="inline-flex min-h-10 items-center gap-2 font-bold tabular-nums hover:underline"
                    >
                      <Phone aria-hidden className="size-4 shrink-0 text-brand-action" />
                      {org.phone}
                    </a>
                  </dd>
                </div>
                <div className="border-t border-brand-ink/15 pt-3">
                  <dt className="eyebrow text-brand-ink/70">{t.accountLabel}</dt>
                  <dd className="mt-1 font-display font-extrabold tabular-nums">
                    {org.bank.accountNumber} · {org.bank.ifsc}
                  </dd>
                </div>
                <div className="border-t border-brand-ink/15 pt-3">
                  <dt className="eyebrow text-brand-ink/70">{t.regLabel}</dt>
                  <dd className="mt-1 font-display font-extrabold tabular-nums">
                    {org.registrationNo} · {ui.footer.panLabel} {org.pan}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      <BoldMarquee items={[...t.marqueeItems]} ariaLabel={t.eyebrow} />

      <section
        aria-labelledby="confirm-steps-h"
        className="border-b border-brand/20 surface-sage-mist"
      >
        <div className="container-site section-y space-y-10">
          <SectionHeading id="confirm-steps-h" eyebrow={t.eyebrow} title={t.stepsTitle} />
          <BentoCardsGrid items={bentoSteps} />
        </div>
      </section>

      <section
        aria-labelledby="confirm-checklist-h"
        className="border-b border-brand/20 surface-mint-sweep"
      >
        <div className="container-site section-y space-y-10">
          <SectionHeading id="confirm-checklist-h" title={t.receiptChecklistTitle} />
          <AnimatedStoryCardsGrid
            items={t.receiptChecklist.map((r, idx) => ({
              id: `confirm-check-${idx}`,
              eyebrow: r.eyebrow,
              title: r.title,
              body: r.body,
              tone:
                idx === 0
                  ? ("mint" as const)
                  : idx === 3
                    ? ("ink" as const)
                    : ("secondary" as const),
            }))}
          />
          <EditorialCarouselCards
            items={ui.deepShowcase.fieldDispatches.map((d, idx) => ({
              id: `confirm-dispatch-${idx}`,
              eyebrow: d.eyebrow,
              title: d.title,
              body: d.body,
              to: d.to,
              ctaLabel: d.ctaLabel,
              tone: idx % 2 === 0 ? ("default" as const) : ("mint" as const),
            }))}
            ariaLabel={ui.deepShowcase.fieldDispatchesTitle}
          />
        </div>
      </section>

      <FinalCTA />
    </>
  );
}
