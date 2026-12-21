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
import { FinalCTA, Img } from "@/components/site/Sections";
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

export const Route = createFileRoute("/women-empowerment")({
  head: () => ({
    meta: [
      { title: "Women Empowerment — Shrimati Anita Devi Foundation" },
      {
        name: "description",
        content:
          "Help women and girls learn useful skills, earn with confidence, and build a steady life for their families.",
      },
      { property: "og:title", content: "Women Empowerment — Shrimati Anita Devi Foundation" },
      {
        property: "og:description",
        content: "Useful skills, learning, and steady support for women and girls.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: WomenEmpowermentPage,
});

function WomenEmpowermentPage() {
  const { locale, isHindi } = useI18n();
  const ui = getUi(locale);
  const t = ui.womenEmpowerment;
  const meta = ui.routeMeta.womenEmpowerment;
  const photos = getPhotos(locale);
  const womenGallery = getGallery(locale).filter((item) => item.category === "Women empowerment");
  useDocumentTitle(meta.title, meta.desc);

  const carouselPhotos = [
    womenGallery[0]?.photo ?? photos.womenStage,
    womenGallery[1]?.photo ?? photos.womenVolunteer,
    womenGallery[2]?.photo ?? photos.womenSupport,
    womenGallery[3]?.photo ?? photos.womenRation,
  ];
  const carouselSlides = t.carouselCaptions.map((caption, idx) => ({
    photo: carouselPhotos[idx] ?? photos.womenStage,
    eyebrow: t.eyebrow,
    caption,
  }));

  const bentoItems = t.stories.map((story, idx) => ({
    id: `women-story-${idx}`,
    eyebrow: story.eyebrow,
    title: story.title,
    body: story.body,
    ...(idx === 0 ? { photo: photos.womenSupport } : idx === 3 ? { photo: photos.womenAid } : {}),
    tone:
      idx === 0 || idx === 3
        ? ("ink" as const)
        : idx === 1
          ? ("mint" as const)
          : ("brand" as const),
    span: idx === 0 || idx === 3 ? ("wide" as const) : ("narrow" as const),
  }));

  return (
    <>
      <section
        aria-labelledby="women-hero-h"
        className="border-b border-brand/20 surface-daylight-green"
      >
        <div className="container-site section-y grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <p className="eyebrow mb-4 flex items-center gap-3 text-brand-action">
              <span aria-hidden className="inline-block size-2 rounded-full bg-brand" />
              {t.eyebrow}
            </p>
            <h1 id="women-hero-h" className="text-display text-balance">
              {t.title}
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground text-pretty">
              {t.intro}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <DonationButton search={{ cause: "women" }}>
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
              <Img photo={photos.womenStage} sizes="(min-width:1024px) 46vw, 100vw" />
            </div>
          </div>
        </div>
      </section>

      <BoldMarquee items={[...t.marqueeItems]} ariaLabel={t.eyebrow} />

      <section
        aria-labelledby="women-pillars-h"
        className="border-b border-brand/20 surface-sage-mist"
      >
        <div className="container-site section-y">
          <SectionHeading id="women-pillars-h" eyebrow={t.eyebrow} title={t.pillarsTitle} />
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
        aria-labelledby="women-stories-h"
        className="border-b border-brand/20 surface-mint-sweep"
      >
        <div className="container-site section-y space-y-12">
          <SectionHeading id="women-stories-h" title={t.storiesTitle} />
          <BentoCardsGrid items={bentoItems} />
          <AnimatedMediaCarousel slides={carouselSlides} ariaLabel={t.carouselTitle} />
        </div>
      </section>

      <section
        aria-labelledby="women-skills-h"
        className="border-b border-brand/20 surface-daylight-green"
      >
        <div className="container-site section-y space-y-10">
          <SectionHeading id="women-skills-h" title={t.skillModulesTitle} />
          <AnimatedStoryCardsGrid
            items={t.skillModules.map((m, idx) => ({
              id: `women-skill-${idx}`,
              eyebrow: m.eyebrow,
              title: m.title,
              body: m.body,
              tone: idx === 3 ? ("ink" as const) : ("default" as const),
            }))}
          />
          <EditorialCarouselCards
            items={ui.deepShowcase.fieldDispatches.map((d, idx) => ({
              id: `women-dispatch-${idx}`,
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

      <section aria-labelledby="women-faq-h" className="border-b border-brand/20 surface-sage-mist">
        <div className="container-site section-y grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading id="women-faq-h" title={t.faqsTitle} />
          </div>
          <div className="lg:col-span-8">
            <Accordion
              type="single"
              collapsible
              className="rounded-[1.75rem] border border-brand/25 card-emerald-frost px-6 shadow-[0_14px_34px_-16px_oklch(0.45_0.12_150/0.2)] md:px-8"
            >
              {t.faqs.map((item, idx) => (
                <AccordionItem key={item.q} value={`women-faq-${idx}`} className="last:border-b-0">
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
