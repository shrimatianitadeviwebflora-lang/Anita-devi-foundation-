import { DonationButton } from "@/components/donation/DonationProvider";
import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  BadgeCheck,
  FileText,
  IdCard,
  Landmark,
  ReceiptIndianRupee,
  GraduationCap,
  Wrench,
  Megaphone,
  Briefcase,
  Sprout,
  Trash2,
  Lightbulb,
  Wheat,
  Home,
  Stethoscope,
  ChevronLeft,
  ChevronRight,
  Quote,
  Utensils,
  Truck,
  Users,
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import {
  getCauses,
  getFaqs,
  getOrg,
  getPhotos,
  getTestimonials,
  type CauseId,
  type Photo,
} from "@/content/site";
import { getUi } from "@/content/ui";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { ArrowIcon } from "./ArrowLink";
import { AuthoritySeal, type AuthoritySealId } from "./AuthoritySeals";
import { DonateHeartIcon } from "./DonateHeartIcon";
import { SectionHeading } from "./SectionHeading";

export function Img({
  photo,
  className,
  sizes = "(max-width: 640px) 92vw, (max-width: 1024px) 50vw, 33vw",
  eager = false,
}: {
  photo: Photo;
  className?: string;
  sizes?: string;
  eager?: boolean;
}) {
  return (
    <img
      src={photo.src}
      {...(photo.srcSet ? { srcSet: photo.srcSet } : {})}
      alt={photo.alt}
      width={photo.width}
      height={photo.height}
      sizes={sizes}
      fetchPriority={eager ? "high" : "auto"}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className={cn("size-full object-cover object-[center_22%]", className)}
    />
  );
}

export function IllustrativeTag() {
  const { locale } = useI18n();
  const t = getUi(locale);

  return (
    <span className="absolute right-2.5 top-2.5 rounded-full bg-background/90 px-2.5 py-0.5 text-[10px] font-medium text-muted-foreground sm:right-3 sm:top-3 sm:text-[11px]">
      {t.sections.illustrative}
    </span>
  );
}

/* ---------- Trust ---------- */
export function CertificateCard({
  icon: Icon,
  label,
  value,
  note,
}: {
  icon: typeof BadgeCheck;
  label: string;
  value: string;
  note?: string;
}) {
  const { isHindi } = useI18n();
  return (
    <div
      data-reveal
      className="flex flex-col gap-6 rounded-[1.25rem] border border-brand/25 card-emerald-frost p-6 shadow-[0_10px_28px_-14px_oklch(0.45_0.12_150/0.2)]"
    >
      <Icon aria-hidden className="size-8 fill-brand/30 text-brand-action" />
      <div>
        <p className="eyebrow text-muted-foreground">{label}</p>
        <p
          className={cn(
            "mt-2 font-display text-xl font-extrabold break-words",
            !isHindi && "tracking-tight",
          )}
        >
          {value}
        </p>
        {note && <p className="mt-2 text-sm text-muted-foreground">{note}</p>}
      </div>
    </div>
  );
}

export function TrustSection({ standalone = false }: { standalone?: boolean } = {}) {
  const { locale } = useI18n();
  const t = getUi(locale);
  const org = getOrg(locale);
  const [regCard, panCard, receiptCard, docsCard] = t.sections.trust.cards;
  if (!regCard || !panCard || !receiptCard || !docsCard) return null;

  return (
    <section aria-labelledby="trust-h" className="border-b border-brand/20 surface-mint-sweep">
      <div
        className={cn(
          "container-site",
          standalone ? "py-10 md:py-14" : "section-y",
          "grid gap-10 lg:grid-cols-12",
        )}
      >
        <div className="lg:col-span-4">
          <SectionHeading
            id="trust-h"
            eyebrow={t.sections.trust.eyebrow}
            title={t.sections.trust.title}
            intro={t.sections.trust.intro}
          />
          {!standalone && (
            <Button asChild variant="outline" className="mt-8">
              <Link to="/transparency">
                {t.sections.trust.cta} <ArrowIcon />
              </Link>
            </Button>
          )}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-8">
          <CertificateCard
            icon={Landmark}
            label={regCard.label}
            value={org.registrationNo}
            note={regCard.note}
          />
          <CertificateCard
            icon={IdCard}
            label={panCard.label}
            value={org.pan}
            note={panCard.note}
          />
          <CertificateCard
            icon={ReceiptIndianRupee}
            label={receiptCard.label}
            value={receiptCard.value ?? ""}
            note={receiptCard.note}
          />
          <CertificateCard
            icon={FileText}
            label={docsCard.label}
            value={docsCard.value ?? ""}
            note={docsCard.note}
          />
        </div>
      </div>
    </section>
  );
}

