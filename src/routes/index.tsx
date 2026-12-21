import { createFileRoute } from "@tanstack/react-router";
import { HeroCarousel } from "@/components/site/HeroCarousel";
import { HomeDonationSection } from "@/components/site/HomeDonationSection";
import { AnimatedMarquee } from "@/components/site/Marquee";
import {
  TrustSection,
  AuthoritySection,
  IntroSection,
  BentoGrid,
  ImpactSection,
  WomenSection,
  NatureSection,
  CowSection,
  TestimonialSection,
  FaqSection,
  FinalCTA,
} from "@/components/site/Sections";
import { getUi } from "@/content/ui";
import { heroSlides } from "@/content/site";
import { useDocumentTitle, useI18n } from "@/lib/i18n";

const heroLcpPhoto = heroSlides[0]!.photo;

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Shrimati Anita Devi Foundation — No One Should Sleep Hungry" },
      {
        name: "description",
        content:
          "Donate to feed hungry families, support women, care for cows (Gau Seva), and plant trees across India. Registered NGO with 80G tax receipts.",
      },
      {
        property: "og:title",
        content: "Shrimati Anita Devi Foundation — No One Should Sleep Hungry",
      },
      {
        property: "og:description",
        content: "Kindness in action: daily meals, women's skills, Gau Seva, and planting trees.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "preload",
        as: "image",
        media: "(orientation: portrait)",
        href: heroLcpPhoto.mobileSrc ?? heroLcpPhoto.src,
        ...((heroLcpPhoto.mobileSrcSet ?? heroLcpPhoto.srcSet)
          ? { imageSrcSet: heroLcpPhoto.mobileSrcSet ?? heroLcpPhoto.srcSet }
          : {}),
        imageSizes: "100vw",
        fetchPriority: "high",
      },
      {
        rel: "preload",
        as: "image",
        media: "(orientation: landscape)",
        href: heroLcpPhoto.src,
        ...(heroLcpPhoto.srcSet ? { imageSrcSet: heroLcpPhoto.srcSet } : {}),
        imageSizes: "100vw",
        fetchPriority: "high",
      },
    ],
  }),
  component: Index,
});

function Index() {
  const { locale } = useI18n();
  const meta = getUi(locale).routeMeta.home;
  useDocumentTitle(meta.title, meta.desc);

  return (
    <>
      <HeroCarousel />
      <AnimatedMarquee />
      <div className="section-cv">
        <TrustSection />
      </div>
      <div className="section-cv">
        <AuthoritySection />
      </div>
      <div className="section-cv">
        <IntroSection />
      </div>
      <div className="section-cv">
        <HomeDonationSection />
      </div>
      <div className="section-cv">
        <BentoGrid />
      </div>
      <div className="section-cv">
        <ImpactSection />
      </div>
      <div className="section-cv">
        <WomenSection />
      </div>
      <div className="section-cv">
        <NatureSection />
      </div>
      <div className="section-cv">
        <CowSection />
      </div>
      <div className="section-cv">
        <TestimonialSection />
      </div>
      <div className="section-cv">
        <FaqSection />
      </div>
      <div className="section-cv">
        <FinalCTA />
      </div>
    </>
  );
}
