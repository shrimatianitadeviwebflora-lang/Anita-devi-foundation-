import { Link } from "@tanstack/react-router";
import { ChevronRight, House } from "lucide-react";
import { getPhotos } from "@/content/site";
import { getUi } from "@/content/ui";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const banners = {
  about: {
    photo: "foodVolunteerChild",
    en: [
      "About",
      "Us",
      "At Shrimati Anita Devi Foundation, we bring surplus food from homes and events to people who need a meal.",
    ],
    hi: [
      "हमारे",
      "बारे में",
      "श्रीमती अनीता देवी फाउंडेशन में हम घरों और आयोजनों का बचा हुआ स्वच्छ भोजन ज़रूरतमंद लोगों तक पहुँचाते हैं।",
    ],
  },
  gallery: {
    photo: "foodChildMeal",
    en: [
      "Our",
      "Gallery",
      "See the people behind our meal drives, community camps and volunteer work.",
    ],
    hi: [
      "हमारी",
      "गैलरी",
      "भोजन वितरण, सामुदायिक शिविरों और स्वयंसेवकों की सेवा की झलकियाँ देखें।",
    ],
  },
  transparency: {
    photo: "foodKitchen",
    en: [
      "",
      "Transparency",
      "Check our registration, verify bank details and find out how to request a donation receipt.",
    ],
    hi: [
      "",
      "पारदर्शिता",
      "हमारा पंजीकरण और बैंक विवरण जाँचें और जानें कि दान की रसीद कैसे प्राप्त करें।",
    ],
  },
  programs: {
    photo: "foodGroup",
    en: [
      "Our",
      "Programs",
      "Explore our work in food distribution, women’s empowerment, cow care and tree planting.",
    ],
    hi: [
      "हमारे",
      "कार्यक्रम",
      "भोजन वितरण, महिला सशक्तिकरण, गौ सेवा और वृक्षारोपण से जुड़े हमारे काम को जानें।",
    ],
  },
  volunteer: {
    photo: "foodService",
    en: [
      "Get",
      "Involved",
      "Give your time to collect surplus food, serve meals or help at a community camp.",
    ],
    hi: [
      "हमसे",
      "जुड़ें",
      "अतिरिक्त भोजन इकट्ठा करने, खाना परोसने या सामुदायिक शिविर में मदद करने के लिए समय दें।",
    ],
  },
  contact: {
    photo: "foodVan",
    en: [
      "Contact",
      "Us",
      "Call or write to arrange a food pickup, ask about a donation or speak with our team.",
    ],
    hi: [
      "संपर्क",
      "करें",
      "भोजन पिकअप तय करने, दान की जानकारी लेने या हमारी टीम से बात करने के लिए फ़ोन या ईमेल करें।",
    ],
  },
} as const;

export function PageBanner({ page }: { page: keyof typeof banners }) {
  const { locale, isHindi } = useI18n();
  const banner = banners[page];
  const [lead, accent, description] = banner[locale];
  const photo = getPhotos(locale)[banner.photo];
  const { nav, sections } = getUi(locale);
  const label = {
    about: nav.about,
    gallery: nav.gallery,
    transparency: nav.transparency,
    contact: nav.contact,
    programs: [lead, accent].join(" "),
    volunteer: sections.finalCta.secondary,
  }[page];
  return (
    <header className="border-b border-brand/20 surface-daylight-green text-brand-ink">
      <div className="mx-auto max-w-[1440px] lg:grid lg:grid-cols-2 lg:items-center">
        <div className="flex flex-col items-start justify-center px-5 pb-8 pt-5 md:px-8 md:pb-10 lg:py-10 xl:pl-16">
          <nav
            aria-label={isHindi ? "पृष्ठ पथ" : "Breadcrumb"}
            className="mb-3 flex items-center gap-2 text-sm font-semibold"
          >
            <Link
              to="/"
              className="inline-flex min-h-11 items-center gap-2 text-brand-action hover:underline"
            >
              <House aria-hidden className="size-7 rounded-full bg-brand p-1.5 text-brand-ink" />
              {nav.home}
            </Link>
            <ChevronRight aria-hidden size={16} className="text-brand-action" />
            <span aria-current="page">{label}</span>
          </nav>
          <h1
            className={cn(
              "max-w-full text-balance font-black",
              isHindi
                ? "font-display leading-[1.25]"
                : "font-sans leading-[1.04] tracking-[-0.055em]",
              !isHindi && (page === "transparency" || page === "programs")
                ? "text-[clamp(2.25rem,12vw,4.75rem)] lg:text-[min(5.5vw,5rem)]"
                : "text-[clamp(2.5rem,14.5vw,5.5rem)] lg:text-[min(6.25vw,5.75rem)]",
            )}
          >
            {lead && lead + " "}
            <span className="relative inline-block text-brand-action">
              {accent}
              <svg
                aria-hidden="true"
                viewBox="0 0 300 20"
                preserveAspectRatio="none"
                className="absolute -bottom-[0.15em] left-0 h-[0.19em] w-full fill-brand"
              >
                <path d="M1 13C65 1 213 -5 297 9Q302 11 296 13C201 7 102 11 6 20Q0 20 1 13Z" />
              </svg>
            </span>
          </h1>
          <p className="mt-6 max-w-md text-pretty text-base leading-relaxed md:text-lg">
            {description}
          </p>
        </div>
        <div className="relative overflow-hidden">
          <img
            src={photo.src}
            srcSet={photo.srcSet}
            sizes="(min-width:1440px) 720px, (min-width:1024px) 50vw, 100vw"
            width={photo.width}
            height={photo.height}
            alt={photo.alt}
            fetchPriority="high"
            className="block h-auto w-full"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-linear-to-b from-mint/35 via-transparent via-15% to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-linear-to-t from-background/35 via-transparent via-15% to-transparent"
          />
        </div>
      </div>
    </header>
  );
}