/* ---------- Verified Statutory Authority ---------- */
export function AuthoritySection() {
  const { locale, isHindi } = useI18n();
  const t = getUi(locale);
  const auth = t.sections.authority;

  return (
    <section
      aria-labelledby="authority-h"
      className="border-b border-background/12 surface-ink-emerald text-background"
    >
      <div className="container-site section-y">
        <div data-reveal className="mx-auto max-w-3xl text-center">
          <h2
            id="authority-h"
            className={cn(
              "font-display text-[1.95rem] font-extrabold text-balance text-background sm:text-[2.5rem] lg:text-[2.95rem]",
              isHindi ? "leading-[1.2] tracking-normal" : "leading-[1.06] tracking-[-0.03em]",
            )}
          >
            {auth.title}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-base font-medium text-background/85 sm:text-lg">
            {auth.subtitle}
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {auth.items.map((item, idx) => (
            <Link
              key={item.id}
              to={item.to}
              data-reveal
              style={{ ["--reveal-delay" as string]: `${idx * 60}ms` }}
              className="group flex flex-col items-center justify-center gap-4 rounded-2xl border-2 border-brand/45 card-emerald-frost p-7 text-center text-foreground shadow-sm transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand motion-reduce:transform-none sm:p-8"
            >
              <AuthoritySeal id={item.id as AuthoritySealId} className="size-[4.75rem]" />
              <div className="space-y-1">
                <h3
                  className={cn(
                    "font-display text-[1.3rem] font-extrabold text-brand-ink",
                    isHindi ? "leading-snug tracking-normal" : "leading-tight tracking-[-0.025em]",
                  )}
                >
                  {item.title}
                </h3>
                {item.tag && (
                  <p
                    className={cn(
                      "text-xs font-bold text-brand-action",
                      isHindi ? "tracking-normal" : "tracking-[0.04em] uppercase",
                    )}
                  >
                    {item.tag}
                  </p>
                )}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Intro ---------- */
export function IntroSection() {
  const { locale } = useI18n();
  const t = getUi(locale);
  const photos = getPhotos(locale);

  return (
    <section aria-labelledby="intro-h" className="border-b border-brand/20 surface-daylight-green">
      <div className="container-site section-y grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="relative space-y-3 lg:col-span-7">
          <div
            data-reveal="mask"
            className="aspect-[4/3] overflow-hidden rounded-[1.75rem] border-2 border-background/80 shadow-[0_20px_50px_-16px_oklch(0.32_0.1_150/0.28)]"
          >
            <Img
              photo={photos.foodKitchen}
              sizes="(max-width: 1023px) 92vw, (max-width: 1440px) 55vw, 760px"
            />
          </div>
          <div
            data-reveal
            className="absolute -bottom-6 right-4 hidden w-56 overflow-hidden rounded-[1.25rem] border-8 border-background shadow-md md:block lg:-right-10"
          >
            <div className="aspect-square">
              <Img photo={photos.foodGirl} sizes="224px" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 md:hidden">
            <div className="aspect-[4/3] overflow-hidden rounded-2xl">
              <Img photo={photos.foodGirl} sizes="(max-width: 767px) 46vw, 1px" />
            </div>
            <div className="aspect-[4/3] overflow-hidden rounded-2xl">
              <Img photo={photos.foodPlates} sizes="(max-width: 767px) 46vw, 1px" />
            </div>
          </div>
        </div>
        <div className="lg:col-span-5">
          <SectionHeading
            id="intro-h"
            eyebrow={t.sections.intro.eyebrow}
            title={t.sections.intro.title}
          />
          <p data-reveal className="mt-6 text-lg leading-relaxed text-brand-ink/85">
            {t.sections.intro.p1}
          </p>
          <p data-reveal className="mt-4 text-lg leading-relaxed text-brand-ink/85">
            {t.sections.intro.p2}
          </p>
          <Button asChild variant="ink" size="lg" className="mt-8">
            <Link to="/about">
              {t.sections.intro.cta} <ArrowIcon />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

/* ---------- Bento ---------- */
export function CauseCard({
  id,
  className,
  variant = "photo",
  imgClass,
  sizes,
}: {
  id: CauseId;
  className?: string;
  variant?: "photo" | "green";
  imgClass?: string;
  sizes?: string;
}) {
  const { locale, isHindi } = useI18n();
  const t = getUi(locale);
  const c = getCauses(locale).find((x) => x.id === id);
  if (!c) return null;
  const green = variant === "green";

  return (
    <Link
      to="/what-we-do"
      hash={c.id}
      data-reveal
      className={cn(
        "group relative flex min-h-[26rem] flex-col overflow-hidden rounded-[1.75rem] transition-transform duration-500 ease-(--ease-expo) hover:-translate-y-1",
        green ? "bg-brand-gradient text-brand-ink" : "bg-brand-ink text-background",
        className,
      )}
    >
      {green ? (
        <div
          className={cn(
            "relative mx-6 mt-6 overflow-hidden rounded-[1.25rem] aspect-[16/10]",
            imgClass,
          )}
        >
          <Img
            photo={c.photo}
            {...(sizes ? { sizes } : {})}
            className="transition-transform duration-700 ease-(--ease-expo) group-hover:scale-[1.03]"
          />
        </div>
      ) : (
        <>
          <Img
            photo={c.photo}
            {...(sizes ? { sizes } : {})}
            className="absolute inset-0 transition-transform duration-700 ease-(--ease-expo) group-hover:scale-[1.03]"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-linear-to-t from-brand-ink via-brand-ink/50 to-transparent"
          />
          {c.photo.illustrative && <IllustrativeTag />}
        </>
      )}
      <div className="relative mt-auto flex items-end justify-between gap-6 p-6 md:p-8">
        <div className="max-w-md">
          <p
            className={cn(
              "font-display text-sm font-extrabold",
              green ? "text-brand-ink" : "text-brand",
            )}
          >
            {c.number}
          </p>
          <h3
            className={cn(
              "mt-2 font-display text-3xl font-extrabold md:text-4xl",
              !isHindi && "tracking-tight",
            )}
          >
            {c.title}
          </h3>
          <p
            className={cn(
              "mt-3 leading-relaxed",
              green ? "text-brand-ink/85" : "text-background/85",
            )}
          >
            {c.short}
          </p>
        </div>
        <span
          className={cn(
            "grid size-14 shrink-0 place-items-center rounded-full transition-colors",
            green ? "bg-brand-ink text-brand" : "bg-brand text-brand-ink",
          )}
        >
          <ArrowIcon />
          <span className="sr-only">{t.sections.learnAbout(c.title)}</span>
        </span>
      </div>
    </Link>
  );
}

export function BentoGrid({ standalone = false }: { standalone?: boolean } = {}) {
  const { locale } = useI18n();
  const t = getUi(locale);

  return (
    <section aria-labelledby="work-h" className="border-b border-brand/20 surface-mint-sweep">
      <div className={cn("container-site", standalone ? "py-10 md:py-14" : "section-y")}>
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            id="work-h"
            eyebrow={t.sections.bento.eyebrow}
            title={t.sections.bento.title}
          />
          {!standalone && (
            <Button asChild variant="outline">
              <Link to="/what-we-do">
                {t.sections.bento.cta} <ArrowIcon />
              </Link>
            </Button>
          )}
        </div>
        <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-12 lg:gap-5">
          <CauseCard
            id="food"
            className="lg:col-span-7 lg:min-h-[34rem]"
            sizes="(max-width: 767px) 92vw, (max-width: 1023px) 48vw, (max-width: 1440px) 55vw, 760px"
          />
          <CauseCard
            id="women"
            variant="green"
            className="lg:col-span-5"
            sizes="(max-width: 767px) 84vw, (max-width: 1023px) 42vw, (max-width: 1440px) 38vw, 500px"
          />
          <CauseCard
            id="cow"
            className="lg:col-span-5 lg:min-h-[30rem]"
            sizes="(max-width: 767px) 92vw, (max-width: 1023px) 48vw, (max-width: 1440px) 40vw, 540px"
          />
          <CauseCard
            id="nature"
            className="lg:col-span-7 lg:min-h-[30rem]"
            sizes="(max-width: 767px) 92vw, (max-width: 1023px) 48vw, (max-width: 1440px) 55vw, 760px"
          />
        </div>
      </div>
    </section>
  );
}

/* ---------- Impact (qualitative: no verified figures yet) ---------- */
export function ImpactSection() {
  const { locale } = useI18n();
  const t = getUi(locale);
  const photos = getPhotos(locale);
  const icons = [Wheat, Home, Stethoscope, Sprout] as const;

  return (
    <section aria-labelledby="impact-h" className="surface-ink-emerald text-background">
      <div className="container-site section-y grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p data-reveal className="eyebrow mb-4 text-brand">
            {t.sections.impact.eyebrow}
          </p>
          <h2 id="impact-h" data-reveal className="text-h2 text-balance">
            {t.sections.impact.title}
          </h2>
          <p data-reveal className="mt-6 text-lg leading-relaxed text-background/80">
            {t.sections.impact.body}
          </p>
          <div data-reveal="mask" className="mt-8 aspect-[16/10] overflow-hidden rounded-[1.5rem]">
            <Img
              photo={photos.foodCommunity}
              sizes="(max-width: 1023px) 92vw, (max-width: 1440px) 40vw, 540px"
            />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div className="aspect-[4/3] overflow-hidden rounded-2xl">
              <Img
                photo={photos.foodServing}
                sizes="(max-width: 1023px) 46vw, (max-width: 1440px) 20vw, 265px"
              />
            </div>
            <div className="aspect-[4/3] overflow-hidden rounded-2xl">
              <Img
                photo={photos.foodChildMeal}
                sizes="(max-width: 1023px) 46vw, (max-width: 1440px) 20vw, 265px"
              />
            </div>
          </div>
        </div>
        <ul className="grid gap-px self-end overflow-hidden rounded-[1.5rem] bg-background/15 sm:grid-cols-2 lg:col-span-7">
          {t.sections.impact.items.map((it, i) => {
            const Icon = icons[i] ?? Wheat;
            return (
              <li
                key={it.title}
                data-reveal
                style={{ ["--reveal-delay" as string]: `${i * 80}ms` }}
                className="flex flex-col gap-10 bg-brand-ink p-8"
              >
                <Icon aria-hidden className="size-9 fill-brand/20 text-brand" />
                <div>
                  <h3 className="font-display text-2xl font-extrabold">{it.title}</h3>
                  <p className="mt-2 text-background/75">{it.text}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ---------- Women ---------- */
export function WomenSection() {
  const { locale } = useI18n();
  const t = getUi(locale);
  const photos = getPhotos(locale);
  const pillarIcons = [GraduationCap, Wrench, Megaphone, Briefcase] as const;

  return (
    <section aria-labelledby="women-h" className="border-b border-brand/20 surface-daylight-green">
      <div className="container-site section-y grid gap-12 lg:grid-cols-12 lg:items-center">
        <div className="space-y-4 lg:col-span-6">
          <div className="relative">
            <div
              data-reveal="mask"
              className="aspect-[4/3] overflow-hidden rounded-[1.75rem] border-2 border-background/80 shadow-[0_20px_50px_-16px_oklch(0.32_0.1_150/0.25)]"
            >
              <Img
                photo={photos.womenSupport}
                sizes="(max-width: 1023px) 92vw, (max-width: 1440px) 46vw, 640px"
              />
            </div>
            <p
              data-reveal
              className="mt-3 rounded-[1.25rem] border border-brand-action/20 bg-brand-gradient p-5 font-display text-xl font-extrabold leading-tight text-brand-ink shadow-sm sm:text-2xl lg:absolute lg:-bottom-6 lg:left-6 lg:mt-0 lg:max-w-sm lg:p-6"
            >
              {t.sections.women.badge}
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3 lg:pt-8">
            <div className="aspect-[4/3] overflow-hidden rounded-2xl">
              <Img
                photo={photos.womenRation}
                sizes="(max-width: 640px) 30vw, (max-width: 1023px) 30vw, 190px"
              />
            </div>
            <div className="aspect-[4/3] overflow-hidden rounded-2xl">
              <Img
                photo={photos.womenAid}
                sizes="(max-width: 640px) 30vw, (max-width: 1023px) 30vw, 190px"
              />
            </div>
            <div className="aspect-[4/3] overflow-hidden rounded-2xl">
              <Img
                photo={photos.womenStage}
                sizes="(max-width: 640px) 30vw, (max-width: 1023px) 30vw, 190px"
              />
            </div>
          </div>
        </div>
        <div className="mt-8 lg:col-span-6 lg:mt-0">
          <SectionHeading
            id="women-h"
            eyebrow={t.sections.women.eyebrow}
            title={t.sections.women.title}
            intro={t.sections.women.intro}
          />
          <ul className="mt-10 grid gap-3 sm:grid-cols-2">
            {t.sections.women.pillars.map((p, i) => {
              const Icon = pillarIcons[i] ?? GraduationCap;
              return (
                <li
                  key={p.t}
                  data-reveal
                  style={{ ["--reveal-delay" as string]: `${i * 80}ms` }}
                  className="rounded-[1.25rem] border border-brand/25 card-emerald-frost p-6 shadow-[0_8px_24px_-14px_oklch(0.45_0.12_150/0.2)]"
                >
                  <Icon aria-hidden className="size-8 fill-brand/30 text-brand-action" />
                  <h3 className="mt-6 font-display text-xl font-extrabold">{p.t}</h3>
                  <p className="mt-1 text-muted-foreground">{p.d}</p>
                </li>
              );
            })}
          </ul>
          <Button asChild size="lg" className="mt-8">
            <DonationButton search={{ cause: "women" }}>
              <DonateHeartIcon /> {t.sections.women.cta} <ArrowIcon />
            </DonationButton>
          </Button>
        </div>
      </div>
    </section>
  );
}

/* ---------- Nature & Cow ---------- */
export function NatureSection() {
  const { locale } = useI18n();
  const t = getUi(locale);
  const photos = getPhotos(locale);
  const actIcons = [Sprout, Trash2, Lightbulb] as const;

  return (
    <section aria-labelledby="nature-h" className="border-b border-brand/20 surface-mint-sweep">
      <div className="container-site section-y">
        <div className="relative overflow-hidden rounded-[2rem] border-2 border-background/80 shadow-[0_20px_50px_-16px_oklch(0.32_0.1_150/0.22)]">
          <div className="aspect-[16/10] sm:aspect-[16/9] lg:aspect-[21/9]">
            <Img photo={photos.natureCare} sizes="(max-width: 1440px) 94vw, 1312px" />
          </div>
          {photos.natureCare.illustrative && <IllustrativeTag />}
        </div>
        <div className="mt-10 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <SectionHeading
              id="nature-h"
              eyebrow={t.sections.nature.eyebrow}
              title={t.sections.nature.title}
            />
          </div>
          <div className="lg:col-span-6">
            <p data-reveal className="text-lg leading-relaxed text-brand-ink/85">
              {t.sections.nature.body}
            </p>
            <ul className="mt-6 divide-y divide-brand/20 rounded-[1.5rem] border border-brand/25 card-emerald-frost px-6">
              {t.sections.nature.acts.map((label, i) => {
                const Icon = actIcons[i] ?? Sprout;
                return (
                  <li
                    key={label}
                    data-reveal
                    className="flex items-center gap-4 py-4 font-display text-lg font-bold"
                  >
                    <Icon aria-hidden className="size-6 shrink-0 fill-brand/30 text-brand-action" />
                    {label}
                  </li>
                );
              })}
            </ul>
            <Button asChild size="lg" className="mt-8">
              <DonationButton search={{ cause: "nature" }}>
                <DonateHeartIcon /> {t.sections.nature.cta} <ArrowIcon />
              </DonationButton>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

export function CowSection() {
  const { locale } = useI18n();
  const t = getUi(locale);
  const photos = getPhotos(locale);

  return (
    <section aria-labelledby="cow-h" className="border-b border-brand/20 surface-daylight-green">
      <div className="container-site section-y grid gap-10 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-5 lg:order-2">
          <div
            data-reveal="mask"
            className="relative mx-auto aspect-square max-w-sm overflow-hidden rounded-full border-4 border-background/90 shadow-[0_24px_56px_-16px_oklch(0.32_0.1_150/0.28)] lg:max-w-none"
          >
            <Img
              photo={photos.cowCare}
              sizes="(max-width: 1023px) 384px, (max-width: 1440px) 40vw, 540px"
            />
          </div>
        </div>
        <div className="lg:col-span-7 lg:order-1">
          <p data-reveal className="font-hindi text-2xl font-bold text-brand-action" lang="hi">
            {t.sections.cow.eyebrowHi}
          </p>
          <SectionHeading
            id="cow-h"
            title={t.sections.cow.title}
            intro={t.sections.cow.intro}
            className="mt-2"
          />
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <DonationButton search={{ cause: "cow" }}>
                <DonateHeartIcon /> {t.sections.cow.ctaPrimary} <ArrowIcon />
              </DonationButton>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/contact-us">{t.sections.cow.ctaSecondary}</Link>
            </Button>
          </div>
          <p className="mt-6 text-sm font-medium text-brand-ink/75">{t.sections.cow.note}</p>
        </div>
      </div>
    </section>
  );
}

/* ---------- Food (for What We Do #food) ---------- */
export function FoodSection() {
  const { locale } = useI18n();
  const t = getUi(locale);
  const photos = getPhotos(locale);
  const icons = [Utensils, Truck, Users] as const;

  return (
    <section aria-labelledby="food-h" className="border-b border-brand/20 surface-daylight-green">
      <div className="container-site section-y grid items-center gap-12 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div
            data-reveal="mask"
            className="aspect-[4/3] overflow-hidden rounded-[1.75rem] border border-brand/25 shadow-[0_18px_44px_-18px_oklch(0.35_0.12_150/0.25)]"
          >
            <Img
              photo={photos.foodVan}
              sizes="(max-width: 1023px) 92vw, (max-width: 1440px) 46vw, 640px"
            />
          </div>
        </div>
        <div className="lg:col-span-6">
          <SectionHeading
            id="food-h"
            eyebrow={t.sections.food.eyebrow}
            title={t.sections.food.title}
            intro={t.sections.food.intro}
          />
          <ul className="mt-8 space-y-4">
            {t.sections.food.highlights.map((item, i) => {
              const Icon = icons[i] ?? Utensils;
              return (
                <li
                  key={item.t}
                  data-reveal
                  className="flex items-start gap-4 rounded-2xl border border-brand/25 card-emerald-frost p-4 shadow-[0_10px_26px_-14px_oklch(0.45_0.12_150/0.22)] transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <Icon
                    aria-hidden
                    className="mt-0.5 size-6 shrink-0 fill-brand/30 text-brand-action"
                  />
                  <div>
                    <h3 className="font-display text-lg font-extrabold">{item.t}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{item.d}</p>
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <DonationButton search={{ cause: "food" }}>
                <DonateHeartIcon /> {t.sections.food.ctaPrimary} <ArrowIcon />
              </DonationButton>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/contact-us">{t.sections.food.ctaSecondary}</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Testimonials ---------- */
export function TestimonialSection() {
  const [index, setIndex] = useState(0);
  const { locale, isHindi } = useI18n();
  const t = getUi(locale);
  const testimonials = getTestimonials(locale);
  const total = testimonials.length;
  const current = testimonials[index] ?? testimonials[0];
  if (!current) return null;

  const prev = () => setIndex((i) => (i - 1 + total) % total);
  const next = () => setIndex((i) => (i + 1) % total);

  return (
    <section
      aria-labelledby="testimonials-h"
      aria-roledescription="carousel"
      tabIndex={-1}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") prev();
        if (e.key === "ArrowRight") next();
      }}
      className="border-t border-brand/20 surface-mint-sweep"
    >
      <div className="container-site section-y grid gap-10 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-4">
          <SectionHeading
            id="testimonials-h"
            eyebrow={t.sections.testimonials.eyebrow}
            title={t.sections.testimonials.title}
          />
          <div className="mt-8 flex items-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={prev}
              aria-label={t.sections.testimonials.prevAria}
            >
              <ChevronLeft />
            </Button>
            <Button
              type="button"
              variant="ink"
              size="icon"
              onClick={next}
              aria-label={t.sections.testimonials.nextAria}
            >
              <ChevronRight />
            </Button>
            <div
              className="ml-2 flex gap-1"
              role="group"
              aria-label={t.sections.testimonials.chooseAria}
            >
              {testimonials.map((item, i) => (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={t.sections.testimonials.itemAria(i + 1, item.name)}
                  aria-current={i === index ? "true" : undefined}
                  className="group inline-flex min-h-7 min-w-7 cursor-pointer items-center justify-center rounded-full"
                >
                  <span
                    className={cn(
                      "block h-2.5 rounded-full transition-all",
                      i === index
                        ? "w-8 bg-brand-action"
                        : "w-2.5 bg-border group-hover:bg-foreground/40",
                    )}
                  />
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-8">
          <figure className="rounded-[2rem] border-2 border-brand/30 card-emerald-frost p-8 shadow-[0_18px_48px_-18px_oklch(0.35_0.12_150/0.22)] md:p-12">
            <Quote aria-hidden className="size-10 fill-brand text-brand-ink" />
            <blockquote
              lang={current.lang}
              className={cn(
                "mt-6 text-2xl font-semibold text-foreground md:text-3xl",
                current.lang === "hi" || isHindi
                  ? "font-hindi leading-relaxed tracking-normal"
                  : "font-display leading-snug tracking-tight",
              )}
            >
              “{current.quote}”
            </blockquote>
            <figcaption className="mt-8 flex items-center justify-between border-t pt-6">
              <div>
                <p
                  lang={current.lang}
                  className={cn(
                    "font-display text-lg font-extrabold",
                    current.lang === "hi" && "font-hindi",
                  )}
                >
                  {current.name}
                </p>
                <p
                  lang={current.lang}
                  className={cn(
                    "text-sm text-muted-foreground",
                    current.lang === "hi" && "font-hindi",
                  )}
                >
                  {current.role}
                </p>
              </div>
              <span className="font-display text-sm font-extrabold tabular-nums text-muted-foreground">
                {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
              </span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}

/* ---------- FAQ ---------- */
export function FaqSection() {
  const { locale, isHindi } = useI18n();
  const t = getUi(locale);
  const faqs = getFaqs(locale);

  return (
    <section aria-labelledby="faq-h" className="border-t border-brand/20 surface-daylight-green">
      <div className="container-site section-y grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <SectionHeading
            id="faq-h"
            eyebrow={t.sections.faq.eyebrow}
            title={t.sections.faq.title}
            intro={t.sections.faq.intro}
          />
          <Button asChild variant="outline" className="mt-8">
            <Link to="/contact-us">
              {t.sections.faq.cta} <ArrowIcon />
            </Link>
          </Button>
        </div>
        <div className="lg:col-span-8">
          <Accordion
            type="single"
            collapsible
            className="rounded-[1.75rem] border-2 border-brand/25 card-emerald-frost px-6 shadow-[0_16px_40px_-16px_oklch(0.35_0.12_150/0.18)] md:px-8"
          >
            {faqs.map((item, idx) => (
              <AccordionItem key={item.q} value={`faq-${idx}`} className="last:border-b-0">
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
  );
}

/* ---------- Final CTA ---------- */
export function FinalCTA() {
  const { locale } = useI18n();
  const t = getUi(locale);
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry) setInView(entry.isIntersecting);
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="final-h"
      className="relative overflow-hidden surface-emerald-stage text-brand-ink"
    >
      <svg
        aria-hidden
        viewBox="0 0 200 200"
        className="absolute -right-24 -top-24 size-[32rem] will-change-transform text-brand-ink/10 motion-safe:animate-[spin_60s_linear_infinite]"
        style={inView ? undefined : { animationPlayState: "paused" }}
      >
        <path
          fill="currentColor"
          d="M100 0l12 76 64-44-44 64 68 4-68 4 44 64-64-44-12 76-12-76-64 44 44-64-68-4 68-4-44-64 64 44z"
        />
      </svg>
      <div className="container-site section-y relative">
        <h2 id="final-h" data-reveal className="text-display max-w-5xl text-balance">
          {t.sections.finalCta.title}
        </h2>
        <p data-reveal className="mt-6 max-w-xl text-xl leading-relaxed text-brand-ink/85">
          {t.sections.finalCta.body}
        </p>
        <div data-reveal className="mt-10 flex flex-wrap gap-3">
          <Button asChild size="lg" variant="ink">
            <DonationButton>
              <DonateHeartIcon className="text-brand" /> {t.sections.finalCta.primary} <ArrowIcon />
            </DonationButton>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="border-brand-ink bg-transparent text-brand-ink hover:bg-brand-ink hover:text-brand"
          >
            <Link to="/get-involved">{t.sections.finalCta.secondary}</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
