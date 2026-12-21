import { PageBanner } from "@/components/site/PageBanner";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowIcon } from "@/components/site/ArrowLink";
import {
  AnimatedStoryCardsGrid,
  BoldMarquee,
  EditorialCarouselCards,
} from "@/components/site/PageShowcase";
import { SectionHeading } from "@/components/site/SectionHeading";
import {
  BentoGrid,
  FoodSection,
  WomenSection,
  CowSection,
  NatureSection,
  FinalCTA,
} from "@/components/site/Sections";
import { Button } from "@/components/ui/button";
import { getUi } from "@/content/ui";
import { useDocumentTitle, useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/what-we-do")({
  head: () => ({
    meta: [
      { title: "Our Work — Shrimati Anita Devi Foundation" },
      {
        name: "description",
        content:
          "See how we serve: fresh meals for hungry families, skills for women, Gau Seva for rescued cows, and tree planting.",
      },
      { property: "og:title", content: "Our Work — Shrimati Anita Devi Foundation" },
      { property: "og:description", content: "Four simple causes, one heartfelt promise of care." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: WhatWeDoPage,
});

function WhatWeDoPage() {
  const { locale, isHindi } = useI18n();
  const ui = getUi(locale);
  const meta = ui.routeMeta.whatWeDo;
  const additions = ui.whatWeDoAdditions;
  const deep = ui.deepShowcase;
  useDocumentTitle(meta.title, meta.desc);

  const celebrationCards = deep.celebrationDrives.map((item, idx) => ({
    id: `wwd-celebrate-${idx}`,
    eyebrow: item.eyebrow,
    title: item.title,
    body: item.body,
    tone: idx === 0 ? ("mint" as const) : idx === 3 ? ("ink" as const) : ("default" as const),
    to: "/donate#donation-form",
    ctaLabel: ui.nav.donateNow,
  }));

  const dispatches = deep.fieldDispatches.map((item, idx) => ({
    id: `wwd-dispatch-${idx}`,
    eyebrow: item.eyebrow,
    title: item.title,
    body: item.body,
    to: item.to,
    ctaLabel: item.ctaLabel,
    tone: idx % 2 === 0 ? ("default" as const) : ("mint" as const),
  }));

  return (
    <>
      <PageBanner page="programs" />
      <BentoGrid standalone />
      <BoldMarquee
        items={[
          additions.foodCampaignCta,
          additions.womenCampaignCta,
          additions.cowCampaignCta,
          additions.natureCampaignCta,
        ]}
        ariaLabel={meta.title}
      />
      <div id="food">
        <FoodSection />
        <section
          aria-labelledby="focus-areas-h"
          className="border-b border-brand/15 surface-sage-mist"
        >
          <div className="container-site py-12 md:py-16">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2
                id="focus-areas-h"
                className={cn(
                  "font-display text-2xl font-extrabold text-foreground sm:text-3xl",
                  !isHindi && "tracking-tight",
                )}
              >
                {additions.focusAreasTitle}
              </h2>
              <Button asChild variant="outline">
                <Link to="/food-donation">
                  {additions.foodCampaignCta} <ArrowIcon />
                </Link>
              </Button>
            </div>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {additions.focusAreas.map((area) => (
                <article
                  key={area.title}
                  className="rounded-[1.5rem] border border-brand/25 card-emerald-frost p-6 shadow-[0_12px_28px_-14px_oklch(0.45_0.12_150/0.2)]"
                >
                  <h3
                    className={cn(
                      "font-display text-lg font-extrabold text-foreground",
                      !isHindi && "tracking-tight",
                    )}
                  >
                    {area.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{area.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </div>
      <div id="women">
        <WomenSection />
        <div className="border-b border-brand/20 surface-mint-sweep">
          <div className="container-site flex flex-wrap items-center justify-between gap-4 py-8 md:py-10">
            <p className="max-w-3xl text-base font-medium leading-relaxed text-brand-ink">
              {additions.womenCommitment}
            </p>
            <Button asChild variant="ink">
              <Link to="/women-empowerment">
                {additions.womenCampaignCta} <ArrowIcon />
              </Link>
            </Button>
          </div>
        </div>
      </div>
      <div id="cow">
        <CowSection />
        <div className="border-b border-brand/15 surface-sage-mist">
          <div className="container-site flex justify-start py-8">
            <Button asChild variant="outline">
              <Link to="/cow-donation">
                {additions.cowCampaignCta} <ArrowIcon />
              </Link>
            </Button>
          </div>
        </div>
      </div>
      <div id="nature">
        <NatureSection />
        <div className="border-b border-brand/15 surface-sage-mist">
          <div className="container-site flex justify-start py-8">
            <Button asChild variant="outline">
              <Link to="/nature-care">
                {additions.natureCampaignCta} <ArrowIcon />
              </Link>
            </Button>
          </div>
        </div>
      </div>
      <section
        aria-labelledby="wwd-celebrate-h"
        className="border-b border-brand/20 surface-daylight-green"
      >
        <div className="container-site section-y space-y-10">
          <SectionHeading id="wwd-celebrate-h" title={deep.celebrationDrivesTitle} />
          <AnimatedStoryCardsGrid items={celebrationCards} />
        </div>
      </section>
      <section
        aria-labelledby="wwd-dispatch-h"
        className="border-b border-brand/15 surface-mint-sweep"
      >
        <div className="container-site section-y space-y-10">
          <SectionHeading id="wwd-dispatch-h" title={deep.fieldDispatchesTitle} />
          <EditorialCarouselCards items={dispatches} ariaLabel={deep.fieldDispatchesTitle} />
        </div>
      </section>
      <FinalCTA />
    </>
  );
}
