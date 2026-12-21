import { PageBanner } from "@/components/site/PageBanner";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AnimatedStoryCardsGrid, ProcessStepsGrid } from "@/components/site/PageShowcase";
import { SectionHeading } from "@/components/site/SectionHeading";
import { Button } from "@/components/ui/button";
import { getUi } from "@/content/ui";
import { useDocumentTitle, useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/get-involved")({
  head: () => ({ meta: [{ title: "Get Involved — Shrimati Anita Devi Foundation" }] }),
  component: GetInvolved,
});

function GetInvolved() {
  const { locale, isHindi } = useI18n();
  const ui = getUi(locale);
  useDocumentTitle(
    ui.sections.finalCta.secondary + " — " + ui.brand.fullName,
    ui.deepShowcase.volunteerJourneysTitle,
  );
  return (
    <>
      <PageBanner page="volunteer" />
      <section
        aria-labelledby="involve-vol-h"
        className="border-b border-brand/15 surface-sage-mist"
      >
        <div className="container-site py-10 space-y-8 md:py-14">
          <div className="flex flex-wrap items-center justify-between gap-5">
            <h2 id="involve-vol-h" className="font-display text-2xl font-extrabold sm:text-3xl">
              {ui.deepShowcase.volunteerJourneysTitle}
            </h2>
            <Button asChild>
              <Link to="/contact-us" search={{ volunteer: true }} hash="enquiry">
                {isHindi ? "स्वयंसेवक बनें" : "Volunteer with us"}
              </Link>
            </Button>
          </div>
          <ProcessStepsGrid items={[...ui.deepShowcase.volunteerJourneys]} />
        </div>
      </section>

      <section
        aria-labelledby="involve-celebrate-h"
        className="border-t border-brand/20 surface-mint-sweep"
      >
        <div className="container-site py-10 space-y-8 md:py-14">
          <SectionHeading id="involve-celebrate-h" title={ui.deepShowcase.celebrationDrivesTitle} />
          <AnimatedStoryCardsGrid
            items={ui.deepShowcase.celebrationDrives.map((c, idx) => ({
              id: `involve-cel-${idx}`,
              eyebrow: c.eyebrow,
              title: c.title,
              body: c.body,
              tone:
                idx === 0
                  ? ("mint" as const)
                  : idx === 3
                    ? ("ink" as const)
                    : ("secondary" as const),
              to: "/donate#donation-form",
              ctaLabel: ui.nav.donateNow,
            }))}
          />
        </div>
      </section>
    </>
  );
}
