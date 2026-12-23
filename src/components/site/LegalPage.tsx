import { Link } from "@tanstack/react-router";
import { getLegalPage, type LegalSlug } from "@/content/legal";
import { getOrg } from "@/content/site";
import { getUi } from "@/content/ui";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { BentoCardsGrid, BoldMarquee, type BentoCardItem } from "./PageShowcase";
import { SectionHeading } from "./SectionHeading";
import { MetaPixelConsent } from "./MetaPixelConsent";

const LEGAL_TONES: BentoCardItem["tone"][] = ["default", "mint", "ink"];
const LEGAL_SPANS: BentoCardItem["span"][] = ["wide", "narrow", "full"];

export function LegalPage({ slug }: { slug: LegalSlug }) {
  const { locale, isHindi } = useI18n();
  const t = getUi(locale);
  const org = getOrg(locale);
  const page = getLegalPage(slug, locale);
  if (!page) return null;

  const showcaseCards: BentoCardItem[] = t.legalShowcase.cards.map((card, i) => ({
    id: `legal-showcase-${i}`,
    eyebrow: card.eyebrow,
    title: card.title,
    body: card.body,
    to: card.to,
    ctaLabel: card.ctaLabel,
    tone: LEGAL_TONES[i] ?? "default",
    span: LEGAL_SPANS[i] ?? "wide",
  }));

  return (
    <>
      <section className="border-b border-brand/15 surface-sage-mist">
        <div className="container-site section-y max-w-4xl">
          <SectionHeading eyebrow={t.legalPage.eyebrow} title={page.title} />
          <p className="mt-4 text-sm text-muted-foreground">
            {t.legalPage.publishedBy(org.name, org.siteUrl)}
          </p>

          <div className="mt-10 space-y-5 text-base leading-relaxed text-foreground/85">
            {page.blocks.map((block, index) => {
              if (block.t === "h") {
                return (
                  <h2
                    key={index}
                    className="pt-4 font-display text-2xl font-extrabold text-brand-ink"
                  >
                    {block.v}
                  </h2>
                );
              }
              if (block.t === "ul") {
                return (
                  <ul key={index} className="list-disc space-y-2 pl-6">
                    {block.v.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                );
              }
              return <p key={index}>{block.v}</p>;
            })}
          </div>

          {slug === "privacy-policy-2" && (
            <div id="ad-measurement-preferences" className="mt-8">
              <MetaPixelConsent />
            </div>
          )}

          <div className="mt-12 rounded-2xl border border-brand/25 card-emerald-frost p-6 text-sm text-brand-ink/85 shadow-[0_12px_28px_-14px_oklch(0.45_0.12_150/0.2)]">
            {t.legalPage.questionsPrefix}{" "}
            <Link to="/contact" className="font-semibold text-brand-action underline">
              {t.legalPage.contactLink}
            </Link>{" "}
            {t.legalPage.orEmail}{" "}
            <a href={`mailto:${org.email}`} className="font-semibold text-brand-action underline">
              {org.email}
            </a>
            {locale === "hi" ? "।" : "."}
          </div>
        </div>
      </section>

      <BoldMarquee items={[...t.legalShowcase.marqueeItems]} />

      <section className="border-t border-brand/20 surface-daylight-green section-y">
        <div className="container-site">
          <h2
            className={cn(
              "font-display text-2xl font-extrabold text-foreground sm:text-3xl",
              !isHindi && "tracking-tight",
            )}
          >
            {t.legalShowcase.title}
          </h2>
          <BentoCardsGrid items={showcaseCards} className="mt-8" />
        </div>
      </section>
    </>
  );
}
