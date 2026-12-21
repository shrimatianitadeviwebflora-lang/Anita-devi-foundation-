import { DonationButton } from "@/components/donation/DonationProvider";
import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, Quote } from "lucide-react";
import { ArrowIcon } from "@/components/site/ArrowLink";
import {
  AnimatedMediaCarousel,
  BentoCardsGrid,
  BoldMarquee,
  EditorialCarouselCards,
  ProcessStepsGrid,
} from "@/components/site/PageShowcase";
import { SectionHeading } from "@/components/site/SectionHeading";
import { FinalCTA, IllustrativeTag, Img } from "@/components/site/Sections";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { getGallery } from "@/content/gallery";
import { getPhotos } from "@/content/site";
import { getUi } from "@/content/ui";
import { useDocumentTitle, useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/cow-donation")({
  head: () => ({
    meta: [
      { title: "Cow Care & Gau Seva — Shrimati Anita Devi Foundation" },
      {
        name: "description",
        content:
          "Support Gau Seva with green fodder, clean water, safe shelter, and doctor care for rescued and stray cows.",
      },
      { property: "og:title", content: "Cow Care & Gau Seva — Shrimati Anita Devi Foundation" },
      {
        property: "og:description",
        content:
          "Support Gau Seva with green fodder, clean water, safe shelter, and doctor care for rescued and stray cows.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CowDonationPage,
});

function CowDonationPage() {
  const { locale, isHindi } = useI18n();
  const ui = getUi(locale);
  const t = ui.cowDonation;
  const meta = ui.routeMeta.cowDonation;
  const photos = getPhotos(locale);
  const cowGallery = getGallery(locale).filter((item) => item.category === "Gau Seva");
  useDocumentTitle(meta.title, meta.desc);

  const cowSlides = t.pillars.map((pillar, idx) => ({
    photo: cowGallery[idx]?.photo ?? photos.cowCare,
    eyebrow: t.eyebrow,
    caption: pillar.title,
  }));

  const cowBento = [
    {
      id: "cow-pillar-0",
      title: t.pillars[0]?.title ?? "",
      body: t.pillars[0]?.body ?? "",
      photo: cowGallery[1]?.photo ?? photos.cowCare,
      tone: "ink" as const,
      span: "wide" as const,
    },
    {
      id: "cow-pillar-1",
      title: t.pillars[1]?.title ?? "",
      body: t.pillars[1]?.body ?? "",
      tone: "mint" as const,
      span: "narrow" as const,
    },
    {
      id: "cow-pillar-2",
      title: t.pillars[2]?.title ?? "",
      body: t.pillars[2]?.body ?? "",
      tone: "brand" as const,
      span: "wide" as const,
      to: "/donate?cause=cow#donation-form",
      ctaLabel: t.ctaPrimary,
    },
  ];

  return (
    <>
      {/* Campaign Hero */}
      <section
        aria-labelledby="cow-hero-h"
        className="border-b border-brand/20 surface-daylight-green"
      >
        <div className="container-site section-y grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <p className="eyebrow mb-4 flex items-center gap-3 text-brand-action">
              <span aria-hidden className="inline-block size-2 rounded-full bg-brand" />
              {t.eyebrow}
            </p>
            <h1 id="cow-hero-h" className="text-display text-balance">
              {t.title}
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground text-pretty">
              {t.intro}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <DonationButton search={{ cause: "cow" }}>
                  {t.ctaPrimary} <ArrowIcon />
                </DonationButton>
              </Button>
            </div>
          </div>
          <div className="lg:col-span-6">
            <div className="relative aspect-4/3 overflow-hidden rounded-[2rem] border border-border bg-secondary">
              <Img photo={photos.cowCare} sizes="(min-width:1024px) 46vw, 100vw" />
              {photos.cowCare.illustrative && <IllustrativeTag />}
            </div>
          </div>
        </div>
      </section>

      {/* Bold Marquee */}
      <BoldMarquee variant="ink" items={t.pillars.map((p) => p.title)} ariaLabel={t.eyebrow} />

      {/* 3 Pillars Bento & Carousel */}
      <section
        aria-labelledby="cow-pillars-h"
        className="border-b border-brand/20 surface-sage-mist"
      >
        <div className="container-site section-y space-y-10">
          <SectionHeading id="cow-pillars-h" eyebrow={t.eyebrow} title={t.pillarsTitle} />
          <BentoCardsGrid items={cowBento} />
          <AnimatedMediaCarousel slides={cowSlides} ariaLabel={t.pillarsTitle} />
        </div>
      </section>

      {/* 9 Gaushala Seva Initiatives */}
      <section
        aria-labelledby="cow-initiatives-h"
        className="border-b border-brand/20 surface-mint-sweep"
      >
        <div className="container-site section-y">
          <SectionHeading id="cow-initiatives-h" title={t.initiativesTitle} />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {t.initiatives.map((item) => (
              <DonationButton
                key={item}

                search={{ cause: "cow" }}

                className="group flex min-h-14 items-center justify-between gap-4 rounded-2xl border border-brand/25 card-emerald-frost px-5 py-4 shadow-[0_10px_24px_-14px_oklch(0.45_0.12_150/0.2)] transition-[transform,border-color] hover:-translate-y-0.5 hover:border-brand-action"
              >
                <span
                  className={cn(
                    "font-display text-base font-extrabold text-foreground",
                    !isHindi && "tracking-tight",
                  )}
                >
                  {item}
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-brand-action">
                  {t.initiativesCta} <ArrowIcon />
                </span>
              </DonationButton>
            ))}
          </div>
        </div>
      </section>

      {/* How Your Contribution Helps */}
      <section
        aria-labelledby="cow-helps-h"
        className="border-b border-brand/20 surface-daylight-green text-brand-ink"
      >
        <div className="container-site section-y">
          <SectionHeading id="cow-helps-h" title={t.helpsTitle} />
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {t.helps.map((point) => (
              <li
                key={point}
                className="flex items-start gap-3 rounded-2xl border border-brand/25 card-emerald-frost p-5 shadow-[0_10px_24px_-14px_oklch(0.45_0.12_150/0.2)]"
              >
                <CheckCircle2 aria-hidden className="mt-0.5 size-5 shrink-0 text-brand-action" />
                <span className="text-base font-medium leading-relaxed text-foreground">
                  {point}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Daily Gaushala Routine & Dispatches */}
      <section
        aria-labelledby="cow-routine-h"
        className="border-b border-brand/20 surface-sage-mist"
      >
        <div className="container-site section-y space-y-10">
          <SectionHeading id="cow-routine-h" title={t.gaushalaRoutineTitle} />
          <ProcessStepsGrid items={[...t.gaushalaRoutine]} />
          <EditorialCarouselCards
            items={ui.deepShowcase.fieldDispatches.map((d, idx) => ({
              id: `cow-dispatch-${idx}`,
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

      {/* Gau Seva Testimonials */}
      <section
        aria-labelledby="cow-testimonials-h"
        className="border-b border-brand/20 surface-mint-sweep"
      >
        <div className="container-site section-y">
          <SectionHeading id="cow-testimonials-h" title={t.testimonialsTitle} />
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

      {/* Gau Seva FAQs */}
      <section
        aria-labelledby="cow-faq-h"
        className="border-b border-brand/20 surface-daylight-green"
      >
        <div className="container-site section-y grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading id="cow-faq-h" title={t.faqsTitle} />
          </div>
          <div className="lg:col-span-8">
            <Accordion
              type="single"
              collapsible
              className="rounded-[1.75rem] border border-brand/25 card-emerald-frost px-6 shadow-[0_14px_34px_-16px_oklch(0.45_0.12_150/0.2)] md:px-8"
            >
              {t.faqs.map((item, idx) => (
                <AccordionItem key={item.q} value={`cow-faq-${idx}`} className="last:border-b-0">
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
