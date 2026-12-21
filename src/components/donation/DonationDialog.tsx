import { useEffect, useLayoutEffect, useRef, useState, useMemo } from "react";
import { useBlocker, useRouter } from "@tanstack/react-router";
import * as Dialog from "@radix-ui/react-dialog";
import {
  ArrowLeft,
  ArrowRight,
  CalendarHeart,
  Pencil,
  ReceiptIndianRupee,
  ShieldCheck,
  Soup,
  Check,
  Mail,
  Copy,
  HeartHandshake,
  Landmark,
  Sparkles,
  Sprout,
  Users,
  Utensils,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { causeById, getOrg, getPhotos } from "@/content/site";
import { getUi } from "@/content/ui";
import {
  DONATION_CAUSES,
  DONATION_PRESETS,
  isDonationPreset,
  createDonationInputSchema,
  formatINR,
  type DonationInput,
} from "@/lib/donation-rules";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { preloadCheckout, savedSession, startSession } from "./checkout";
import { PaymentStep } from "./PaymentStep";
import { DonationSelect } from "./DonationSelect";
import type { Start } from "./DonationProvider";

type CauseValue = (typeof DONATION_CAUSES)[number];
type WizardStep = 1 | 2 | 3;

const CAUSE_ICONS: Record<CauseValue, typeof Utensils> = {
  food: Soup,
  women: Users,
  cow: HeartHandshake,
  nature: Sprout,
  general: Sparkles,
};

function ToggleTrack() {
  return (
    <span
      aria-hidden
      className="ml-auto h-6 w-11 shrink-0 rounded-full bg-brand-ink/45 p-[3px] transition-colors after:block after:size-[18px] after:rounded-full after:bg-white after:shadow-sm after:transition-transform after:duration-150 peer-checked:bg-brand-action peer-checked:after:translate-x-5 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-action"
    />
  );
}

export default function DonationDialog({ start, close }: { start: Start; close: () => void }) {
  const router = useRouter();
  const [payment, setPayment] = useState(savedSession);
  const [storageError, setStorageError] = useState(false);
  const [discard, setDiscard] = useState(false);
  const [copyError, setCopyError] = useState(false);
  // The portal can mount after the first effect. Subscribe when its node exists.
  const [sheet, setSheet] = useState<HTMLDivElement | null>(null);
  const content = useRef<HTMLFormElement>(null);

  // Some phone keyboards shrink only the visual viewport, leaving fixed actions underneath.
  useLayoutEffect(() => {
    const viewport = window.visualViewport;
    const dialog = sheet;
    if (!dialog) return;
    let frame = 0;
    const resize = () => {
      frame = 0;
      const height = viewport?.height ?? window.innerHeight;
      const zoomed = viewport && viewport.scale !== 1;
      dialog.toggleAttribute("data-compact", !zoomed && height < 480);
      dialog.toggleAttribute("data-keyboard", window.innerHeight - height > 90 && !zoomed);
      dialog.style.setProperty("--sheet-height", (zoomed ? window.innerHeight : height) + "px");
      dialog.style.setProperty("--sheet-top", (zoomed ? 0 : (viewport?.offsetTop ?? 0)) + "px");
      if (
        !zoomed &&
        document.activeElement instanceof HTMLElement &&
        document.activeElement.matches("input:not([type=checkbox]),textarea") &&
        dialog.contains(document.activeElement)
      ) {
        document.activeElement.scrollIntoView({ block: "nearest" });
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(resize);
    };
    resize();
    window.addEventListener("resize", schedule);
    viewport?.addEventListener("resize", schedule);
    viewport?.addEventListener("scroll", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", schedule);
      viewport?.removeEventListener("resize", schedule);
      viewport?.removeEventListener("scroll", schedule);
    };
  }, [sheet]);
  const [utrRef, setUtrRef] = useState("");
  const copyTimer = useRef<number>(0);
  useEffect(() => () => window.clearTimeout(copyTimer.current), []);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const amountRef = useRef<HTMLInputElement>(null);
  const { locale, isHindi } = useI18n();
  const ui = getUi(locale);
  const t = ui.donate;
  const org = getOrg(locale);

  const [step, setStep] = useState<WizardStep>(start.initialStep);
  useEffect(() => {
    if (step === 2 && !payment) preloadCheckout();
  }, [step, payment]);
  const [cause, setCause] = useState<CauseValue>(start.cause);
  const [amountInput, setAmountInput] = useState<string>(String(start.amount));
  const [amountRequired, setAmountRequired] = useState(false);
  const [fullName, setFullName] = useState("");

  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [wantsDedication, setWantsDedication] = useState(false);
  const [occasionIndex, setOccasionIndex] = useState(0);
  const [honoree, setHonoree] = useState("");
  const [wants80g, setWants80g] = useState(false);
  const [pan, setPan] = useState("");
  const [address, setAddress] = useState("");
  const [errors, setErrors] = useState<Partial<Record<keyof DonationInput, string>>>({});
  const bankRef = useRef<HTMLInputElement>(null);
  const errorSummary = useRef<HTMLDivElement>(null);
  const fieldNames = {
    firstName: isHindi ? "पूरा नाम" : "Full name",
    email: isHindi ? "ईमेल पता" : "Email address",
    phone: isHindi ? "मोबाइल नंबर" : "Mobile number",
    pan: t.panLabel,
    address: t.addressLabel,
  };
  const invalidFields = (Object.keys(fieldNames) as (keyof typeof fieldNames)[]).filter(
    (key) => errors[key],
  );

  const tr = (en: string, hi: string) => (isHindi ? hi : en);
  const photos = getPhotos(locale);
  const causePhoto =
    cause === "food" ? photos.foodGirl : cause === "women" ? photos.womenSupport : null;
  const CauseIcon = CAUSE_ICONS[cause];
  const causeSummary = {
    food: tr("Fresh meals for families in need", "ज़रूरतमंद परिवारों के लिए ताज़ा भोजन"),
    women: tr("Education and job skills for women", "महिलाओं के लिए शिक्षा और कौशल"),
    cow: tr("Food, shelter and veterinary care", "गायों के लिए चारा, आश्रय और इलाज"),
    nature: tr("Planting trees and caring for saplings", "पौधारोपण और पौधों की देखभाल"),
    general: tr("Support the most urgent work", "सबसे ज़रूरी कार्यों में सहयोग करें"),
  }[cause];
  const numericAmount = /^\d+$/.test(amountInput) ? Number(amountInput) : 0;
  const schema = useMemo(() => createDonationInputSchema(locale), [locale]);
  const validAmount = schema.shape.amount.safeParse(numericAmount);
  const showAmountError = !validAmount.success && (amountInput !== "" || amountRequired);
  const displayAmount = validAmount.success ? formatINR(numericAmount) : "";
  const selectedOccasion = t.occasions[occasionIndex] ?? t.occasions[0] ?? "";

  const causeOptions = DONATION_CAUSES.map((id) => {
    const title =
      id === "general"
        ? t.generalCauseTitle
        : id === "cow" && !isHindi
          ? "Cow Care (Gau Seva)"
          : (causeById(id, locale)?.title ?? id);
    return { id, title, icon: CAUSE_ICONS[id] };
  });

  const clearError = (field: keyof DonationInput) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopyError(false);
      setCopiedKey(key);
      window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      setCopyError(true);
    }
  };

  const handleContinueStep1 = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validAmount.success) {
      setAmountRequired(true);
      amountRef.current?.focus();
      return;
    }
    setErrors({});
    setStep(2);
  };

  const buildStep2Payload = (
    overrides?: Partial<Record<"firstName" | "email" | "phone" | "pan" | "address", string>>,
  ) => {
    const nameValue = overrides?.firstName ?? fullName;
    const emailValue = overrides?.email ?? email;
    const phoneValue = overrides?.phone ?? phone;
    const panValue = overrides?.pan ?? pan;
    const addressValue = overrides?.address ?? address;
    return {
      cause,
      amount: Number.isFinite(numericAmount) ? numericAmount : 0,
      firstName: nameValue.trim().split(/\s+/)[0],
      lastName: nameValue.trim().split(/\s+/).slice(1).join(" ") || undefined,
      email: emailValue,
      phone: phoneValue,
      wants80g,
      pan: wants80g ? panValue.toUpperCase() : undefined,
      address: wants80g ? addressValue : undefined,
    };
  };

  const getFieldIssue = (
    field: "firstName" | "email" | "phone" | "pan" | "address",
    valueOverride?: string,
  ): string | undefined => {
    const parsed = schema.safeParse(
      buildStep2Payload(valueOverride !== undefined ? { [field]: valueOverride } : undefined),
    );
    if (parsed.success) return undefined;
    return parsed.error.issues.find((issue) => issue.path[0] === field)?.message;
  };

  const validateFieldOnBlur = (field: "firstName" | "email" | "phone" | "pan" | "address") => {
    if ((field === "pan" || field === "address") && !wants80g) return;
    const issue = getFieldIssue(field);
    setErrors((prev) => {
      if (!issue && !prev[field]) return prev;
      const next = { ...prev };
      if (issue) next[field] = issue;
      else delete next[field];
      return next;
    });
  };

  const handleSubmitDetails = (bank = false) => {
    const result = schema.safeParse(buildStep2Payload());
    if (!result.success) {
      const nextErrors: Partial<Record<keyof DonationInput, string>> = {};
      for (const issue of result.error.issues) {
        const key = issue.path[0] as keyof DonationInput | undefined;
        if (key && !nextErrors[key]) nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      const form = content.current;
      requestAnimationFrame(() =>
        (
          errorSummary.current ?? form?.querySelector<HTMLElement>('[aria-invalid="true"]')
        )?.focus(),
      );
      return;
    }

    setErrors({});
    if (bank) {
      setStep(3);
      return;
    }
    try {
      setStorageError(false);
      // Two touch/click events can arrive before React commits the first submission.
      const next = savedSession() ?? startSession({ ...result.data, dedication });
      setPayment((current) => current ?? next);
    } catch {
      setStorageError(true);
    }
  };
  const causeTitle = causeOptions.find((c) => c.id === cause)!.title;
  const dedication = wantsDedication
    ? selectedOccasion + (honoree.trim() ? " (" + honoree.trim() + ")" : "")
    : "";
  const changed = Boolean(
    fullName ||
    email ||
    phone ||
    wants80g ||
    pan ||
    address ||
    wantsDedication ||
    honoree ||
    utrRef ||
    cause !== start.cause ||
    amountInput !== String(start.amount),
  );
  const historyAdded = useRef(false);
  useEffect(() => {
    if (historyAdded.current) return;
    historyAdded.current = true;
    const { history } = router;
    if (!Reflect.get(history.location.state, "donationPopup")) {
      // Keep this route, ad parameters, anchor and scroll position while giving
      // browser Back one entry to dismiss the sheet on a direct landing.
      void router.navigate({
        to: ".",
        search: true,
        hash: true,
        resetScroll: false,
        hashScrollIntoView: false,
        state: (previous) => ({ ...previous, donationPopup: true }),
      });
    }
  }, [router]);
  function dismiss(pop = true) {
    if (pop && Reflect.get(router.history.location.state, "donationPopup"))
      router.history.back({ ignoreBlocker: true });
    close();
    requestAnimationFrame(() => {
      const trigger =
        start.trigger.isConnected && start.trigger !== document.body
          ? start.trigger
          : document.querySelector<HTMLElement>("header button[aria-expanded]");
      trigger?.focus({ preventScroll: true });
    });
  }
  function requestClose() {
    if (discard) {
      setDiscard(false);
      return;
    }
    if (changed) setDiscard(true);
    else dismiss();
  }
  function back() {
    setErrors({});
    setStep(step === 3 ? 2 : 1);
  }
  useBlocker({
    enableBeforeUnload: changed && !payment,
    shouldBlockFn: ({ action }) => {
      if (payment) return false;
      if (action !== "BACK" && action !== "GO") return false;
      if (discard) {
        setDiscard(false);
        return true;
      }
      if (step > 1) {
        back();
        return true;
      }
      if (changed) {
        setDiscard(true);
        return true;
      }
      dismiss(false);
      return false;
    },
  });
  useEffect(() => {
    if (content.current) {
      content.current.scrollTop = 0;
      if (sheet) sheet.scrollTop = 0;
      content.current.focus({ preventScroll: true });
    }
  }, [step, discard, sheet, payment]);
  function revealFields(id: string) {
    requestAnimationFrame(() => {
      const form = content.current;
      const fields = document.getElementById(id);
      if (!form || !fields) return;
      const scroller = sheet?.hasAttribute("data-compact") ? sheet : form;
      const edge = scroller.getBoundingClientRect();
      const section = fields.getBoundingClientRect();
      // Keep the toggle visible when expanding a section taller than the scroll area.
      scroller.scrollTop += Math.max(
        0,
        Math.min(section.bottom - edge.bottom + 12, section.top - edge.top - 52),
      );
    });
  }
  const steps = [tr("Amount", "राशि"), tr("Details", "विवरण"), tr("Payment", "भुगतान")];
  const label = tr("Close", "बंद करें");
  const title = discard
    ? tr("Discard your details?", "जानकारी हटाएँ?")
    : step === 1
      ? tr("Your donation", "आपका दान")
      : step === 2
        ? tr("Your details", "आपकी जानकारी")
        : tr("Bank transfer", "बैंक ट्रांसफर");
  const mail =
    "mailto:" +
    org.email +
    "?subject=" +
    encodeURIComponent("Donation acknowledgement – " + utrRef.trim()) +
    "&body=" +
    encodeURIComponent(
      [
        fullName,
        displayAmount,
        causeTitle,
        dedication,
        "Bank transfer reference: " + utrRef.trim(),
        wants80g ? "Please advise on 80G eligibility." : "",
      ]
        .filter(Boolean)
        .join("\n"),
    );
  const fieldsClass =
    "mt-1.5 min-h-12 rounded-[.75rem] border-brand-ink/20 bg-background px-3.5 text-base shadow-none hover:border-brand-action/65 focus-visible:border-brand-action focus-visible:ring-2 focus-visible:ring-brand-action/20 aria-invalid:border-destructive md:text-base";
  function field(
    key: "firstName" | "email" | "phone" | "pan" | "address",
    caption: string,
    value: string,
    set: (v: string) => void,
    placeholder: string,
    autocomplete: string,
    maxLength: number,
  ) {
    const props = {
      id: "donor-" + key,
      name: key,
      value,
      placeholder,
      autoComplete: autocomplete,
      required: true,
      maxLength,
      className: fieldsClass,
      "aria-invalid": !!errors[key],
      "aria-describedby": errors[key] ? key + "-error" : undefined,
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const nextValue = e.target.value;
        set(nextValue);
        if (errors[key] && !getFieldIssue(key, nextValue)) {
          clearError(key);
        }
      },
      onBlur: () => validateFieldOnBlur(key),
    };
    return (
      <div className="min-w-0">
        <label className="text-sm font-semibold" htmlFor={props.id}>
          {caption}{" "}
          <span aria-hidden className="text-brand-action">
            *
          </span>
        </label>
        {key === "address" ? (
          <Textarea {...props} rows={3} />
        ) : (
          <Input {...props} type={key === "email" ? "email" : key === "phone" ? "tel" : "text"} />
        )}
        {errors[key] && (
          <p className="mt-1 text-sm font-medium text-destructive" id={key + "-error"} role="alert">
            {errors[key]}
          </p>
        )}
      </div>
    );
  }
  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (discard) return;
    if (step === 1) return handleContinueStep1(e);
    if (step === 2) return handleSubmitDetails();
  }
  if (payment)
    return (
      <PaymentStep
        session={payment}
        onClose={() => dismiss()}
        onEdit={(bank = false) => {
          setPayment(null);
          if (bank) handleSubmitDetails(true);
        }}
      />
    );
  const normal = !discard;
  return (
    <Dialog.Root
      open
      modal
      onOpenChange={(open) => {
        if (!open) requestClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[65] bg-brand-ink/65 backdrop-blur-[3px]" />
        <Dialog.Content
          ref={setSheet}
          data-step={discard ? "discard" : step}
          onCloseAutoFocus={(e) => e.preventDefault()}
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            content.current?.focus({ preventScroll: true });
          }}
          className="donation-sheet group/sheet fixed z-[70] mx-auto flex max-w-[32rem] flex-col overflow-hidden bg-background text-brand-ink shadow-2xl outline-none"
        >
          <header className="shrink-0">
            <div className="flex items-center gap-3">
              <img
                alt=""
                src="/favicon.png"
                width="44"
                height="44"
                className="size-10 shrink-0 sm:size-11"
              />
              <div className="min-w-0 flex-1">
                <Dialog.Description className="text-xs font-medium leading-snug text-muted-foreground group-data-[keyboard]/sheet:sr-only group-data-[compact]/sheet:sr-only">
                  {org.name}
                </Dialog.Description>
                <Dialog.Title
                  className={cn(
                    "mt-0.5 font-display text-[clamp(1.3rem,5.7vw,1.65rem)] leading-tight font-extrabold",
                    !isHindi && "tracking-tight",
                  )}
                >
                  {title}
                </Dialog.Title>
              </div>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="bg-secondary hover:bg-mint focus-visible:outline-brand-action"
                // A field error on blur can shift the close button before pointer release.
                onMouseDown={(event) => event.preventDefault()}
                onClick={requestClose}
                aria-label={discard ? tr("Return to form", "फ़ॉर्म पर वापस जाएँ") : label}
              >
                <X aria-hidden className="size-5!" />
              </Button>
            </div>
            {normal && (
              <ol className="donation-progress">
                {steps.map((name, i) => (
                  <li
                    key={name}
                    aria-current={step === i + 1 ? "step" : undefined}
                    className={cn(
                      "flex min-w-0 items-center gap-1.5 text-xs font-semibold min-[390px]:text-[.8125rem]",
                      i < step ? "text-brand-ink" : "text-muted-foreground",
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "grid size-5 shrink-0 place-items-center rounded-full text-xs font-bold",
                        i + 1 === step
                          ? "bg-brand-ink text-white"
                          : i < step
                            ? "bg-brand text-brand-ink"
                            : "bg-secondary text-muted-foreground",
                      )}
                    >
                      {i + 1 < step ? <Check className="size-3.5" /> : i + 1}
                    </span>
                    {name}
                  </li>
                ))}
              </ol>
            )}
          </header>
          <form
            id="donation-step"
            aria-label={normal ? steps[step - 1] : title}
            ref={content}
            tabIndex={-1}
            noValidate
            onSubmit={submit}
            className="min-h-0 min-w-0 overflow-y-auto overscroll-contain outline-none"
          >
            <div key={discard ? "discard" : step} className="donation-fields">
              {discard ? (
                <p>
                  {tr(
                    "Your entries will be cleared. You can go back and keep editing.",
                    "फ़ॉर्म की जानकारी हट जाएगी। आप वापस जाकर बदलाव कर सकते हैं।",
                  )}
                </p>
              ) : step === 1 ? (
                <>
                  <div>
                    <label htmlFor="donation-cause" className="donation-label">
                      {t.causeQuestion}
                    </label>
                    <DonationSelect
                      id="donation-cause"
                      label={t.causeQuestion}
                      value={cause}
                      options={causeOptions}
                      onSelect={(item) => setCause(item.id)}
                    >
                      {causePhoto ? (
                        <img
                          className="donation-thumbnail"
                          alt=""
                          width="64"
                          height="64"
                          sizes="64px"
                          src={causePhoto.src}
                          srcSet={causePhoto.srcSet}
                        />
                      ) : (
                        <span className="donation-thumbnail grid place-items-center">
                          <CauseIcon aria-hidden className="size-7 text-brand-action" />
                        </span>
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="block font-display text-[1.0625rem] font-extrabold leading-tight">
                          {causeTitle}
                        </span>
                        <span className="donation-cause-summary mt-1 block text-[.8125rem] leading-snug text-muted-foreground">
                          {causeSummary}
                        </span>
                      </span>
                    </DonationSelect>
                  </div>
                  <fieldset className="min-w-0">
                    <legend className="donation-label">
                      {tr("Donation amount", "दान की राशि")}
                    </legend>
                    <label htmlFor="custom-amount" className="donation-amount">
                      <span className="sr-only">
                        {tr("Enter your own amount", "अपनी राशि लिखें")}
                      </span>
                      <span aria-hidden className="text-brand-action">
                        ₹
                      </span>
                      <input
                        id="custom-amount"
                        ref={amountRef}
                        inputMode="numeric"
                        enterKeyHint="next"
                        type="text"
                        placeholder="0"
                        value={amountInput}
                        aria-invalid={showAmountError}
                        aria-describedby={showAmountError ? "amount-error" : undefined}
                        onFocus={(event) => event.currentTarget.select()}
                        onChange={(event) => setAmountInput(event.target.value)}
                      />
                      <span
                        aria-hidden
                        className="flex shrink-0 items-center gap-1.5 text-sm font-bold text-brand-action"
                      >
                        <Pencil className="size-4" />
                        <span className="hidden min-[390px]:inline">{t.editBtn}</span>
                      </span>
                    </label>
                    {showAmountError && (
                      <p
                        role="alert"
                        id="amount-error"
                        className="mt-1 text-sm font-semibold text-destructive"
                      >
                        {amountInput && !/^\d+$/.test(amountInput)
                          ? tr(
                              "Enter whole rupees using digits only.",
                              "केवल अंकों में पूरे रुपये लिखें।",
                            )
                          : validAmount.error.issues[0]?.message}
                      </p>
                    )}
                    <div className="donation-presets">
                      {[...DONATION_PRESETS, null].map((value) => {
                        const selected =
                          value === null
                            ? !isDonationPreset(numericAmount)
                            : numericAmount === value;
                        return (
                          <button
                            type="button"
                            key={value ?? "custom"}
                            aria-pressed={selected}
                            className={cn(
                              "flex min-h-11 cursor-pointer items-center justify-center whitespace-nowrap rounded-[.75rem] border font-bold tabular-nums transition-colors focus-visible:outline-brand-action",
                              selected
                                ? "border-brand-ink bg-brand-ink text-white"
                                : "border-brand-ink/20 hover:border-brand-action hover:bg-mint",
                            )}
                            onClick={() => {
                              if (value !== null) {
                                setAmountInput(String(value));
                                return;
                              }
                              setAmountRequired(false);
                              if (!selected) setAmountInput("");
                              amountRef.current?.focus();
                              amountRef.current?.select();
                            }}
                          >
                            {value === null
                              ? ui.sections.quickDonate.customTitle
                              : formatINR(value)}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>
                  <div className="donation-dedication border-t pt-2 [@media(height<35rem)]:pt-0">
                    <label className="flex min-h-11 cursor-pointer items-center gap-2.5">
                      <CalendarHeart aria-hidden className="size-5 shrink-0 text-brand-action" />
                      <span className="text-[.9375rem] font-bold text-brand-ink">
                        {tr("Dedicate this donation", "यह दान समर्पित करें")}
                      </span>
                      <input
                        type="checkbox"
                        checked={wantsDedication}
                        aria-controls={wantsDedication ? "dedication-fields" : undefined}
                        onChange={(e) => {
                          setWantsDedication(e.target.checked);
                          if (e.target.checked) revealFields("dedication-fields");
                        }}
                        className="peer sr-only"
                      />
                      <ToggleTrack />
                    </label>
                    {wantsDedication && (
                      <div id="dedication-fields" className="mt-2 grid gap-3 pb-2">
                        <div>
                          <label htmlFor="donor-occasion" className="text-sm font-bold">
                            {t.occasionLabel}
                          </label>
                          <DonationSelect
                            id="donor-occasion"
                            label={t.occasionLabel}
                            value={String(occasionIndex)}
                            options={t.occasions.map((title, index) => ({
                              id: String(index),
                              title,
                            }))}
                            onSelect={(item) => setOccasionIndex(Number(item.id))}
                          />
                        </div>
                        <div>
                          <label htmlFor="donor-honoree" className="text-sm font-bold">
                            {t.honoreeLabel}
                          </label>
                          <Input
                            id="donor-honoree"
                            maxLength={100}
                            value={honoree}
                            onChange={(e) => setHonoree(e.target.value)}
                            placeholder={t.honoreePlaceholder}
                            className={cn(fieldsClass, "mt-1")}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </>
              ) : step === 2 ? (
                <>
                  {invalidFields.length > 1 && (
                    <div
                      ref={errorSummary}
                      role="alert"
                      tabIndex={-1}
                      className="rounded-[.875rem] border border-destructive/30 bg-destructive/5 px-3 pt-3 text-sm text-destructive"
                    >
                      <p className="font-bold">
                        {tr("Please check these fields", "कृपया इन जानकारियों की जाँच करें")}
                      </p>
                      <div className="flex flex-wrap gap-x-4">
                        {invalidFields.map((key) => (
                          <button
                            key={key}
                            type="button"
                            className="min-h-11 cursor-pointer font-semibold underline underline-offset-2"
                            onClick={() => document.getElementById("donor-" + key)?.focus()}
                          >
                            {fieldNames[key]}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  <p className="text-sm leading-relaxed text-muted-foreground [@media(height<=39rem)]:sr-only">
                    {tr(
                      "Enter your receipt details, then continue to Razorpay.",
                      "रसीद के लिए अपना विवरण भरें। दान करने पर Razorpay खुलेगा।",
                    )}
                  </p>
                  {field(
                    "firstName",
                    fieldNames.firstName,
                    fullName,
                    setFullName,
                    tr("Enter your full name", "अपना पूरा नाम लिखें"),
                    "name",
                    60,
                  )}
                  <div className="donation-contact grid gap-3.5 sm:grid-cols-2">
                    {field(
                      "email",
                      fieldNames.email,
                      email,
                      setEmail,
                      t.emailPlaceholder,
                      "email",
                      120,
                    )}
                    {field(
                      "phone",
                      fieldNames.phone,
                      phone,
                      setPhone,
                      t.phonePlaceholder,
                      "tel",
                      14,
                    )}
                  </div>
                  <label className="flex min-h-12 cursor-pointer items-center gap-3 border-t pt-3 text-[.9375rem] font-bold">
                    <ReceiptIndianRupee aria-hidden className="size-5 shrink-0 text-brand-action" />
                    {t.taxToggleTitle}
                    <input
                      type="checkbox"
                      checked={wants80g}
                      aria-controls={wants80g ? "receipt-fields" : undefined}
                      onChange={(e) => {
                        setWants80g(e.target.checked);
                        if (e.target.checked) revealFields("receipt-fields");
                        clearError("pan");
                        clearError("address");
                      }}
                      className="peer sr-only"
                    />
                    <ToggleTrack />
                  </label>
                  {wants80g && (
                    <div id="receipt-fields" className="space-y-3 rounded-xl bg-mint p-4">
                      <p className="text-sm">{t.taxToggleDesc}</p>
                      {field(
                        "pan",
                        t.panLabel,
                        pan,
                        (v) => setPan(v.toUpperCase()),
                        "ABCDE1234F",
                        "off",
                        10,
                      )}
                      {field(
                        "address",
                        t.addressLabel,
                        address,
                        setAddress,
                        t.addressPlaceholder,
                        "street-address",
                        300,
                      )}
                    </div>
                  )}
                  <div className="flex flex-wrap justify-between gap-x-2 text-[.8125rem] font-semibold text-muted-foreground underline underline-offset-4">
                    {[
                      ["/privacy-policy-2", tr("Privacy policy", "गोपनीयता नीति")],
                      ["/terms-and-conditions", tr("Terms", "नियम और शर्तें")],
                      ["/refund-cancellation", tr("Refund policy", "धनवापसी नीति")],
                    ].map(([href, text]) => (
                      <a
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center"
                        key={href}
                        href={href}
                      >
                        {text}
                      </a>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <div className="rounded-[1rem] bg-mint px-4 pt-2 pb-3 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-lg font-extrabold leading-snug text-brand-ink">
                        {t.step2Title(displayAmount, causeTitle)}
                      </h3>
                      <button
                        className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 font-bold text-brand-action hover:underline"
                        type="button"
                        onClick={() => {
                          setStep(1);
                        }}
                      >
                        <Pencil aria-hidden className="size-4" />
                        {t.editBtn}
                      </button>
                    </div>
                    <p className="break-words">
                      {t.donorLine} {fullName}
                    </p>
                    {dedication && (
                      <p className="break-words">
                        {t.dedicatedPrefix} {dedication}
                      </p>
                    )}
                    {wants80g && (
                      <p>
                        {tr(
                          "80G receipt requested, subject to eligibility.",
                          "80G रसीद का अनुरोध पात्रता के अधीन है।",
                        )}
                      </p>
                    )}
                  </div>
                  <div>
                    <p className="text-sm leading-relaxed">
                      {tr(
                        "Send " +
                          displayAmount +
                          " from your bank, then email the transfer reference (UTR) for manual confirmation.",
                        "अपने बैंक से " +
                          displayAmount +
                          " भेजें। पुष्टि के लिए ट्रांसफर नंबर (UTR) हमें ईमेल करें।",
                      )}
                    </p>
                  </div>
                  <div className="divide-y border-y">
                    {[
                      { key: "name", label: t.bankLabels.name, value: org.bank.accountName },
                      { key: "acc", label: t.bankLabels.acc, value: org.bank.accountNumber },
                      { key: "ifsc", label: t.bankLabels.ifsc, value: org.bank.ifsc },
                      { key: "branch", label: t.bankLabels.branch, value: org.bank.branch },
                    ].map((item) => (
                      <div key={item.key} className="flex items-center justify-between gap-2 py-2">
                        <dl className="min-w-0">
                          <dt className="text-xs font-medium text-muted-foreground">
                            {item.label}
                          </dt>
                          <dd className="mt-0.5 font-display text-[.9375rem] font-extrabold break-words sm:text-base">
                            <span className="select-all tabular-nums">{item.value}</span>
                          </dd>
                        </dl>
                        <button
                          type="button"
                          onClick={() => void handleCopy(item.key, item.value)}
                          aria-label={t.copyAria(item.label)}
                          className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-2 text-[.8125rem] font-semibold text-brand-action hover:bg-mint hover:text-brand-ink"
                        >
                          {copiedKey === item.key ? (
                            <>
                              <Check className="size-3.5 text-brand-action" /> {t.copied}
                            </>
                          ) : (
                            <>
                              <Copy className="size-3.5" /> {t.copy}
                            </>
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                  <span role="status" className="sr-only">
                    {copiedKey && t.copied}
                  </span>
                  {copyError && (
                    <p role="alert">
                      {tr(
                        "Select the bank details to copy them manually.",
                        "बैंक विवरण चुनकर कॉपी करें।",
                      )}
                    </p>
                  )}
                  <label className="block text-sm font-bold">
                    {tr("Bank reference (UTR)", "बैंक संदर्भ (UTR)")}
                    <Input
                      ref={bankRef}
                      autoComplete="off"
                      placeholder={tr(
                        "Enter the reference from your bank",
                        "बैंक से मिला संदर्भ नंबर भरें",
                      )}
                      value={utrRef}
                      maxLength={40}
                      className={cn(fieldsClass, "font-normal")}
                      onChange={(e) => setUtrRef(e.target.value)}
                    />
                  </label>
                </>
              )}
            </div>
          </form>
          <footer className={cn("shrink-0", normal && step > 1 && "border-t")}>
            {normal && step === 2 && storageError && (
              <p className="mb-2 text-sm text-destructive" role="alert">
                {tr(
                  "Allow site storage to recover your payment, or use bank transfer.",
                  "भुगतान की स्थिति सहेजने के लिए साइट स्टोरेज चालू करें या बैंक ट्रांसफर चुनें।",
                )}
              </p>
            )}
            {normal && step === 2 && (
              <div
                aria-live="polite"
                className="mb-3 flex items-center justify-between gap-2 text-sm font-semibold"
              >
                <span>{causeTitle}</span>
                <span className="text-lg tabular-nums">{displayAmount || "—"}</span>
              </div>
            )}
            <div className="flex items-center gap-2">
              {discard ? (
                <>
                  <Button
                    variant="ghost"
                    className="rounded-[.875rem] border"
                    onClick={() => dismiss()}
                  >
                    {tr("Discard", "हटाएँ")}
                  </Button>
                  <Button
                    className="flex-1 rounded-[.875rem] bg-brand bg-none font-extrabold"
                    onClick={() => setDiscard(false)}
                  >
                    {tr("Keep editing", "वापस जाएँ")}
                  </Button>
                </>
              ) : (
                <>
                  {step > 1 && (
                    <Button
                      variant="ghost"
                      onClick={back}
                      aria-label={tr("Back", "पीछे")}
                      className="min-h-13 rounded-[.875rem] border border-border px-3 sm:px-4"
                    >
                      <ArrowLeft aria-hidden />
                      <span className="hidden min-[370px]:inline">{tr("Back", "पीछे")}</span>
                    </Button>
                  )}
                  {step === 3 ? (
                    utrRef.trim() ? (
                      <Button
                        asChild
                        className="min-h-13 min-w-0 flex-1 rounded-[.875rem] bg-brand bg-none px-3 font-extrabold"
                      >
                        <a href={mail}>
                          <Mail aria-hidden />
                          {tr("Email transfer details", "विवरण ईमेल करें")}
                        </a>
                      </Button>
                    ) : (
                      <Button
                        className="min-h-13 min-w-0 flex-1 rounded-[.875rem] bg-brand bg-none px-3 font-extrabold"
                        onClick={() => bankRef.current?.focus()}
                      >
                        {tr("Enter bank reference", "बैंक संदर्भ भरें")}
                      </Button>
                    )
                  ) : (
                    <Button
                      type="submit"
                      form="donation-step"
                      className="min-h-13 min-w-0 flex-1 rounded-[.875rem] bg-brand bg-none px-3 text-base font-extrabold [@media(max-height:600px)]:min-h-12"
                    >
                      {step === 1
                        ? displayAmount
                          ? tr(
                              "Continue with " + displayAmount,
                              displayAmount + " के साथ आगे बढ़ें",
                            )
                          : tr("Continue", "आगे बढ़ें")
                        : tr("Donate " + displayAmount, displayAmount + " दान करें")}
                      {step === 2 ? <ShieldCheck aria-hidden /> : <ArrowRight aria-hidden />}
                    </Button>
                  )}
                </>
              )}
            </div>
            {normal && step === 2 && (
              <button
                type="button"
                onClick={() => handleSubmitDetails(true)}
                className="mt-1 flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 text-sm font-semibold text-brand-action hover:underline"
              >
                <Landmark aria-hidden className="size-4" />
                {tr("Use bank transfer instead", "बैंक ट्रांसफर से दान करें")}
              </button>
            )}
            {normal && step === 1 && (
              <p className="mt-2.5 flex items-center justify-center gap-2 text-center text-[.8125rem] font-medium text-muted-foreground">
                <ShieldCheck aria-hidden className="size-4 shrink-0 text-brand-action" />
                {tr("UPI via Razorpay or bank transfer", "Razorpay से UPI या बैंक ट्रांसफर")}
              </p>
            )}
          </footer>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
