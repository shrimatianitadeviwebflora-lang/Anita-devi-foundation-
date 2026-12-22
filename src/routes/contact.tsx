import { createFileRoute } from "@tanstack/react-router";
import { useDonationOutcome } from "@/components/donation/DonationProvider";
import { useI18n } from "@/lib/i18n";
import { ContactPage, contactHead, validateContactSearch } from "./contact-us";

export const Route = createFileRoute("/contact")({
  head: contactHead,
  validateSearch: validateContactSearch,
  component: DonationContactPage,
});

function DonationContactPage() {
  const { volunteer } = Route.useSearch();
  const { isHindi } = useI18n();
  const outcome = useDonationOutcome();
  const status = outcome?.status;
  const message =
    status === "cancelled"
      ? ["Payment cancelled.", "भुगतान रद्द किया गया।"]
      : outcome?.timedOut
        ? ["Payment timed out.", "भुगतान का समय समाप्त हो गया।"]
        : ["Payment failed.", "भुगतान विफल हुआ।"];

  return (
    <>
      {(status === "failed" || status === "cancelled") && (
        <div role="status" className="border-b border-brand/20 bg-mint py-5">
          <div className="container-site space-y-1">
            <p className="font-bold">{message[isHindi ? 1 : 0]}</p>
            <p>
              {isHindi
                ? "अगर आपके खाते से पैसे कटे हैं, तो दोबारा भुगतान करने से पहले हमसे संपर्क करें।"
                : "If your account was debited, contact us before trying another payment."}
            </p>
          </div>
        </div>
      )}
      <ContactPage volunteer={volunteer} />
    </>
  );
}
