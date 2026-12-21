import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/site/LegalPage";
import { getUi } from "@/content/ui";
import { useDocumentTitle, useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/terms-and-conditions")({
  head: () => ({
    meta: [
      { title: "Terms & Conditions — Shrimati Anita Devi Foundation" },
      {
        name: "description",
        content: "Simple terms for using our website and making a donation.",
      },
    ],
  }),
  component: TermsRoute,
});

function TermsRoute() {
  const { locale } = useI18n();
  const meta = getUi(locale).routeMeta.terms;
  useDocumentTitle(meta.title, meta.desc);
  return <LegalPage slug="terms-and-conditions" />;
}
