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
import { Button } from "@/components/ui/button";
import { getOrg, getPhotos } from "@/content/site";
import { getUi } from "@/content/ui";
import { useDocumentTitle, useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/donation")({
  head: () => ({
    meta: [
      { title: "Support a Cause — Shrimati Anita Devi Foundation" },
      {
        name: "description",
        content:
          "Pick a cause close to your heart — Food Seva, Women Empowerment, Gau Seva, or Nature Care — and donate easily via UPI or bank transfer.",
      },
      { property: "og:title", content: "Support a Cause — Shrimati Anita Devi Foundation" },
      {
        property: "og:description",
        content: "Choose a cause and donate easily via UPI or bank transfer.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DonationDirectoryPage,
});

const campaignRouteByCause = {
  food: "/food-donation",
  women: "/women-empowerment",
  cow: "/cow-donation",
  nature: "/nature-care",
} as const;

function DonationDirectoryPage() {
  const { locale, isHindi } = useI18n();
  const ui = getUi(locale);
  const t = ui.donationDir;
  const meta = ui.routeMeta.donationDir;
  const org = getOrg(locale);
  const photos = getPhotos(locale);
  useDocumentTitle(meta.title, meta.desc);

  const bentoItems = t.causes.map((cause, idx) => ({
    id: `dir-${cause.id}`,
    eyebrow: `${cause.number} · ${cause.badge}`,
    title: cause.title,
    body: cause.body,
    photo:
      cause.id === "food"
        ? photos.foodQueue
        : cause.id === "women"
          ? photos.womenSupport
          : cause.id === "cow"
            ? photos.cowCare
            : photos.natureCare,
    tone: "ink" as const,
    span: idx === 0 || idx === 3 ? ("wide" as const) : ("narrow" as const),
    to: `/donate?cause=${cause.id}#donation-form`,
    ctaLabel: cause.cta,
  }));

  return (
    <>
      <section
        aria-labelledby="dir-hero-h"
        className="border-b border-brand/20 surface-daylight-green"
      >
        <div className="container-site section-y">
          <p className="eyebrow mb-4 flex items-center gap-3 text-brand-action">
            <span aria-hidden className="inline-block size-2 rounded-full bg-brand" />
            {t.eyebrow}
          </p>
          <h1 id="dir-hero-h" className="text-display max-w-4xl text-balance">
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
              <Link to="/transparency">
                {t.ctaSecondary} <ArrowIcon />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <BoldMarquee items={[...t.marqueeItems]} ariaLabel={t.eyebrow} />

      <section
        aria-labelledby="dir-causes-h"
        className="border-b border-brand/20 surface-sage-mist"
      >
        <div className="container-site section-y space-y-10">
          <SectionHeading id="dir-causes-h" eyebrow={t.eyebrow} title={t.causesTitle} />
          <BentoCardsGrid items={bentoItems} />

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {t.causes.map((cause) => {
              const campaignPath =
                campaignRouteByCause[cause.id as keyof typeof campaignRouteByCause] ??
                "/what-we-do";
              return (
                <div
                  key={cause.id}
                  className="flex flex-col justify-between rounded-2xl border border-brand/25 card-emerald-frost p-5 shadow-[0_12px_26px_-14px_oklch(0.45_0.12_150/0.2)]"
                >
                  <div>
                    <span className="font-display text-xs font-extrabold tabular-nums text-brand-action">
                      {cause.number}
                    </span>
                    <h3
                      className={cn(
                        "mt-1 font-display text-lg font-extrabold text-foreground",
                        !isHindi && "tracking-tight",
                      )}
                    >
                      {cause.title}
                    </h3>
                  </div>
                  <Link
                    to={campaignPath}
                    className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-brand-action hover:underline"
                  >
                    {cause.campaignLabel} <ArrowIcon />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section
        aria-labelledby="dir-trust-h"
        className="border-b border-brand-action/25 surface-emerald-stage text-brand-ink"
      >
        <div className="container-site section-y flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-sm font-bold text-brand-action">
              <ShieldCheck aria-hidden className="size-5" />
              <span>
                {ui.footer.regLabel}: {org.registrationNo} · {ui.footer.panLabel}: {org.pan}
              </span>
            </div>
            <h2 id="dir-trust-h" className="text-h2 mt-3 text-balance">
              {t.trustTitle}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-brand-ink/85">{t.trustBody}</p>
          </div>
          <Button asChild size="lg" variant="ink" className="shrink-0">
            <Link to="/80g-certificate">
              {ui.nav.certificate80g} <ArrowIcon />
            </Link>
          </Button>
        </div>
      </section>

      <section aria-labelledby="dir-ways-h" className="border-b border-brand/20 surface-mint-sweep">
        <div className="container-site section-y space-y-10">
          <SectionHeading id="dir-ways-h" title={t.waysToGiveTitle} />
          <AnimatedStoryCardsGrid
            items={t.waysToGive.map((w, idx) => ({
              id: `dir-way-${idx}`,
              eyebrow: w.eyebrow,
              title: w.title,
              body: w.body,
              tone:
                idx === 0
                  ? ("mint" as const)
                  : idx === 3
                    ? ("ink" as const)
                    : ("secondary" as const),
            }))}
          />
          <EditorialCarouselCards
            items={ui.deepShowcase.fieldDispatches.map((d, idx) => ({
              id: `dir-dispatch-${idx}`,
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

      <FinalCTA />
    </>
  );
}
