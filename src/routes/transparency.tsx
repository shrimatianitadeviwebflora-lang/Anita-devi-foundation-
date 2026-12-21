import { DonationButton } from "@/components/donation/DonationProvider";
import { GiftQrFrame } from "@/components/site/GiftQrFrame";
import { PageBanner } from "@/components/site/PageBanner";
import { createFileRoute, Link } from "@tanstack/react-router";
import { BentoCardsGrid, BoldMarquee } from "@/components/site/PageShowcase";
import { SectionHeading } from "@/components/site/SectionHeading";
import { FoundationDocuments } from "@/components/site/FoundationDocuments";
import { Img, FinalCTA } from "@/components/site/Sections";
import { ArrowIcon } from "@/components/site/ArrowLink";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { getOrg, getPhotos } from "@/content/site";
import { getUi } from "@/content/ui";
import { useDocumentTitle, useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/transparency")({
  head: () => ({
    meta: [
      { title: "Transparency & Bank Details — Shrimati Anita Devi Foundation" },
      {
        name: "description",
        content:
          "Check our NGO registration (BR/2022/055854), PAN (ABHCS6171P), 80G tax receipt details, and official bank account.",
      },
      {
        property: "og:title",
        content: "Transparency & Bank Details — Shrimati Anita Devi Foundation",
      },
      {
        property: "og:description",
        content: "Official NGO registration, PAN, 80G details, and foundation bank account.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TransparencyPage,
});

function TransparencyPage() {
  const { locale, isHindi } = useI18n();
  const ui = getUi(locale);
  const t = ui.transparency;
  const deep = ui.deepShowcase;
  const org = getOrg(locale);
  const photos = getPhotos(locale);
  useDocumentTitle(t.pageTitle, t.pageDesc);

  const governanceBento = deep.governanceBento.map((item, idx) => ({
    id: `trans-gov-${idx}`,
    eyebrow: item.eyebrow,
    title: item.title,
    body: item.body,
    tone: idx === 0 ? ("ink" as const) : idx === 1 ? ("mint" as const) : ("default" as const),
    span: idx === 0 || idx === 3 ? ("wide" as const) : ("narrow" as const),
  }));

  const bankEntries: [string, string][] = [
    [t.fields.accountName, org.bank.accountName],
    [t.fields.accountNumber, org.bank.accountNumber],
    [t.fields.ifsc, org.bank.ifsc],
    [t.fields.branch, org.bank.branch],
    [t.fields.customerId, org.bank.customerId],
  ];

  return (
    <>
      <PageBanner page="transparency" />
      <FoundationDocuments />
      <section className="border-b border-brand/15 surface-sage-mist">
        <div className="container-site section-y">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            <div className="min-w-0 lg:col-span-8">
              <h2 className="text-h2">{t.title}</h2>
              <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
                {t.introBeforeEmail}{" "}
                <a
                  href={`mailto:${org.email}`}
                  className="font-semibold text-brand-action underline break-all"
                >
                  {org.email}
                </a>{" "}
                {t.introAfterEmail}
              </p>
              <dl className="mt-8 grid gap-4 sm:grid-cols-2">
                {bankEntries.map(([k, v]) => (
                  <div
                    key={k}
                    className="min-w-0 rounded-2xl border border-brand/25 card-emerald-frost p-6 shadow-[0_12px_26px_-14px_oklch(0.45_0.12_150/0.2)]"
                  >
                    <dt className="eyebrow text-muted-foreground">{k}</dt>
                    <dd className="mt-2 font-display text-xl font-extrabold break-words">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg">
                  <DonationButton>
                    {t.donateCta} <ArrowIcon />
                  </DonationButton>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link to="/contact-us">{t.docsCta}</Link>
                </Button>
              </div>
            </div>

            <div className="min-w-0 rounded-[1.75rem] border border-brand/30 card-mint-elevated p-6 shadow-[0_14px_32px_-16px_oklch(0.45_0.14_150/0.22)] lg:col-span-4">
              <p className="eyebrow text-brand-action">{t.qrEyebrow}</p>
              <GiftQrFrame className="mt-4">
                <Img photo={photos.upiQr} sizes="(min-width:1024px) 360px, 100vw" />
              </GiftQrFrame>
            </div>
          </div>
        </div>
      </section>
      <BoldMarquee
        items={deep.governanceBento.map((item) => item.title)}
        ariaLabel={deep.governanceBentoTitle}
      />
      <section
        aria-labelledby="trans-gov-h"
        className="border-t border-brand/20 surface-daylight-green"
      >
        <div className="container-site section-y space-y-10">
          <SectionHeading id="trans-gov-h" title={deep.governanceBentoTitle} />
          <BentoCardsGrid items={governanceBento} />
        </div>
      </section>
      <section
        aria-labelledby="trans-faq-h"
        className="border-t border-brand/20 surface-mint-sweep"
      >
        <div className="container-site section-y grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading
              id="trans-faq-h"
              eyebrow={deep.transparencyFaqsEyebrow}
              title={deep.transparencyFaqsTitle}
              className={cn(
                "[&_h2]:max-w-[16ch] [&_h2]:text-[clamp(1.75rem,1rem+2.2vw,3.1rem)] [&_h2]:text-balance",
                isHindi ? "[&_h2]:leading-[1.24]" : "[&_h2]:leading-[1.12]",
              )}
            />
          </div>
          <div className="lg:col-span-7">
            <Accordion
              type="single"
              collapsible
              className="rounded-[1.75rem] border border-brand/25 card-emerald-frost px-6 shadow-[0_14px_34px_-16px_oklch(0.45_0.12_150/0.2)] md:px-8"
            >
              {deep.transparencyFaqs.map((item, idx) => (
                <AccordionItem key={item.q} value={`trans-faq-${idx}`} className="last:border-b-0">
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
      <FinalCTA />
    </>
  );
}
