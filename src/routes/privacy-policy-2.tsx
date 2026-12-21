import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/site/LegalPage";
import { getUi } from "@/content/ui";
import { useDocumentTitle, useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/privacy-policy-2")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — Shrimati Anita Devi Foundation" },
      {
        name: "description",
        content:
          "How Shrimati Anita Devi Foundation keeps your personal and donation details safe.",
      },
    ],
  }),
  component: PrivacyPolicyRoute,
});

function PrivacyPolicyRoute() {
  const { locale } = useI18n();
  const meta = getUi(locale).routeMeta.privacy;
  useDocumentTitle(meta.title, meta.desc);
  return <LegalPage slug="privacy-policy-2" />;
}
