import { DonationButton } from "@/components/donation/DonationProvider";
import { createFileRoute, Link } from "@tanstack/react-router";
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
import { getUi } from "@/content/ui";
import { useDocumentTitle, useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/donor-dashboard")({
  head: () => ({
    meta: [
      { title: "Donor Support Hub — Shrimati Anita Devi Foundation" },
      {
        name: "description",
        content:
          "Get your 80G tax receipt, check our NGO details, find our bank and UPI information, or contact us for CSR and volunteering.",
      },
      { property: "og:title", content: "Donor Support Hub — Shrimati Anita Devi Foundation" },
      {
        property: "og:description",
        content: "80G receipts, bank details, NGO registration, and donor support in one place.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DonorDashboardPage,
});

const cardRoutes = [
  "/donation-confirmation",
  "/80g-certificate",
  "/transparency",
  "/contact-us",
] as const;

function DonorDashboardPage() {
  const { locale, isHindi } = useI18n();
  const ui = getUi(locale);
  const t = ui.donorDashboard;
  const meta = ui.routeMeta.donorDashboard;
  useDocumentTitle(meta.title, meta.desc);

  const bentoCards = t.cards.map((card, idx) => ({
    id: `donor-card-${idx}`,
    eyebrow: card.eyebrow,
    title: card.title,
    body: card.body,
    to: cardRoutes[idx] ?? "/contact-us",
    ctaLabel: card.cta,
    tone: idx === 0 ? ("mint" as const) : idx === 3 ? ("brand" as const) : ("default" as const),
    span: idx === 0 || idx === 3 ? ("wide" as const) : ("narrow" as const),
  }));

  return (
    <>
      <section
        aria-labelledby="donor-hero-h"
        className="border-b border-brand/20 surface-daylight-green"
      >
        <div className="container-site section-y">
          <p className="eyebrow mb-4 flex items-center gap-3 text-brand-action">
            <span aria-hidden className="inline-block size-2 rounded-full bg-brand" />
            {t.eyebrow}
          </p>
          <h1 id="donor-hero-h" className="text-display max-w-4xl text-balance">
            {t.title}
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground text-pretty">
            {t.intro}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <DonationButton>
                {t.ctaPrimary} <ArrowIcon />
              </DonationButton>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/contact-us">
                {t.ctaSecondary} <ArrowIcon />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <BoldMarquee items={[...t.marqueeItems]} ariaLabel={t.eyebrow} />

      <section
        aria-labelledby="donor-cards-h"
        className="border-b border-brand/20 surface-sage-mist"
      >
        <div className="container-site section-y space-y-10">
          <SectionHeading id="donor-cards-h" eyebrow={t.eyebrow} title={t.cardsTitle} />
          <BentoCardsGrid items={bentoCards} />
        </div>
      </section>

      <section
        aria-labelledby="donor-ways-h"
        className="border-b border-brand/20 surface-mint-sweep"
      >
        <div className="container-site section-y space-y-10">
          <SectionHeading id="donor-ways-h" title={t.waysToGiveTitle} />
          <AnimatedStoryCardsGrid
            items={t.waysToGive.map((w, idx) => ({
              id: `donor-way-${idx}`,
              eyebrow: w.eyebrow,
              title: w.title,
              body: w.body,
              tone: idx === 3 ? ("ink" as const) : ("default" as const),
            }))}
          />
          <EditorialCarouselCards
            items={ui.deepShowcase.fieldDispatches.map((d, idx) => ({
              id: `donor-dispatch-${idx}`,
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

      <section
        aria-labelledby="donor-faq-h"
        className="border-b border-brand/20 surface-daylight-green"
      >
        <div className="container-site section-y grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading id="donor-faq-h" title={t.faqsTitle} />
          </div>
          <div className="lg:col-span-8">
            <Accordion
              type="single"
              collapsible
              className="rounded-[1.75rem] border border-brand/25 card-emerald-frost px-6 shadow-[0_14px_34px_-16px_oklch(0.45_0.12_150/0.2)] md:px-8"
            >
              {t.faqs.map((item, idx) => (
                <AccordionItem key={item.q} value={`donor-faq-${idx}`} className="last:border-b-0">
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
