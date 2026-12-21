import { DonationButton } from "@/components/donation/DonationProvider";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Quote } from "lucide-react";
import { ArrowIcon } from "@/components/site/ArrowLink";
import {
  AnimatedMediaCarousel,
  BentoCardsGrid,
  BoldMarquee,
  EditorialCarouselCards,
  ProcessStepsGrid,
} from "@/components/site/PageShowcase";
import { SectionHeading } from "@/components/site/SectionHeading";
import { FinalCTA, Img } from "@/components/site/Sections";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { getPhotos } from "@/content/site";
import { getUi } from "@/content/ui";
import { useDocumentTitle, useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/food-donation")({
  head: () => ({
    meta: [
      { title: "Food Donation — Shrimati Anita Devi Foundation" },
      {
        name: "description",
        content:
          "Help serve fresh, warm meals to children, daily-wage workers, and families in need. Share extra food or sponsor a meal drive.",
      },
      { property: "og:title", content: "Food Donation — Shrimati Anita Devi Foundation" },
      {
        property: "og:description",
        content:
          "Help serve fresh, warm meals to children, daily-wage workers, and families in need. Share extra food or sponsor a meal drive.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FoodDonationPage,
});

function FoodDonationPage() {
  const { locale, isHindi } = useI18n();
  const ui = getUi(locale);
  const t = ui.foodDonation;
  const meta = ui.routeMeta.foodDonation;
  const photos = getPhotos(locale);
  useDocumentTitle(meta.title, meta.desc);

  const carouselSlides = [
    { photo: photos.foodService, eyebrow: t.eyebrow, caption: t.pillars[3]?.title ?? t.title },
    { photo: photos.foodKitchen, eyebrow: t.eyebrow, caption: t.pillars[0]?.title ?? t.title },
    { photo: photos.foodQueue, eyebrow: t.eyebrow, caption: t.pillars[1]?.title ?? t.title },
    { photo: photos.foodPlates, eyebrow: t.eyebrow, caption: t.pillars[2]?.title ?? t.title },
  ];

  const bentoItems = [
    {
      id: "food-pillar-0",
      title: t.pillars[0]?.title ?? "",
      body: t.pillars[0]?.body ?? "",
      photo: photos.foodKitchen,
      tone: "ink" as const,
      span: "wide" as const,
    },
    {
      id: "food-pillar-1",
      title: t.pillars[1]?.title ?? "",
      body: t.pillars[1]?.body ?? "",
      tone: "mint" as const,
      span: "narrow" as const,
    },
    {
      id: "food-pillar-2",
      title: t.pillars[2]?.title ?? "",
      body: t.pillars[2]?.body ?? "",
      tone: "brand" as const,
      span: "narrow" as const,
    },
    {
      id: "food-pillar-3",
      title: t.pillars[3]?.title ?? "",
      body: t.pillars[3]?.body ?? "",
      photo: photos.foodCommunity,
      tone: "ink" as const,
      span: "wide" as const,
    },
  ];

  return (
    <>
      {/* Campaign Hero */}
      <section
        aria-labelledby="food-hero-h"
        className="border-b border-brand/20 surface-daylight-green"
      >
        <div className="container-site section-y grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <p className="eyebrow mb-4 flex items-center gap-3 text-brand-action">
              <span aria-hidden className="inline-block size-2 rounded-full bg-brand" />
              {t.eyebrow}
            </p>
            <h1 id="food-hero-h" className="text-display text-balance">
              {t.title}
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground text-pretty">
              {t.intro}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <DonationButton search={{ cause: "food" }}>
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
          <div className="lg:col-span-6">
            <div className="aspect-4/3 overflow-hidden rounded-[2rem] border border-border bg-secondary">
              <Img photo={photos.foodService} sizes="(min-width:1024px) 46vw, 100vw" />
            </div>
          </div>
        </div>
      </section>

      {/* Bold Marquee */}
      <BoldMarquee items={t.pillars.map((p) => p.title)} ariaLabel={t.eyebrow} />

      {/* 4-Pillar Food Mission Bento Grid & Documentary Carousel */}
      <section
        aria-labelledby="food-pillars-h"
        className="border-b border-brand/20 surface-sage-mist"
      >
        <div className="container-site section-y space-y-12">
          <h2 id="food-pillars-h" className="sr-only">
            {t.eyebrow}
          </h2>
          <BentoCardsGrid items={bentoItems} />
          <AnimatedMediaCarousel slides={carouselSlides} ariaLabel={t.eyebrow} />
        </div>
      </section>

      {/* How Food Seva Works */}
      <section
        aria-labelledby="food-steps-h"
        className="border-b border-brand/20 surface-mint-sweep"
      >
        <div className="container-site section-y">
          <SectionHeading id="food-steps-h" eyebrow={t.eyebrow} title={t.stepsTitle} />
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {t.steps.map((item) => (
              <div
                key={item.step}
                className="rounded-[1.5rem] border border-brand/25 card-emerald-frost p-6 shadow-[0_12px_28px_-14px_oklch(0.45_0.12_150/0.2)]"
              >
                <span className="font-display text-sm font-extrabold tabular-nums text-brand-action">
                  {item.step}
                </span>
                <h3
                  className={cn(
                    "mt-3 font-display text-xl font-extrabold text-foreground",
                    !isHindi && "tracking-tight",
                  )}
                >
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Impact & Meal Note Band */}
      <section
        aria-label={t.eyebrow}
        className="border-b border-brand-action/25 surface-emerald-stage text-brand-ink"
      >
        <div className="container-site section-y">
          <div className="mx-auto max-w-3xl text-center">
            <blockquote
              className={cn(
                "font-display text-2xl font-extrabold leading-snug text-brand-ink sm:text-3xl",
                !isHindi && "tracking-tight",
              )}
            >
              “{t.impactQuote}”
            </blockquote>
            <p className="mt-5 text-base font-medium leading-relaxed text-brand-ink/85 tabular-nums">
              {t.mealNote}
            </p>
          </div>
        </div>
      </section>

      {/* Kitchen Hygiene Protocols */}
      <section
        aria-labelledby="food-hygiene-h"
        className="border-b border-brand/20 surface-sage-mist"
      >
        <div className="container-site section-y space-y-10">
          <SectionHeading id="food-hygiene-h" title={t.hygieneProtocolsTitle} />
          <ProcessStepsGrid items={[...t.hygieneProtocols]} />
          <EditorialCarouselCards
            items={ui.deepShowcase.fieldDispatches.map((d, idx) => ({
              id: `food-dispatch-${idx}`,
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

      {/* Food Donor Testimonials */}
      <section
        aria-labelledby="food-testimonials-h"
        className="border-b border-brand/20 surface-mint-sweep"
      >
        <div className="container-site section-y">
          <SectionHeading id="food-testimonials-h" title={t.testimonialsTitle} />
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {t.testimonials.map((item) => (
              <figure
                key={item.name}
                className="flex flex-col justify-between rounded-[1.5rem] border border-brand/25 card-emerald-frost p-6 shadow-[0_12px_28px_-14px_oklch(0.45_0.12_150/0.22)]"
              >
                <div>
                  <Quote aria-hidden className="size-6 text-brand-action" />
                  <blockquote className="mt-4 text-base leading-relaxed text-foreground">
                    “{item.quote}”
                  </blockquote>
                </div>
                <figcaption
                  className={cn(
                    "mt-5 font-display text-base font-extrabold text-brand-ink",
                    !isHindi && "tracking-tight",
                  )}
                >
                  {item.name}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Food Donation FAQs */}
      <section
        aria-labelledby="food-faq-h"
        className="border-b border-brand/20 surface-daylight-green"
      >
        <div className="container-site section-y grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading id="food-faq-h" title={t.faqsTitle} />
          </div>
          <div className="lg:col-span-8">
            <Accordion
              type="single"
              collapsible
              className="rounded-[1.75rem] border border-brand/25 card-emerald-frost px-6 shadow-[0_14px_34px_-16px_oklch(0.45_0.12_150/0.2)] md:px-8"
            >
              {t.faqs.map((item, idx) => (
                <AccordionItem key={item.q} value={`food-faq-${idx}`} className="last:border-b-0">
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
