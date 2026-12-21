import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/site/LegalPage";
import { getUi } from "@/content/ui";
import { useDocumentTitle, useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/disclaimers")({
  head: () => ({
    meta: [
      { title: "Disclaimer — Shrimati Anita Devi Foundation" },
      {
        name: "description",
        content: "Important notes about using the Shrimati Anita Devi Foundation website.",
      },
    ],
  }),
  component: DisclaimersRoute,
});

function DisclaimersRoute() {
  const { locale } = useI18n();
  const meta = getUi(locale).routeMeta.disclaimer;
  useDocumentTitle(meta.title, meta.desc);
  return <LegalPage slug="disclaimers" />;
}
