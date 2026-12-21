import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/site/LegalPage";
import { getUi } from "@/content/ui";
import { useDocumentTitle, useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/refund-cancellation")({
  head: () => ({
    meta: [
      { title: "Refund & Cancellation Policy — Shrimati Anita Devi Foundation" },
      {
        name: "description",
        content:
          "Clear rules on donation refunds and cancellations at Shrimati Anita Devi Foundation.",
      },
    ],
  }),
  component: RefundRoute,
});

function RefundRoute() {
  const { locale } = useI18n();
  const meta = getUi(locale).routeMeta.refund;
  useDocumentTitle(meta.title, meta.desc);
  return <LegalPage slug="refund-cancellation" />;
}
