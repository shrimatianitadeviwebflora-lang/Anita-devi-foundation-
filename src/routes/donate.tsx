import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  HandHeart,
  HeartHandshake,
  Landmark,
  Mail,
  Phone,
  QrCode,
  ReceiptIndianRupee,
  ShieldCheck,
  Soup,
  Sprout,
  Users,
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { DonationButton } from "@/components/donation/DonationProvider";
import { QuickDonationForm } from "@/components/donation/QuickDonationForm";
import { ArrowIcon } from "@/components/site/ArrowLink";
import { DonateHeartIcon } from "@/components/site/DonateHeartIcon";
import { GiftQrFrame } from "@/components/site/GiftQrFrame";
import { IllustrativeTag } from "@/components/site/Sections";
import { causeById, getOrg, getPhotos, type Photo } from "@/content/site";
import { getUi } from "@/content/ui";
import { getZipPhoto } from "@/content/zip-gallery";
import {
  DEFAULT_PRESET,
  DONATION_CAUSES,
  MAX_DONATION_RUPEES,
  MIN_DONATION_RUPEES,
  type DonationInput,
} from "@/lib/donation-rules";
import { useDocumentTitle, useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type CauseValue = DonationInput["cause"];

function parseCauseParam(raw: unknown): CauseValue | undefined {
  if (typeof raw !== "string") return undefined;
  return (DONATION_CAUSES as readonly string[]).includes(raw) ? (raw as CauseValue) : undefined;
}

function parseAmountParam(raw: unknown): number | undefined {
  const num = typeof raw === "number" ? raw : typeof raw === "string" ? Number(raw) : NaN;
  if (!Number.isInteger(num) || num < MIN_DONATION_RUPEES || num > MAX_DONATION_RUPEES) {
    return undefined;
  }
  return Math.floor(num);
}

export const Route = createFileRoute("/donate")({
  validateSearch: (s: Record<string, unknown>): { cause?: CauseValue; amount?: number } => {
    const c = parseCauseParam(s["cause"]);
    const a = parseAmountParam(s["amount"]);
    return {
      ...(c ? { cause: c } : {}),
      ...(a ? { amount: a } : {}),
    };
  },
  head: () => ({
    meta: [
      { title: "Donate — Shrimati Anita Devi Foundation" },
      {
        name: "description",
        content:
          "Support meals, women’s skills, Gau Seva or tree planting. Donate via Razorpay or bank transfer.",
      },
      { property: "og:title", content: "Donate — Shrimati Anita Devi Foundation" },
      { property: "og:description", content: "Every rupee brings food, care, and hope." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DonatePage,
});

const campaignIcon = {
  food: Soup,
  women: Users,
  nature: Sprout,
  cow: HeartHandshake,
  general: HandHeart,
};

type ServiceCardItem = {
  id: string;
  photoId: string;
  cause: Exclude<CauseValue, "general">;
  titleEn: string;
  titleHi: string;
  descEn: string;
  descHi: string;
  objectPosition?: string;
};

const DONATE_SERVICES: ServiceCardItem[] = [
  {
    id: "food-seva",
    photoId: "photo-060",
    cause: "food",
    titleEn: "Food Seva",
    titleHi: "भोजन सेवा",
    descEn:
      "Fresh, home-style cooked meals served daily to children, daily-wage earners, and families.",
    descHi:
      "बच्चों, श्रमिकों और जरूरतमंद परिवारों को प्रतिदिन ताज़ा और पौष्टिक भोजन सम्मानपूर्वक परोसा जाता है।",
    objectPosition: "object-[center_90%]",
  },
  {
    id: "community-kitchen",
    photoId: "photo-190",
    cause: "food",
    titleEn: "Community Kitchen",
    titleHi: "सामुदायिक रसोई",
    descEn:
      "Volunteer-run kitchens preparing hygienic dal, rice, and warm meals across community drives.",
    descHi:
      "स्वयंसेवकों द्वारा संचालित स्वच्छ रसोई जहाँ हर सेवा अभियान के लिए गरमा-गरम भोजन तैयार होता है।",
    objectPosition: "object-[center_28%]",
  },
  {
    id: "women-empowerment-ration",
    photoId: "photo-213",
    cause: "women",
    titleEn: "Women Empowerment & Ration",
    titleHi: "महिला सशक्तिकरण व राशन",
    descEn:
      "Monthly dry-ration kits and practical livelihood support helping women sustain their households.",
    descHi:
      "मासिक सूखा राशन किट और आजीविका सहयोग से महिलाओं व परिवारों को आत्मनिर्भर बनने में मदद।",
  },
  {
    id: "free-health-eye-camp",
    photoId: "photo-141",
    cause: "women",
    titleEn: "Free Health & Eye Camp",
    titleHi: "निःशुल्क स्वास्थ्य व नेत्र शिविर",
    descEn:
      "Community checkups, eye screening, and essential medicines provided free of cost to families.",
    descHi:
      "परिवारों और बुजुर्गों के लिए निःशुल्क स्वास्थ्य जांच, नेत्र परीक्षण और आवश्यक दवाइयों की व्यवस्था।",
  },
  {
    id: "gau-seva",
    photoId: "photo-241",
    cause: "cow",
    titleEn: "Gau Seva",
    titleHi: "गौ सेवा",
    descEn:
      "Green fodder, clean drinking water, safe shelter, and timely medical care for rescued cows.",
    descHi:
      "बेसहारा गायों के लिए हरा चारा, स्वच्छ पेयजल, सुरक्षित आश्रय और समय पर चिकित्सा देखभाल।",
  },
  {
    id: "education-computer-skills",
    photoId: "photo-140",
    cause: "women",
    titleEn: "Education & Computer Skills",
    titleHi: "शिक्षा व कंप्यूटर कौशल",
    descEn:
      "Practical computer training and classroom learning equipping youth and women for steady jobs.",
    descHi:
      "युवाओं और महिलाओं को रोजगार के लिए व्यावहारिक कंप्यूटर प्रशिक्षण और बुनियादी शिक्षा सहयोग।",
  },
  {
    id: "fruit-elder-nutrition",
    photoId: "photo-144",
    cause: "nature",
    titleEn: "Fruit & Elder Nutrition",
    titleHi: "फल व बुजुर्ग पोषण",
    descEn:
      "Seasonal fresh fruit and nutrition packs distributed directly to elders and local communities.",
    descHi: "बुजुर्गों और स्थानीय समुदायों तक ताज़े मौसमी फल और पोषण पैकेट का सीधा वितरण।",
    objectPosition: "object-[center_72%]",
  },
  {
    id: "rural-nature-care",
    photoId: "photo-004",
    cause: "nature",
    titleEn: "Rural & Nature Care",
    titleHi: "ग्रामीण व प्रकृति सेवा",
    descEn:
      "Tree planting, clean neighbourhood drives, and fresh produce outreach in rural settlements.",
    descHi:
      "ग्रामीण बस्तियों में वृक्षारोपण, स्वच्छता अभियान और ताज़ी उपज के साथ पर्यावरण संरक्षण।",
  },
];

async function copyTextWithFallback(value: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch {
      /* fallback below */
    }
  }
  if (typeof document === "undefined") return false;
  try {
    const textarea = document.createElement("textarea");
    textarea.value = value;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

const HERO_SLIDE_IDS: Record<CauseValue, readonly string[]> = {
  food: ["photo-190", "photo-017", "photo-007", "photo-213", "photo-241"],
  general: ["photo-190", "photo-017", "photo-007", "photo-213", "photo-241"],
  women: ["photo-141", "photo-140", "photo-213", "photo-190", "photo-017"],
  cow: ["photo-241", "photo-190", "photo-017", "photo-007", "photo-213"],
  nature: ["photo-004", "photo-144", "photo-190", "photo-017", "photo-241"],
};

const HERO_SLIDE_POS: Record<string, string> = {
  "photo-190": "object-[center_28%]",
  "photo-140": "object-center",
  "photo-144": "object-[center_65%]",
};

type AppealSlide = {
  src: string;
  srcSet?: string;
  alt: string;
  width: number;
  height: number;
  illustrative?: boolean;
  objectPos: string;
};

function AppealHeroCarousel({
  cause,
  primaryPhoto,
  locale,
  isHindi,
}: {
  cause: CauseValue;
  primaryPhoto: Photo;
  locale: ReturnType<typeof useI18n>["locale"];
  isHindi: boolean;
}) {
  const slides = useMemo<AppealSlide[]>(() => {
    const first: AppealSlide = {
      src: primaryPhoto.src,
      ...(primaryPhoto.srcSet ? { srcSet: primaryPhoto.srcSet } : {}),
      alt: primaryPhoto.alt,
      width: primaryPhoto.width,
      height: primaryPhoto.height,
      ...(primaryPhoto.illustrative ? { illustrative: true } : {}),
      objectPos: cause === "food" ? "object-[36%_top]" : "object-[center_22%]",
    };
    const seen = new Set<string>([first.src]);
    const list: AppealSlide[] = [first];
    for (const id of HERO_SLIDE_IDS[cause]) {
      const zp = getZipPhoto(id, locale);
      if (seen.has(zp.src)) continue;
      seen.add(zp.src);
      list.push({
        src: zp.src,
        alt: zp.alt,
        width: zp.width,
        height: zp.height,
        objectPos: HERO_SLIDE_POS[id] ?? "object-[center_22%]",
      });
    }
    return list;
  }, [cause, locale, primaryPhoto]);

  const total = slides.length;
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const activeImageRef = useRef<HTMLImageElement>(null);
  const fallbackSnapTimer = useRef<number | undefined>(undefined);

  const [trackIdx, setTrackIdx] = useState(0);
  const [skipTransition, setSkipTransition] = useState(false);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [offscreen, setOffscreen] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [readyImage, setReadyImage] = useState<string>();

  const paused = hoverPaused || offscreen || reduced || total <= 1;
  const activeIdx = trackIdx % total;
  const activeSrc = slides[activeIdx]?.src;
  const trackSlides = total > 1 && !reduced ? [...slides, slides[0]!] : slides;

  useEffect(() => {
    setSkipTransition(true);
    setTrackIdx(0);
  }, [cause]);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => setOffscreen(!(entry?.isIntersecting ?? true)),
      {
        threshold: 0.2,
      },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const snapToZero = useCallback(() => {
    if (fallbackSnapTimer.current) {
      window.clearTimeout(fallbackSnapTimer.current);
      fallbackSnapTimer.current = undefined;
    }
    setSkipTransition(true);
    setTrackIdx(0);
  }, []);

  useEffect(() => {
    if (!skipTransition || trackIdx !== 0 || reduced) return;
    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => setSkipTransition(false));
    });
    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
    };
  }, [skipTransition, trackIdx, reduced]);

  useEffect(() => {
    if (trackIdx !== total || reduced) return;
    fallbackSnapTimer.current = window.setTimeout(snapToZero, 520);
    return () => {
      if (fallbackSnapTimer.current) {
        window.clearTimeout(fallbackSnapTimer.current);
        fallbackSnapTimer.current = undefined;
      }
    };
  }, [trackIdx, total, reduced, snapToZero]);

  const stepNext = useCallback(() => {
    if (total <= 1) return;
    if (reduced) {
      setTrackIdx((prev) => (prev + 1) % total);
      return;
    }
    setSkipTransition(false);
    setTrackIdx((prev) => (prev >= total ? 1 : prev + 1));
  }, [total, reduced]);

  const stepPrev = useCallback(() => {
    if (total <= 1) return;
    setSkipTransition(reduced);
    setTrackIdx((prev) => (prev <= 0 ? total - 1 : prev - 1));
  }, [total, reduced]);

  useEffect(() => {
    if (activeImageRef.current?.complete) setReadyImage(activeSrc);
  }, [activeSrc, trackIdx]);

  useEffect(() => {
    if (paused || readyImage !== activeSrc || trackIdx >= total) return;
    const timer = window.setTimeout(stepNext, 2200);
    return () => window.clearTimeout(timer);
  }, [activeSrc, paused, readyImage, trackIdx, total, stepNext]);

  const label = isHindi ? "अभियान की तस्वीरें" : "Campaign photographs";

  return (
    <div
      ref={rootRef}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      tabIndex={-1}
      onMouseEnter={() => setHoverPaused(true)}
      onMouseLeave={() => setHoverPaused(false)}
      onFocusCapture={() => setHoverPaused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setHoverPaused(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          stepNext();
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          stepPrev();
        }
      }}
      className="relative aspect-[4/3] max-h-[34svh] w-full overflow-hidden bg-secondary select-none focus:outline-none sm:max-h-[40svh] md:aspect-auto md:h-full md:max-h-none md:min-h-0 md:flex-1"
    >
      <div
        ref={trackRef}
        onTransitionEnd={(e) => {
          if (
            e.target === trackRef.current &&
            e.propertyName === "transform" &&
            trackIdx === total
          ) {
            snapToZero();
          }
        }}
        style={{ transform: `translate3d(-${trackIdx * 100}%, 0, 0)` }}
        className={cn(
          "flex h-full w-full will-change-transform",
          skipTransition || reduced
            ? "transition-none duration-0"
            : "transition-transform duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
        )}
      >
        {trackSlides.map((slide, idx) => {
          const isClone = idx === total;
          const isVisible = idx === trackIdx;
          return (
            <div
              key={`${slide.src}-${idx}`}
              aria-hidden={isClone || idx !== activeIdx}
              className="relative h-full w-full shrink-0 overflow-hidden"
            >
              <img
                ref={isVisible ? activeImageRef : undefined}
                src={slide.src}
                {...(slide.srcSet ? { srcSet: slide.srcSet } : {})}
                sizes="(min-width:1440px) 720px,(min-width:768px) 50vw,100vw"
                width={slide.width}
                height={slide.height}
                alt={isClone ? "" : slide.alt}
                fetchPriority={isVisible ? "high" : "low"}
                loading={isVisible ? "eager" : "lazy"}
                decoding="async"
                onLoad={isVisible ? () => setReadyImage(slide.src) : undefined}
                onError={isVisible ? () => setReadyImage(slide.src) : undefined}
                className={cn("block size-full object-cover", slide.objectPos)}
              />
              {slide.illustrative && <IllustrativeTag />}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function DonatePage() {
  const { cause = "food", amount = DEFAULT_PRESET } = Route.useSearch();
  const { locale, isHindi } = useI18n();
  const { donate: t, footer } = getUi(locale);
  const photos = getPhotos(locale);
  const org = getOrg(locale);
  const programme = causeById(cause, locale);
  const photo = cause === "food" ? photos.foodGirl : (programme?.photo ?? photos.foodKitchen);
  const appeal = t.appeals[cause];
  const Icon = campaignIcon[cause];
  const [topic, setTopic] = useState("");
  const guide = useRef<HTMLElement>(null);
  const copy = (en: string, hi: string) => (isHindi ? hi : en);
  const campaign =
    cause === "food"
      ? copy("Daily meal drive", "दैनिक भोजन सेवा")
      : (programme?.label ?? t.generalCauseTitle);
  useDocumentTitle(t.pageTitle, t.pageDesc);

  function showReceiptInfo() {
    setTopic("receipt");
    requestAnimationFrame(() => {
      const question = guide.current?.querySelector<HTMLElement>('[data-topic="receipt"]');
      question?.focus({ preventScroll: true });
      question?.scrollIntoView({ block: "center" });
    });
  }

  return (
    <>
      <section
        id="donation-form"
        aria-labelledby="appeal-title"
        className="surface-daylight-green text-brand-ink"
      >
        <div className="donate-hero mx-auto grid max-w-[1440px]">
          <div className="appeal-photo relative">
            <GiftQrFrame variant="hero">
              <AppealHeroCarousel
                cause={cause}
                primaryPhoto={photo}
                locale={locale}
                isHindi={isHindi}
              />
            </GiftQrFrame>
          </div>
          <div className="appeal-heading text-center">
            <p
              className={cn(
                "appeal-campaign flex items-center justify-center gap-2 font-bold text-brand-action before:mr-1 before:h-px before:w-8 before:bg-brand-action/35 after:ml-1 after:h-px after:w-8 after:bg-brand-action/35",
                isHindi ? "text-base" : "text-xs uppercase tracking-[.14em] lg:text-sm",
              )}
            >
              <Icon aria-hidden className="size-5 shrink-0 lg:size-6" />
              {campaign}
            </p>
            <h1
              id="appeal-title"
              className={cn(
                "mx-auto font-display text-balance text-brand-ink",
                isHindi
                  ? "font-extrabold leading-[1.35]"
                  : "font-extrabold leading-[1.22] tracking-[-0.03em]",
              )}
            >
              <span className="font-bold text-brand-ink/90">{appeal.lead}</span>{" "}
              <span className="box-decoration-clone inline rounded-[0.35em] bg-linear-to-r from-brand/30 via-brand/45 to-[oklch(0.84_0.16_149/0.4)] px-[0.38em] pt-[0.04em] pb-[0.08em] font-extrabold text-brand-ink shadow-[inset_0_-3px_0_0_var(--brand-action)]">
                {appeal.accent}
              </span>
            </h1>
            <p className="appeal-body mx-auto max-w-[30rem] text-balance text-foreground/80">
              {appeal.body}
            </p>
          </div>
          <div className="appeal-selector @container/quick">
            <QuickDonationForm
              key={`${cause}-${amount}`}
              embedded
              cause={cause}
              initialAmount={amount}
            />
            <p className="mt-2 text-center text-xs leading-relaxed text-muted-foreground">
              {copy(
                "Meta ad measurement starts on this page unless disabled in Privacy Policy settings. ",
                "गोपनीयता नीति की सेटिंग्स में बंद न होने पर इस पेज पर Meta विज्ञापन मापन शुरू होता है। ",
              )}
              <Link to="/privacy-policy-2" className="underline underline-offset-2">
                {copy("Privacy details", "गोपनीयता जानकारी")}
              </Link>
            </p>
          </div>
          <div className="appeal-trust flex items-center justify-center gap-x-3 text-[.8125rem] font-semibold text-brand-ink min-[360px]:gap-x-4 lg:text-sm">
            <Link
              to="/transparency"
              className="inline-flex min-h-11 items-center gap-1.5 hover:underline"
            >
              <ShieldCheck aria-hidden className="size-[1.15rem] shrink-0 text-brand-action" />
              {copy("Registered NGO", "पंजीकृत संस्था")}
            </Link>
            <span aria-hidden className="h-3.5 w-px shrink-0 bg-brand-ink/20" />
            <button
              type="button"
              onClick={showReceiptInfo}
              className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 hover:underline"
            >
              <ReceiptIndianRupee
                aria-hidden
                className="size-[1.15rem] shrink-0 text-brand-action"
              />
              {copy("80G receipt info", "80G रसीद की जानकारी")}
            </button>
          </div>
        </div>
      </section>

      <TrustHighlightsSection />
      <DirectBankAndUpiSection />
      <ServicesShowcaseSection />

      <section
        ref={guide}
        aria-labelledby="donation-trust"
        className="border-t border-brand/20 surface-mint-sweep"
      >
        <div className="mx-auto grid max-w-[1440px] gap-6 px-3 py-10 sm:px-5 md:grid-cols-[2fr_3fr] md:gap-12 lg:px-8 lg:py-16">
          <div>
            <h2
              id="donation-trust"
              className="font-display text-[1.85rem] leading-tight font-extrabold text-balance text-brand-ink lg:text-4xl"
            >
              {t.helpTitle}
            </h2>
            <a
              href={org.phoneHref}
              className="mt-3 inline-flex min-h-11 items-center gap-2.5 text-lg font-bold text-brand-action hover:underline"
            >
              <Phone aria-hidden className="size-5" />
              {org.phone}
            </a>
          </div>
          <Accordion
            type="single"
            collapsible
            value={topic}
            onValueChange={setTopic}
            className="border-t"
          >
            <AccordionItem value="receipt">
              <AccordionTrigger
                data-topic="receipt"
                className="min-h-16 gap-2 text-base font-bold text-brand-ink lg:text-lg"
              >
                {copy("How do I request an 80G receipt?", "80G रसीद कैसे माँगें?")}
              </AccordionTrigger>
              <AccordionContent className="text-base leading-relaxed text-muted-foreground">
                {copy(
                  "Select “Request an 80G receipt” when you enter your details. We’ll ask for your PAN and full postal address. Our team checks eligibility before issuing a receipt.",
                  "अपनी जानकारी भरते समय “80G रसीद का अनुरोध करें” चुनें। अपना PAN और पूरा डाक पता दें। हमारी टीम पात्रता जाँचने के बाद रसीद जारी करती है।",
                )}
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="registration">
              <AccordionTrigger className="min-h-16 text-base font-bold text-brand-ink lg:text-lg">
                {copy("How can I verify the foundation?", "फाउंडेशन का पंजीकरण कैसे जाँचें?")}
              </AccordionTrigger>
              <AccordionContent className="space-y-2 text-base leading-relaxed">
                <p className="font-bold">{org.name}</p>
                <dl className="space-y-1 text-sm tabular-nums">
                  {[
                    [footer.regLabel, org.registrationNo],
                    [t.trustLine1Pan, org.pan],
                  ].map(([key, value]) => (
                    <div key={key} className="flex flex-wrap justify-between gap-x-2">
                      <dt className="text-muted-foreground">{key}</dt>
                      <dd className="font-bold">{value}</dd>
                    </div>
                  ))}
                </dl>
                <Link
                  to="/transparency"
                  className="group inline-flex min-h-11 items-center gap-2 font-bold text-brand-action hover:underline"
                >
                  {t.fullBankLink}
                  <ArrowIcon />
                </Link>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="bank">
              <AccordionTrigger className="min-h-16 text-base font-bold text-brand-ink lg:text-lg">
                {copy(
                  "Can I donate by bank transfer?",
                  "क्या मैं बैंक ट्रांसफर से दान कर सकता हूँ?",
                )}
              </AccordionTrigger>
              <AccordionContent className="text-base leading-relaxed text-muted-foreground">
                <p>
                  {copy(
                    "Yes. Choose “Use bank transfer instead” below Donate to see the foundation’s bank details. After you transfer the amount, enter your bank reference (UTR) and email it to our team for confirmation.",
                    "हाँ। बैंक विवरण के लिए “बैंक ट्रांसफर से दान करें” चुनें। राशि भेजने के बाद बैंक संदर्भ नंबर (UTR) भरें और पुष्टि के लिए हमारी टीम को ईमेल करें।",
                  )}
                </p>
                <Link
                  to="/transparency"
                  className="mt-1 inline-flex min-h-11 items-center gap-2 font-bold text-brand-action hover:underline"
                >
                  <Landmark aria-hidden className="size-5" />
                  {t.fullBankLink}
                </Link>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </section>
    </>
  );
}

function TrustHighlightsSection() {
  const { isHindi } = useI18n();
  const copy = (en: string, hi: string) => (isHindi ? hi : en);

  const highlights = [
    {
      id: "80g",
      icon: ReceiptIndianRupee,
      title: copy("80G Tax Receipts", "80G कर-छूट रसीदें"),
      body: copy(
        "Eligible donors receive official 80G tax receipts against PAN ABHCS6171P.",
        "पात्र दानदाताओं को PAN ABHCS6171P के अंतर्गत आधिकारिक 80G रसीद दी जाती है।",
      ),
      surface: "card-mint-elevated border-brand/30",
    },
    {
      id: "bank-upi",
      icon: Landmark,
      title: copy("Direct Bank & UPI", "सीधा बैंक व UPI"),
      body: copy(
        "Transfer directly to the foundation’s verified AU Small Finance Bank account or UPI QR.",
        "सीधे फाउंडेशन के सत्यापित बैंक खाते या आधिकारिक UPI QR से योगदान करें।",
      ),
      surface: "card-emerald-frost border-brand/25",
    },
    {
      id: "registered",
      icon: ShieldCheck,
      title: copy("Registered NGO BR/2022/055854", "पंजीकृत संस्था BR/2022/055854"),
      body: copy(
        "Government-registered Indian non-profit operating transparently across Delhi & Bihar.",
        "दिल्ली और बिहार में पारदर्शी रूप से कार्यरत पंजीकृत भारतीय गैर-लाभकारी संस्था।",
      ),
      surface: "card-emerald-frost border-brand/25",
    },
    {
      id: "ground-drives",
      icon: CheckCircle2,
      title: copy("Verified Ground Drives", "सत्यापित ज़मीनी सेवा"),
      body: copy(
        "Every drive is documented with real field photographs from our community teams.",
        "हर सेवा अभियान की वास्तविक तस्वीरें और अपडेट हमारी ज़मीनी टीम साझा करती है।",
      ),
      surface: "card-mint-elevated border-brand/30",
    },
  ];

  return (
    <section
      aria-labelledby="donate-trust-highlights"
      className="border-t border-brand/20 surface-sage-mist py-10 lg:py-14"
    >
      <div className="mx-auto max-w-[1440px] px-3 sm:px-5 lg:px-8">
        <h2 id="donate-trust-highlights" className="sr-only">
          {copy("Donor Trust Highlights", "दानदाता विश्वास बिंदु")}
        </h2>
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:gap-4">
          {highlights.map((item) => {
            const HighlightIcon = item.icon;
            return (
              <div
                key={item.id}
                className={cn(
                  "flex min-w-0 items-start gap-4 rounded-[0.875rem] border p-4 shadow-[0_12px_28px_-14px_oklch(0.45_0.13_150/0.22)] transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-brand-action/45 sm:p-5",
                  item.surface,
                )}
              >
                <span
                  aria-hidden
                  className="inline-flex size-11 shrink-0 items-center justify-center rounded-[0.625rem] border border-brand/25 bg-mint text-brand-action"
                >
                  <HighlightIcon className="size-5" />
                </span>
                <div className="min-w-0">
                  <h3
                    className={cn(
                      "font-display text-base font-extrabold text-brand-ink tabular-nums sm:text-lg",
                      !isHindi && "tracking-tight",
                    )}
                  >
                    {item.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function DirectBankAndUpiSection() {
  const { locale, isHindi } = useI18n();
  const { donate: t, footer } = getUi(locale);
  const org = getOrg(locale);
  const photos = getPhotos(locale);
  const copy = (en: string, hi: string) => (isHindi ? hi : en);

  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [copyFailedKey, setCopyFailedKey] = useState<string | null>(null);
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  async function handleCopy(key: string, value: string) {
    const ok = await copyTextWithFallback(value);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    if (ok) {
      setCopyFailedKey(null);
      setCopiedKey(key);
      timerRef.current = window.setTimeout(() => setCopiedKey(null), 2200);
    } else {
      setCopiedKey(null);
      setCopyFailedKey(key);
    }
  }

  const bankRows = [
    { key: "accountName", label: t.bankLabels.name, value: org.bank.accountName },
    { key: "accountNumber", label: t.bankLabels.acc, value: org.bank.accountNumber },
    { key: "ifsc", label: t.bankLabels.ifsc, value: org.bank.ifsc },
    { key: "branch", label: t.bankLabels.branch, value: org.bank.branch },
    { key: "pan", label: t.trustLine1Pan, value: org.pan },
    { key: "reg", label: footer.regLabel, value: org.registrationNo },
  ];

  return (
    <section
      id="direct-bank-upi"
      aria-labelledby="direct-bank-heading"
      className="border-t border-brand/20 surface-daylight-green py-12 lg:py-16"
    >
      <div className="mx-auto max-w-[1440px] px-3 sm:px-5 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p
            className={cn(
              "eyebrow inline-flex items-center justify-center gap-2 text-brand-action",
              isHindi && "tracking-normal normal-case text-sm",
            )}
          >
            <span aria-hidden className="inline-block size-2 rounded-full bg-brand" />
            {copy("100% Direct Transfer", "100% सीधा हस्तांतरण")}
          </p>
          <h2
            id="direct-bank-heading"
            className={cn(
              "mt-2 font-display text-[1.85rem] font-extrabold text-balance text-brand-ink sm:text-4xl",
              isHindi ? "leading-[1.22]" : "leading-[1.08] tracking-[-0.03em]",
            )}
          >
            {copy("Direct Bank Transfer / UPI", "सीधे बैंक ट्रांसफर / UPI")}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">
            {copy(
              "Prefer NEFT, IMPS, RTGS, or scanning UPI directly? Use the verified foundation details below and email your UTR for a receipt.",
              "NEFT, IMPS, RTGS या सीधे UPI स्कैन से दान करना चाहते हैं? नीचे दिए गए सत्यापित विवरण का उपयोग करें और रसीद के लिए UTR साझा करें।",
            )}
          </p>
        </div>

        <div className="mt-8 grid gap-5 lg:mt-10 lg:grid-cols-12 lg:items-stretch">
          <div className="flex min-w-0 flex-col rounded-[0.875rem] border border-brand/25 card-emerald-frost p-5 shadow-[0_14px_32px_-16px_oklch(0.45_0.13_150/0.22)] sm:p-6 lg:col-span-7">
            <div className="flex items-center justify-between gap-3 border-b border-border pb-4">
              <div className="flex items-center gap-3">
                <span
                  aria-hidden
                  className="inline-flex size-10 shrink-0 items-center justify-center rounded-[0.625rem] bg-mint text-brand-action"
                >
                  <Landmark className="size-5" />
                </span>
                <div>
                  <h3 className="font-display text-lg font-extrabold text-brand-ink sm:text-xl">
                    {copy("Official Bank Account", "आधिकारिक बैंक खाता")}
                  </h3>
                  <p className="text-xs font-medium text-muted-foreground">
                    {copy("NEFT · IMPS · RTGS", "NEFT · IMPS · RTGS")}
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-mint px-3 py-1 text-xs font-bold text-brand-action">
                {copy("Verified", "सत्यापित")}
              </span>
            </div>

            <div aria-live="polite" className="sr-only">
              {copiedKey ? `${copiedKey} ${t.copied}` : ""}
            </div>

            <dl className="mt-4 divide-y divide-border">
              {bankRows.map((row) => {
                const isCopied = copiedKey === row.key;
                const hasError = copyFailedKey === row.key;
                return (
                  <div
                    key={row.key}
                    className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-1 last:pb-1"
                  >
                    <div className="min-w-0 flex-1">
                      <dt className="text-xs font-semibold text-muted-foreground">{row.label}</dt>
                      <dd className="mt-0.5 font-display text-base font-extrabold break-words text-brand-ink tabular-nums sm:text-lg">
                        {row.value}
                      </dd>
                      {hasError && (
                        <p className="mt-1 text-xs font-medium text-destructive">
                          {copy(
                            "Copy unavailable — please select and copy manually.",
                            "कॉपी उपलब्ध नहीं — कृपया मैन्युअल रूप से कॉपी करें।",
                          )}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleCopy(row.key, row.value)}
                      aria-label={t.copyAria(row.label)}
                      className={cn(
                        "inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-4 text-xs font-bold transition-colors focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-brand-action",
                        isCopied
                          ? "border-brand-action bg-brand-action text-brand-action-foreground"
                          : "border-border bg-secondary text-brand-ink hover:bg-mint hover:text-brand-action",
                      )}
                    >
                      {isCopied ? (
                        <Check aria-hidden className="size-3.5" />
                      ) : (
                        <Copy aria-hidden className="size-3.5" />
                      )}
                      <span>{isCopied ? t.copied : t.copy}</span>
                    </button>
                  </div>
                );
              })}
            </dl>

            <div className="mt-auto pt-5">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[0.625rem] border border-border bg-mint/60 px-4 py-3 text-sm">
                <span className="font-medium text-brand-ink">
                  {copy("Send UTR for 80G receipt:", "80G रसीद के लिए UTR भेजें:")}
                </span>
                <a
                  href={`mailto:${org.email}`}
                  className="inline-flex min-h-10 items-center gap-1.5 font-bold text-brand-action underline break-all"
                >
                  <Mail aria-hidden className="size-4 shrink-0" />
                  {org.email}
                </a>
              </div>
            </div>
          </div>

          <div className="flex min-w-0 flex-col items-center rounded-[0.875rem] border border-brand/30 card-mint-elevated p-5 text-center shadow-[0_14px_32px_-16px_oklch(0.45_0.14_150/0.24)] sm:p-6 lg:col-span-5">
            <div className="flex items-center gap-2 text-brand-action">
              <QrCode aria-hidden className="size-5" />
              <h3 className="font-display text-lg font-extrabold text-brand-ink sm:text-xl">
                {copy("Scan & Pay via UPI", "UPI से स्कैन व भुगतान करें")}
              </h3>
            </div>
            <p className="mt-1.5 text-sm text-muted-foreground">
              {copy(
                "Works with Google Pay, PhonePe, Paytm & BHIM",
                "Google Pay, PhonePe, Paytm और BHIM पर मान्य",
              )}
            </p>
            <GiftQrFrame className="mt-4 max-w-[290px]">
              <img
                src={photos.upiQr.src}
                srcSet={photos.upiQr.srcSet}
                alt={photos.upiQr.alt}
                width={photos.upiQr.width}
                height={photos.upiQr.height}
                sizes="270px"
                loading="lazy"
                className="mx-auto block h-auto w-full object-contain"
              />
            </GiftQrFrame>
            <div className="mt-5 w-full rounded-[0.625rem] border border-brand/25 card-emerald-frost p-4 text-left text-xs leading-relaxed text-muted-foreground shadow-[0_8px_20px_-14px_oklch(0.45_0.12_150/0.2)] sm:text-sm">
              <p className="font-bold text-brand-ink">
                {copy("Verified scan checklist:", "सत्यापित स्कैन निर्देश:")}
              </p>
              <ul className="mt-1.5 space-y-1">
                <li>
                  {copy(
                    "1. Confirm payee name shows SHRIMATI ANITA DEVI FOUNDATION.",
                    "1. भुगतान से पहले प्राप्तकर्ता का नाम SHRIMATI ANITA DEVI FOUNDATION जांचें।",
                  )}
                </li>
                <li>
                  {copy(
                    `2. Share your UTR or screenshot at ${org.phone} for an official receipt.`,
                    `2. रसीद के लिए अपना UTR या स्क्रीनशॉट ${org.phone} पर साझा करें।`,
                  )}
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ServicesShowcaseSection() {
  const { locale, isHindi } = useI18n();
  const copy = (en: string, hi: string) => (isHindi ? hi : en);

  return (
    <section
      aria-labelledby="donate-services-heading"
      className="border-t border-brand/20 surface-mint-sweep py-12 lg:py-18"
    >
      <div className="mx-auto max-w-[1440px] px-3 sm:px-5 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p
            className={cn(
              "eyebrow inline-flex items-center justify-center gap-2 text-brand-action",
              isHindi && "tracking-normal normal-case text-sm",
            )}
          >
            <span aria-hidden className="inline-block size-2 rounded-full bg-brand" />
            {copy("Where Your Gift Goes", "आपका सहयोग कहाँ पहुँचता है")}
          </p>
          <h2
            id="donate-services-heading"
            className={cn(
              "mt-2 font-display text-[1.85rem] font-extrabold text-balance text-brand-ink sm:text-4xl",
              isHindi ? "leading-[1.22]" : "leading-[1.08] tracking-[-0.03em]",
            )}
          >
            {copy("Our Services", "हमारी सेवाएं")}
          </h2>
          <div aria-hidden className="mx-auto mt-4 flex items-center justify-center gap-2">
            <span className="h-1 w-10 rounded-full bg-brand" />
            <span className="size-2 rounded-full bg-brand-action" />
            <span className="h-1 w-10 rounded-full bg-brand" />
          </div>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            {copy(
              "Choose a ground programme below to contribute directly through our secure donation form.",
              "नीचे दिए किसी भी ज़मीनी सेवा कार्य को चुनकर सीधे सुरक्षित दान फॉर्म से सहयोग करें।",
            )}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 lg:gap-5">
          {DONATE_SERVICES.map((service) => {
            const servicePhoto = getZipPhoto(service.photoId, locale);
            const title = isHindi ? service.titleHi : service.titleEn;
            const desc = isHindi ? service.descHi : service.descEn;
            return (
              <article
                key={service.id}
                className="flex min-w-0 flex-col overflow-hidden rounded-[0.875rem] border border-brand/25 card-emerald-frost shadow-[0_12px_28px_-14px_oklch(0.45_0.12_150/0.22)] transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-brand-action/50"
              >
                <div className="relative aspect-[4/3] overflow-hidden border-b border-brand/20 bg-secondary">
                  <img
                    src={servicePhoto.src}
                    alt={servicePhoto.alt}
                    width={servicePhoto.width}
                    height={servicePhoto.height}
                    loading="lazy"
                    sizes="(min-width: 1280px) 310px, (min-width: 1024px) 31vw, (min-width: 768px) 46vw, 96vw"
                    className={cn(
                      "size-full object-cover",
                      service.objectPosition ?? "object-center",
                    )}
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3
                    className={cn(
                      "font-display text-lg font-extrabold text-brand-ink",
                      !isHindi && "tracking-tight",
                    )}
                  >
                    {title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                    {desc}
                  </p>
                  <div className="mt-auto pt-4">
                    <Button asChild size="default" className="w-full">
                      <DonationButton search={{ cause: service.cause }}>
                        <DonateHeartIcon />
                        <span>{copy("Donate Now", "अभी दान करें")}</span>
                        <ArrowIcon />
                      </DonationButton>
                    </Button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
