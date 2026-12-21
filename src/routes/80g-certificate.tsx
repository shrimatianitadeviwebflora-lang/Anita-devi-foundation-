import { DonationButton } from "@/components/donation/DonationProvider";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";
import { ArrowIcon } from "@/components/site/ArrowLink";
import {
  AnimatedStoryCardsGrid,
  BentoCardsGrid,
  BoldMarquee,
  EditorialCarouselCards,
} from "@/components/site/PageShowcase";
import { SectionHeading } from "@/components/site/SectionHeading";
import { FinalCTA } from "@/components/site/Sections";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { getOrg } from "@/content/site";
import { getUi } from "@/content/ui";
import { useDocumentTitle, useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/80g-certificate")({
  head: () => ({
    meta: [
      { title: "80G Tax Exemption & NGO Details — Shrimati Anita Devi Foundation" },
      {
        name: "description",
        content:
          "See our NGO registration (BR/2022/055854), PAN (ABHCS6171P), and how to get your 80G tax-saving receipt when you donate.",
      },
      {
        property: "og:title",
        content: "80G Tax Exemption & NGO Details — Shrimati Anita Devi Foundation",
      },
      {
        property: "og:description",
        content: "How to get your 80G tax-saving donation receipt and verify our NGO details.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Certificate80gPage,
});

function Certificate80gPage() {
  const { locale, isHindi } = useI18n();
  const ui = getUi(locale);
  const t = ui.certificate80g;
  const meta = ui.routeMeta.certificate80g;
  const org = getOrg(locale);
  useDocumentTitle(meta.title, meta.desc);

  const bentoItems = t.highlights.map((item, idx) => ({
    id: `cert-highlight-${idx}`,
    eyebrow: item.eyebrow,
    title: item.title,
    body: item.body,
    tone: idx === 0 ? ("ink" as const) : idx === 1 ? ("mint" as const) : ("default" as const),
    span: idx === 0 || idx === 3 ? ("wide" as const) : ("narrow" as const),
  }));

  return (
    <>
      <section
        aria-labelledby="cert-hero-h"
        className="border-b border-brand/20 surface-daylight-green"
      >
        <div className="container-site section-y grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <p className="eyebrow mb-4 flex items-center gap-3 text-brand-action">
              <span aria-hidden className="inline-block size-2 rounded-full bg-brand" />
              {t.eyebrow}
            </p>
            <h1 id="cert-hero-h" className="text-display text-balance">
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
                <Link to="/transparency">
                  {t.ctaSecondary} <ArrowIcon />
                </Link>
              </Button>
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="rounded-[2rem] border border-brand/30 card-mint-elevated p-6 text-brand-ink shadow-[0_16px_38px_-16px_oklch(0.45_0.14_150/0.24)] sm:p-8">
              <ShieldCheck aria-hidden className="size-8 text-brand-action" />
              <dl className="mt-6 space-y-4">
                <div className="border-b border-brand-ink/15 pb-3">
                  <dt className="eyebrow text-brand-ink/70">{ui.footer.regLabel}</dt>
                  <dd className="mt-1 font-display text-xl font-extrabold tabular-nums">
                    {org.registrationNo}
                  </dd>
                </div>
                <div>
                  <dt className="eyebrow text-brand-ink/70">{ui.footer.panLabel}</dt>
                  <dd className="mt-1 font-display text-xl font-extrabold tabular-nums">
                    {org.pan}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      <BoldMarquee items={[...t.marqueeItems]} ariaLabel={t.eyebrow} />

      <section
        aria-labelledby="cert-benefits-h"
        className="border-b border-brand/20 surface-sage-mist"
      >
        <div className="container-site section-y">
          <SectionHeading id="cert-benefits-h" eyebrow={t.eyebrow} title={t.benefitsTitle} />
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {t.benefits.map((item) => (
              <article
                key={item.title}
                className="rounded-[1.5rem] border border-brand/25 card-emerald-frost p-6 shadow-[0_12px_28px_-14px_oklch(0.45_0.12_150/0.2)]"
              >
                <h3
                  className={cn(
                    "font-display text-xl font-extrabold text-foreground",
                    !isHindi && "tracking-tight",
                  )}
                >
                  {item.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        aria-labelledby="cert-steps-h"
        className="border-b border-brand/20 surface-mint-sweep"
      >
        <div className="container-site section-y space-y-12">
          <SectionHeading id="cert-steps-h" title={t.stepsTitle} />
          <div className="grid gap-6 md:grid-cols-3">
            {t.steps.map((step) => (
              <div
                key={step.step}
                className="rounded-[1.5rem] border border-brand/25 card-emerald-frost p-6 shadow-[0_12px_28px_-14px_oklch(0.45_0.12_150/0.2)]"
              >
                <span className="font-display text-sm font-extrabold tabular-nums text-brand-action">
                  {step.step}
                </span>
                <h3
                  className={cn(
                    "mt-3 font-display text-xl font-extrabold text-foreground",
                    !isHindi && "tracking-tight",
                  )}
                >
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
              </div>
            ))}
          </div>
          <SectionHeading title={t.highlightsTitle} />
          <BentoCardsGrid items={bentoItems} />
        </div>
      </section>

      <section
        aria-labelledby="cert-csr-h"
        className="border-b border-brand/20 surface-daylight-green"
      >
        <div className="container-site section-y space-y-10">
          <SectionHeading id="cert-csr-h" title={t.csrChecklistTitle} />
          <AnimatedStoryCardsGrid
            items={t.csrChecklist.map((c, idx) => ({
              id: `cert-csr-${idx}`,
              eyebrow: c.eyebrow,
              title: c.title,
              body: c.body,
              tone: idx === 3 ? ("ink" as const) : ("default" as const),
            }))}
          />
          <EditorialCarouselCards
            items={ui.deepShowcase.fieldDispatches.map((d, idx) => ({
              id: `cert-dispatch-${idx}`,
              eyebrow: d.eyebrow,
              title: d.title,
              body: d.body,
              to: d.to,
              ctaLabel: d.ctaLabel,
              tone: idx % 2 === 0 ? ("default" as const) : ("secondary" as const),
            }))}
            ariaLabel={ui.deepShowcase.fieldDispatchesTitle}
          />
        </div>
      </section>

      <section aria-labelledby="cert-faq-h" className="border-b border-brand/20 surface-sage-mist">
        <div className="container-site section-y grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading id="cert-faq-h" title={t.faqsTitle} />
          </div>
          <div className="lg:col-span-8">
            <Accordion
              type="single"
              collapsible
              className="rounded-[1.75rem] border border-brand/25 card-emerald-frost px-6 shadow-[0_14px_34px_-16px_oklch(0.45_0.12_150/0.2)] md:px-8"
            >
              {t.faqs.map((item, idx) => (
                <AccordionItem key={item.q} value={`cert-faq-${idx}`} className="last:border-b-0">
                  <AccordionTrigger
                    className={cn(
                      "py-5 text-left font-display text-lg font-bold hover:no-underline",
                      !isHindi && "tracking-tight",
                    )}
                  >
                    {item.q}
                  </AccordionTrigger>
                  <AccordionContent className="pb-5 text-base leading-relaxed text-muted-foreground">
                    {item.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </section>

      <FinalCTA />
    </>
  );
}
