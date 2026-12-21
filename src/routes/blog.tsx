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
import { FinalCTA } from "@/components/site/Sections";
import { Button } from "@/components/ui/button";
import { getPhotos } from "@/content/site";
import { getUi } from "@/content/ui";
import { useDocumentTitle, useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/blog")({
  head: () => ({
    meta: [
      { title: "Field Stories & Updates — Shrimati Anita Devi Foundation" },
      {
        name: "description",
        content:
          "Real stories and updates from our food drives, women's workshops, Gau Seva, and tree planting work.",
      },
      {
        property: "og:title",
        content: "Field Stories & Updates — Shrimati Anita Devi Foundation",
      },
      {
        property: "og:description",
        content: "Stories from our food, women's empowerment, cow care, and nature drives.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BlogJournalPage,
});

const storyRoutes = [
  "/food-donation",
  "/women-empowerment",
  "/cow-donation",
  "/nature-care",
] as const;

export function BlogJournalPage() {
  const { locale, isHindi } = useI18n();
  const ui = getUi(locale);
  const t = ui.blog;
  const meta = ui.routeMeta.blog;
  const photos = getPhotos(locale);
  useDocumentTitle(meta.title, meta.desc);

  const storyPhotos = [photos.foodKitchen, photos.womenStage, photos.cowCare, photos.natureCare];
  const carouselSlides = t.stories.map((story, idx) => ({
    photo: storyPhotos[idx] ?? photos.foodKitchen,
    eyebrow: `${story.category} · ${story.readTime}`,
    caption: story.title,
  }));

  const bentoStories = t.stories.map((story, idx) => ({
    id: `blog-bento-${story.id}`,
    eyebrow: `${story.category} · ${story.readTime}`,
    title: story.title,
    body: story.summary,
    photo: storyPhotos[idx] ?? photos.foodKitchen,
    tone: "ink" as const,
    span: idx === 0 || idx === 3 ? ("wide" as const) : ("narrow" as const),
    to: storyRoutes[idx] ?? "/what-we-do",
    ctaLabel: story.cta,
  }));

  return (
    <>
      <section
        aria-labelledby="blog-hero-h"
        className="border-b border-brand/20 surface-daylight-green"
      >
        <div className="container-site section-y">
          <p className="eyebrow mb-4 flex items-center gap-3 text-brand-action">
            <span aria-hidden className="inline-block size-2 rounded-full bg-brand" />
            {t.eyebrow}
          </p>
          <h1 id="blog-hero-h" className="text-display max-w-4xl text-balance">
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
              <Link to="/gallery">
                {t.ctaSecondary} <ArrowIcon />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <BoldMarquee items={[...t.marqueeItems]} ariaLabel={t.eyebrow} />

      <section
        aria-labelledby="blog-highlights-h"
        className="border-b border-brand/20 surface-sage-mist"
      >
        <div className="container-site section-y space-y-12">
          <h2 id="blog-highlights-h" className="sr-only">
            {t.eyebrow}
          </h2>
          <AnimatedMediaCarousel slides={carouselSlides} ariaLabel={t.eyebrow} />
          <BentoCardsGrid items={bentoStories} />
        </div>
      </section>

      <section
        aria-labelledby="blog-articles-h"
        className="border-b border-brand/20 surface-mint-sweep"
      >
        <div className="container-site section-y space-y-8">
          <SectionHeading id="blog-articles-h" eyebrow={t.eyebrow} title={t.title} />
          <div className="grid gap-8 md:grid-cols-2">
            {t.stories.map((story, idx) => (
              <article
                key={story.id}
                className="flex flex-col justify-between rounded-[1.75rem] border border-brand/25 card-emerald-frost p-6 shadow-[0_14px_34px_-16px_oklch(0.45_0.12_150/0.22)] md:p-8"
              >
                <div>
                  <p className="eyebrow text-brand-action">
                    {story.category} · {story.readTime}
                  </p>
                  <h3
                    className={cn(
                      "mt-3 font-display text-2xl font-extrabold text-foreground",
                      !isHindi && "tracking-tight",
                    )}
                  >
                    {story.title}
                  </h3>
                  <p className="mt-3 text-base font-medium leading-relaxed text-foreground/90">
                    {story.summary}
                  </p>
                  <div className="mt-4 space-y-3 text-sm leading-relaxed text-muted-foreground">
                    {story.body.map((para) => (
                      <p key={para}>{para}</p>
                    ))}
                  </div>
                </div>
                <div className="mt-6 pt-2">
                  <Link
                    to={storyRoutes[idx] ?? "/what-we-do"}
                    className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-brand-action hover:underline"
                  >
                    {story.cta} <ArrowIcon />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        aria-labelledby="blog-notes-h"
        className="border-b border-brand/20 surface-daylight-green"
      >
        <div className="container-site section-y space-y-10">
          <SectionHeading id="blog-notes-h" title={t.fieldNotesTitle} />
          <AnimatedStoryCardsGrid
            items={t.fieldNotes.map((n, idx) => ({
              id: `blog-note-${idx}`,
              eyebrow: n.eyebrow,
              title: n.title,
              body: n.body,
              tone: idx === 3 ? ("ink" as const) : ("default" as const),
            }))}
          />
          <EditorialCarouselCards
            items={ui.deepShowcase.fieldDispatches.map((d, idx) => ({
              id: `blog-dispatch-${idx}`,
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

      <FinalCTA />
    </>
  );
}
