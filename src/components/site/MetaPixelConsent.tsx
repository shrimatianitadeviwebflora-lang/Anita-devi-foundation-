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
        className="inline-flex min-h-9 cursor-pointer items-center text-background/80 hover:text-brand focus-visible:outline-brand focus-visible:underline"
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
              ? "आपकी अनुमति से, हम Meta Pixel और सर्वर के माध्यम से पेज विज़िट, चेकआउट और पुष्टि किए गए दान की राशि Meta से साझा करते हैं। दान मिलान के लिए ईमेल और मोबाइल नंबर के हैश तथा ब्राउज़र/IP जानकारी भी साझा होती है। आप फ़ुटर से अनुमति वापस ले सकते हैं।"
              : "With your permission, Meta Pixel and our server share page visits, checkout starts and verified donation amounts with Meta. Hashed email and mobile numbers, plus browser/IP information, help match donations. You can withdraw permission in the footer."}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => choose("denied")}>
              {isHindi ? "अस्वीकार करें" : "Decline"}
            </Button>
            <Button onClick={() => choose("granted")}>
              {isHindi ? "अनुमति दें" : "Allow ad measurement"}
            </Button>
          </div>
        </aside>
      )}
    </>
  );
}
