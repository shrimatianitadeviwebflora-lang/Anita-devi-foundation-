import { createFileRoute } from "@tanstack/react-router";
import {
  BentoCardsGrid,
  EditorialCarouselCards,
  ProcessStepsGrid,
} from "@/components/site/PageShowcase";
import { SectionHeading } from "@/components/site/SectionHeading";
import { PageBanner } from "@/components/site/PageBanner";
import { ImpactSection, FinalCTA } from "@/components/site/Sections";
import { getPhotos } from "@/content/site";
import { getUi } from "@/content/ui";
import { useDocumentTitle, useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Us — Shrimati Anita Devi Foundation" },
      {
        name: "description",
        content:
          "Learn about Shrimati Anita Devi Foundation — a registered Indian NGO serving warm meals, helping women stand on their own feet, caring for cows (Gau Seva), and planting trees.",
      },
      { property: "og:title", content: "About Shrimati Anita Devi Foundation" },
      {
        property: "og:description",
        content: "Our story, mission, and everyday community service across India.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  const { locale, isHindi } = useI18n();
  const ui = getUi(locale);
  const meta = ui.routeMeta.about;
  const additions = ui.aboutAdditions;
  const deep = ui.deepShowcase;
  const photos = getPhotos(locale);
  const pillars = [additions.mission, additions.vision, additions.history];
  useDocumentTitle(meta.title, meta.desc);

  const governanceBento = deep.governanceBento.map((item, idx) => ({
    id: `about-gov-${idx}`,
    eyebrow: item.eyebrow,
    title: item.title,
    body: item.body,
    ...(idx === 0 ? { photo: photos.foodKitchen } : idx === 3 ? { photo: photos.womenStage } : {}),
    tone:
      idx === 0 || idx === 3
        ? ("ink" as const)
        : idx === 1
          ? ("mint" as const)
          : ("default" as const),
    span: idx === 0 || idx === 3 ? ("wide" as const) : ("narrow" as const),
  }));

  const dispatches = deep.fieldDispatches.map((item, idx) => ({
    id: `about-dispatch-${idx}`,
    eyebrow: item.eyebrow,
    title: item.title,
    body: item.body,
    to: item.to,
    ctaLabel: item.ctaLabel,
    tone: idx % 2 === 0 ? ("default" as const) : ("mint" as const),
  }));

  return (
    <>
      <PageBanner page="about" />
      <section aria-labelledby="intro-h" className="border-t border-brand/15 surface-sage-mist">
        <div className="container-site grid gap-5 py-10 md:py-14 lg:grid-cols-2 lg:gap-16 lg:py-20">
          <SectionHeading
            id="intro-h"
            eyebrow={ui.sections.intro.eyebrow}
            title={ui.sections.intro.title}
          />
          <div className="max-w-prose space-y-4 text-lg leading-relaxed text-brand-ink/85 lg:pt-9">
            <p>{ui.sections.intro.p1}</p>
            <p>{ui.sections.intro.p2}</p>
          </div>
        </div>
      </section>
      <section
        aria-label={additions.mission.title}
        className="border-t border-brand/20 surface-mint-sweep"
      >
        <div className="container-site section-y">
          <div className="grid gap-6 md:grid-cols-3">
            {pillars.map((item) => (
              <article
                key={item.title}
                className="rounded-[1.5rem] border border-brand/25 card-emerald-frost p-6 shadow-[0_12px_28px_-14px_oklch(0.45_0.12_150/0.22)] md:p-7"
              >
                <h2
                  className={cn(
                    "font-display text-xl font-extrabold text-foreground",
                    !isHindi && "tracking-tight",
                  )}
                >
                  {item.title}
                </h2>
                <p className="mt-3 text-base leading-relaxed text-muted-foreground">{item.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <ImpactSection />
      <section aria-labelledby="about-gov-h" className="border-t border-brand/15 surface-sage-mist">
        <div className="container-site section-y space-y-10">
          <SectionHeading id="about-gov-h" title={deep.governanceBentoTitle} />
          <BentoCardsGrid items={governanceBento} />
        </div>
      </section>
      <section
        aria-labelledby="about-vol-h"
        className="border-t border-brand/20 surface-daylight-green"
      >
        <div className="container-site section-y space-y-10">
          <SectionHeading id="about-vol-h" title={deep.volunteerJourneysTitle} />
          <ProcessStepsGrid items={[...deep.volunteerJourneys]} />
        </div>
      </section>
      <section
        aria-labelledby="about-dispatch-h"
        className="border-t border-brand/15 surface-mint-sweep"
      >
        <div className="container-site section-y space-y-10">
          <SectionHeading id="about-dispatch-h" title={deep.fieldDispatchesTitle} />
          <EditorialCarouselCards items={dispatches} ariaLabel={deep.fieldDispatchesTitle} />
        </div>
      </section>
      <FinalCTA />
    </>
  );
}
