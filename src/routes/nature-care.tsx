import { DonationButton } from "@/components/donation/DonationProvider";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowIcon } from "@/components/site/ArrowLink";
import {
  AnimatedMediaCarousel,
  AnimatedStoryCardsGrid,
  BentoCardsGrid,
  BoldMarquee,
  EditorialCarouselCards,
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

export const Route = createFileRoute("/nature-care")({
  head: () => ({
    meta: [
      { title: "Nature & Environment Care — Shrimati Anita Devi Foundation" },
      {
        name: "description",
        content:
          "Join our tree planting drives, neighbourhood clean-ups, and green care efforts for a cleaner, healthier India.",
      },
      {
        property: "og:title",
        content: "Nature & Environment Care — Shrimati Anita Devi Foundation",
      },
      {
        property: "og:description",
        content: "Tree planting, clean neighbourhoods, and care for nature.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: NatureCarePage,
});

function NatureCarePage() {
  const { locale, isHindi } = useI18n();
  const ui = getUi(locale);
  const t = ui.natureCare;
  const meta = ui.routeMeta.natureCare;
  const photos = getPhotos(locale);
  const natureGallery = getGallery(locale).filter((item) => item.category === "Environment");
  useDocumentTitle(meta.title, meta.desc);

  const carouselSlides = t.carouselCaptions.map((caption, idx) => ({
    photo: natureGallery[idx]?.photo ?? photos.natureCare,
    eyebrow: t.eyebrow,
    caption,
  }));

  const bentoItems = t.stories.map((story, idx) => ({
    id: `nature-story-${idx}`,
    eyebrow: story.eyebrow,
    title: story.title,
    body: story.body,
    ...(idx === 0 ? { photo: natureGallery[0]?.photo ?? photos.natureCare } : {}),
    tone: idx === 0 ? ("ink" as const) : idx === 1 ? ("mint" as const) : ("brand" as const),
    span: idx === 0 || idx === 3 ? ("wide" as const) : ("narrow" as const),
  }));

  return (
    <>
      <section
        aria-labelledby="nature-hero-h"
        className="border-b border-brand/20 surface-daylight-green"
      >
        <div className="container-site section-y grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <p className="eyebrow mb-4 flex items-center gap-3 text-brand-action">
              <span aria-hidden className="inline-block size-2 rounded-full bg-brand" />
              {t.eyebrow}
            </p>
            <h1 id="nature-hero-h" className="text-display text-balance">
              {t.title}
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground text-pretty">
              {t.intro}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <DonationButton search={{ cause: "nature" }}>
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
            <div className="relative aspect-4/3 overflow-hidden rounded-[2rem] border border-border bg-secondary">
              <Img photo={photos.natureCare} sizes="(min-width:1024px) 46vw, 100vw" />
              {photos.natureCare.illustrative && <IllustrativeTag />}
            </div>
          </div>
        </div>
      </section>

      <BoldMarquee variant="ink" items={[...t.marqueeItems]} ariaLabel={t.eyebrow} />

      <section
        aria-labelledby="nature-pillars-h"
        className="border-b border-brand/20 surface-sage-mist"
      >
        <div className="container-site section-y">
          <SectionHeading id="nature-pillars-h" eyebrow={t.eyebrow} title={t.pillarsTitle} />
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {t.pillars.map((pillar) => (
              <article
                key={pillar.title}
                className="rounded-[1.5rem] border border-brand/25 card-emerald-frost p-6 shadow-[0_12px_28px_-14px_oklch(0.45_0.12_150/0.2)]"
              >
                <h3
                  className={cn(
                    "font-display text-xl font-extrabold text-foreground",
                    !isHindi && "tracking-tight",
                  )}
                >
                  {pillar.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{pillar.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        aria-labelledby="nature-stories-h"
        className="border-b border-brand/20 surface-mint-sweep"
      >
        <div className="container-site section-y space-y-12">
          <SectionHeading id="nature-stories-h" title={t.storiesTitle} />
          <BentoCardsGrid items={bentoItems} />
          <AnimatedMediaCarousel slides={carouselSlides} ariaLabel={t.carouselTitle} />
        </div>
      </section>

      <section
        aria-labelledby="nature-eco-h"
        className="border-b border-brand/20 surface-daylight-green"
      >
        <div className="container-site section-y space-y-10">
          <SectionHeading id="nature-eco-h" title={t.ecoBlueprintTitle} />
          <AnimatedStoryCardsGrid
            items={t.ecoBlueprint.map((m, idx) => ({
              id: `nature-eco-${idx}`,
              eyebrow: m.eyebrow,
              title: m.title,
              body: m.body,
              tone: idx === 3 ? ("ink" as const) : ("default" as const),
            }))}
          />
          <EditorialCarouselCards
            items={ui.deepShowcase.fieldDispatches.map((d, idx) => ({
              id: `nature-dispatch-${idx}`,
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
        aria-labelledby="nature-faq-h"
        className="border-b border-brand/20 surface-sage-mist"
      >
        <div className="container-site section-y grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading id="nature-faq-h" title={t.faqsTitle} />
          </div>
          <div className="lg:col-span-8">
            <Accordion
              type="single"
              collapsible
              className="rounded-[1.75rem] border border-brand/25 card-emerald-frost px-6 shadow-[0_14px_34px_-16px_oklch(0.45_0.12_150/0.2)] md:px-8"
            >
              {t.faqs.map((item, idx) => (
                <AccordionItem key={item.q} value={`nature-faq-${idx}`} className="last:border-b-0">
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
