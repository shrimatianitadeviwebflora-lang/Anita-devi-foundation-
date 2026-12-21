import { PageBanner } from "@/components/site/PageBanner";
import { GiftQrFrame } from "@/components/site/GiftQrFrame";
import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  HeartHandshake,
  Play,
  Soup,
  Sprout,
  Users,
} from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  AnimatedStoryCardsGrid,
  BoldMarquee,
  EditorialCarouselCards,
} from "@/components/site/PageShowcase";
import { SectionHeading } from "@/components/site/SectionHeading";
import { FinalCTA, IllustrativeTag } from "@/components/site/Sections";
import { GALLERY_CATEGORY_LABELS, getGallery, type GalleryCategory } from "@/content/gallery";
import { getOrg, getPhotos } from "@/content/site";
import { getUi } from "@/content/ui";
import { useDocumentTitle, useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const CATEGORIES: ("All" | GalleryCategory)[] = [
  "All",
  "Food distribution",
  "Women empowerment",
  "Gau Seva",
  "Environment",
];

export const Route = createFileRoute("/gallery")({
  head: () => ({
    meta: [
      { title: "Gallery — Shrimati Anita Devi Foundation" },
      {
        name: "description",
        content:
          "See photos from our meal drives, women's workshops, Gau Seva, and tree planting work.",
      },
      { property: "og:title", content: "Gallery — Shrimati Anita Devi Foundation" },
      { property: "og:description", content: "Our community work in pictures." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GalleryPage,
});

const CATEGORY_ICON: Record<GalleryCategory, typeof Soup> = {
  "Food distribution": Soup,
  "Women empowerment": Users,
  "Gau Seva": HeartHandshake,
  Environment: Sprout,
};

function GalleryPage() {
  const { locale, isHindi } = useI18n();
  const ui = getUi(locale);
  const t = ui.gallery;
  const deep = ui.deepShowcase;
  const org = getOrg(locale);
  const photos = getPhotos(locale);
  const gallery = getGallery(locale);
  const catLabels = GALLERY_CATEGORY_LABELS[locale];
  useDocumentTitle(t.pageTitle, t.pageDesc);

  const [category, setCategory] = useState<"All" | GalleryCategory>("All");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [playVideo, setPlayVideo] = useState(false);

  const items = category === "All" ? gallery : gallery.filter((item) => item.category === category);
  const activeItem = activeIndex !== null ? items[activeIndex] : undefined;

  const step = (delta: number) => {
    if (activeIndex === null || items.length === 0) return;
    setActiveIndex((activeIndex + delta + items.length) % items.length);
  };

  return (
    <>
      <PageBanner page="gallery" />
      <section className="surface-sage-mist pt-7 pb-14 md:pt-10">
        <div className="container-site">
          <div className="flex flex-wrap gap-2" role="group" aria-label={t.filterAria}>
            {CATEGORIES.map((cat) => {
              const count =
                cat === "All"
                  ? gallery.length
                  : gallery.filter((item) => item.category === cat).length;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-label={catLabels[cat]}
                  onClick={() => {
                    setCategory(cat);
                    setActiveIndex(null);
                  }}
                  aria-pressed={category === cat}
                  className={cn(
                    "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-all",
                    category === cat
                      ? "border-brand-ink bg-linear-to-br from-brand-ink to-[oklch(0.32_0.08_150)] text-background shadow-[0_10px_22px_-10px_oklch(0.24_0.06_150/0.45)]"
                      : "border-brand/25 card-emerald-frost text-brand-ink hover:border-brand-action/45 hover:bg-mint",
                  )}
                >
                  <span>{catLabels[cat]}</span>
                  <span
                    aria-hidden
                    className={cn(
                      "rounded-full px-2 py-0.5 text-xs font-bold tabular-nums",
                      category === cat
                        ? "bg-background/15 text-background"
                        : "bg-brand-action/10 text-brand-action",
                    )}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <ul className="mt-7 columns-1 gap-5 sm:columns-2 lg:columns-3">
            {items.map((item, idx) => {
              const CategoryIcon = CATEGORY_ICON[item.category];
              return (
                <li key={item.id} className="mb-6 break-inside-avoid">
                  <button
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className="group block w-full cursor-pointer text-left transition-transform duration-300 hover:-translate-y-1 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand-action"
                    aria-label={t.openPhotoAria(item.caption)}
                  >
                    <GiftQrFrame variant="gallery" innerClassName="card-emerald-frost">
                      <div className="relative overflow-hidden border-b border-brand/20 bg-secondary">
                        <img
                          src={item.photo.src}
                          {...(item.photo.srcSet ? { srcSet: item.photo.srcSet } : {})}
                          sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"
                          alt={item.photo.alt}
                          width={item.photo.width}
                          height={item.photo.height}
                          loading="lazy"
                          decoding="async"
                          className="block w-full transition-transform duration-500 ease-(--ease-expo) group-hover:scale-[1.03]"
                        />
                        {item.photo.illustrative && <IllustrativeTag />}
                      </div>
                      <div className="space-y-2.5 px-4 pt-3.5 pb-4">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-full border border-brand-action/25 bg-brand-action/10 px-2.5 py-1 text-[0.6875rem] font-bold text-brand-action",
                              !isHindi && "tracking-[0.04em] uppercase",
                            )}
                          >
                            <CategoryIcon aria-hidden className="size-3.5 shrink-0" />
                            <span className="truncate">{catLabels[item.category]}</span>
                          </span>
                          <span
                            aria-hidden
                            className="inline-flex shrink-0 items-center gap-1 font-display text-[0.7rem] font-bold tabular-nums text-brand-ink/55 transition-colors group-hover:text-brand-action"
                          >
                            #{String(idx + 1).padStart(2, "0")}
                            <ArrowUpRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </span>
                        </div>
                        <p
                          className={cn(
                            "font-display text-[0.95rem] font-bold text-brand-ink text-pretty",
                            isHindi ? "leading-[1.55]" : "leading-[1.42] tracking-[-0.015em]",
                          )}
                        >
                          {item.caption}
                        </p>
                      </div>
                    </GiftQrFrame>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="border-t border-brand/20 surface-daylight-green">
        <div className="container-site section-y">
          <SectionHeading eyebrow={t.docEyebrow} title={t.docTitle} intro={t.docIntro} />
          <div className="mt-10 overflow-hidden rounded-[1.75rem] border bg-brand-ink">
            {playVideo ? (
              <div className="aspect-video w-full">
                <iframe
                  className="size-full"
                  src={`https://www.youtube-nocookie.com/embed/${org.youtubeId}?autoplay=1`}
                  title={t.docIframeTitle}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : (
              <div className="relative aspect-video w-full overflow-hidden">
                <img
                  src={photos.foodKitchen.src}
                  alt={t.docImgAlt}
                  width={photos.foodKitchen.width}
                  height={photos.foodKitchen.height}
                  loading="lazy"
                  className="size-full object-cover opacity-80"
                />
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-brand-ink/45 p-6 text-center text-background">
                  <Button
                    type="button"
                    size="lg"
                    onClick={() => setPlayVideo(true)}
                    aria-label={t.docBtnAria}
                  >
                    <Play aria-hidden /> {t.docBtn}
                  </Button>
                  <p className="text-sm text-background/85">{t.docNote}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <Dialog
        open={activeItem !== undefined}
        onOpenChange={(open) => !open && setActiveIndex(null)}
      >
        <DialogContent
          className="max-w-4xl border-0 bg-brand-ink p-4 text-background sm:rounded-3xl sm:p-6"
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") step(-1);
            if (e.key === "ArrowRight") step(1);
          }}
        >
          {activeItem && (
            <>
              <DialogTitle className="font-display text-lg font-bold text-background">
                {activeItem.caption}
              </DialogTitle>
              <DialogDescription className="text-sm text-background/75">
                {catLabels[activeItem.category]} —{" "}
                {t.photoCount((activeIndex ?? 0) + 1, items.length)}
              </DialogDescription>
              <div className="relative mt-2 overflow-hidden rounded-2xl bg-black/40">
                <img
                  src={activeItem.photo.src}
                  alt={activeItem.photo.alt}
                  className="mx-auto max-h-[70vh] w-auto object-contain"
                />
              </div>
              <div className="mt-4 flex items-center justify-between gap-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => step(-1)}
                  className="border-background/30 bg-transparent text-background hover:bg-background hover:text-brand-ink"
                >
                  <ChevronLeft aria-hidden /> {t.prev}
                </Button>
                <span className="font-display text-sm font-bold tabular-nums text-background/80">
                  {String((activeIndex ?? 0) + 1).padStart(2, "0")} /{" "}
                  {String(items.length).padStart(2, "0")}
                </span>
                <Button type="button" onClick={() => step(1)}>
                  {t.next} <ChevronRight aria-hidden />
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <BoldMarquee
        items={deep.fieldDispatches.map((d) => d.title)}
        ariaLabel={deep.fieldDispatchesTitle}
      />

      <section
        aria-labelledby="gallery-dispatch-h"
        className="border-t border-brand/20 surface-mint-sweep"
      >
        <div className="container-site section-y space-y-10">
          <SectionHeading id="gallery-dispatch-h" title={deep.fieldDispatchesTitle} />
          <EditorialCarouselCards
            items={deep.fieldDispatches.map((d, idx) => ({
              id: `gal-dispatch-${idx}`,
              eyebrow: d.eyebrow,
              title: d.title,
              body: d.body,
              to: d.to,
              ctaLabel: d.ctaLabel,
              tone: idx % 2 === 0 ? ("default" as const) : ("mint" as const),
            }))}
            ariaLabel={deep.fieldDispatchesTitle}
          />
        </div>
      </section>

      <section
        aria-labelledby="gallery-vol-h"
        className="border-t border-brand/20 surface-sage-mist"
      >
        <div className="container-site section-y space-y-10">
          <SectionHeading id="gallery-vol-h" title={deep.volunteerJourneysTitle} />
          <AnimatedStoryCardsGrid
            items={deep.volunteerJourneys.map((v, idx) => ({
              id: `gal-vol-${idx}`,
              number: v.step,
              title: v.title,
              body: v.body,
              tone:
                idx === 0
                  ? ("mint" as const)
                  : idx === 3
                    ? ("ink" as const)
                    : ("secondary" as const),
            }))}
          />
        </div>
      </section>

      <FinalCTA />
    </>
  );
}
