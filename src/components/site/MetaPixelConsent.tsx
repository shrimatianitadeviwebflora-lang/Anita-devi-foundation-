import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { metaConsentKey, saveMetaConsent, syncMetaPixel } from "@/components/donation/meta-pixel";

export function MetaPixelConsent() {
  const { isHindi } = useI18n();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    syncMetaPixel();
    function update(event: StorageEvent) {
      if (event.key !== metaConsentKey && event.key !== null) return;
      syncMetaPixel();
    }
    window.addEventListener("storage", update);
    return () => window.removeEventListener("storage", update);
  }, []);

  function choose(choice: "granted" | "denied") {
    saveMetaConsent(choice);
    setOpen(false);
  }

  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={open ? "ad-measurement-settings" : undefined}
        className="inline-flex min-h-11 cursor-pointer items-center font-semibold text-brand-action underline underline-offset-2 focus-visible:outline-brand"
        onClick={() => setOpen(!open)}
      >
        {isHindi ? "विज्ञापन मापन सेटिंग्स" : "Ad measurement settings"}
      </button>
      {open && (
        <aside
          id="ad-measurement-settings"
          aria-label={isHindi ? "विज्ञापन मापन" : "Ad measurement"}
          className="fixed inset-x-3 bottom-[max(.75rem,env(safe-area-inset-bottom))] z-[60] max-w-md space-y-3 rounded-2xl border border-brand/25 bg-background p-4 text-sm text-brand-ink shadow-xl sm:right-auto sm:left-5"
        >
          <p>
            {isHindi
              ? "/donate पर विज्ञापन मापन अपने आप शुरू होता है, जब तक आप इसे बंद न करें। Meta Pixel और हमारा सर्वर पेज विज़िट, चेकआउट, पुष्टि किए गए दान की राशि तथा ब्राउज़र/IP जानकारी Meta से साझा करते हैं। दानकर्ता का ईमेल या मोबाइल नंबर, उनके हैश सहित, नहीं भेजा जाता। यहाँ से मापन बंद या दोबारा चालू कर सकते हैं। आपकी पिछली अस्वीकृति का सम्मान किया जाता है।"
              : "Ad measurement starts automatically on /donate unless you turn it off. Meta Pixel and our server share page visits, checkout starts, verified donation amounts and browser/IP information with Meta. Donor email and phone numbers, including hashes, are not sent. You can turn measurement off or back on here. A previous decline is respected."}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => choose("denied")}>
              {isHindi ? "विज्ञापन मापन बंद करें" : "Turn off ad measurement"}
            </Button>
            <Button onClick={() => choose("granted")}>
              {isHindi ? "विज्ञापन मापन चालू करें" : "Turn on ad measurement"}
            </Button>
          </div>
        </aside>
      )}
    </>
  );
}
