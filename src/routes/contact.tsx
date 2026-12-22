import { PageBanner } from "@/components/site/PageBanner";
import { useDonationOutcome } from "@/components/donation/DonationProvider";
import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import {
  Utensils,
  HandHeart,
  CalendarHeart,
  ReceiptText,
  MessageCircle,
  CheckCircle2,
  Instagram,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ArrowIcon } from "@/components/site/ArrowLink";
import { FinalCTA } from "@/components/site/Sections";
import { getOrg } from "@/content/site";
import { getUi } from "@/content/ui";
import { useDocumentTitle, useI18n } from "@/lib/i18n";

type ContactInput = {
  name: string;
  phone: string;
  email: string;
  topic: string;
  message: string;
};

export const Route = createFileRoute("/contact")({
  validateSearch: (search: Record<string, unknown>): { volunteer?: boolean } =>
    search["volunteer"] === true ? { volunteer: true } : {},
  head: () => ({
    meta: [
      { title: "Contact Us — Shrimati Anita Devi Foundation" },
      {
        name: "description",
        content:
          "Call +91 95607 72533, email us, or visit our Delhi or Bihar offices for donations, 80G receipts, or volunteering.",
      },
      { property: "og:title", content: "Contact Us — Shrimati Anita Devi Foundation" },
      { property: "og:description", content: "Call, email, or visit our Delhi or Bihar offices." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ContactPage,
});

const topicIcons = [Utensils, HandHeart, CalendarHeart, ReceiptText, MessageCircle];

function TopicLabel({ index, label }: { index: number; label: string }) {
  const Icon = topicIcons[index] ?? MessageCircle;
  return (
    <span className="flex items-center gap-2.5 text-left leading-snug">
      <Icon aria-hidden className="size-5 shrink-0 text-brand-action" />
      {label}
    </span>
  );
}

const sectionTitle =
  "font-display text-[1.75rem] leading-tight font-extrabold text-brand-ink sm:text-3xl";
const contactLabel =
  "font-display text-lg leading-snug font-extrabold text-brand-action sm:text-xl";
const fieldLabel = "block font-display text-base font-extrabold text-brand-ink";
const fieldStyle =
  "mt-2 w-full scroll-mt-32 rounded-xl border border-brand-ink/25 bg-background px-4 text-base md:text-base font-medium text-brand-ink shadow-none placeholder:font-normal focus-visible:outline-hidden focus-visible:border-brand-action focus-visible:ring-2 focus-visible:ring-brand-action/25 aria-invalid:border-destructive";

function ContactPage() {
  const { locale, isHindi } = useI18n();
  const { volunteer } = Route.useSearch();
  const ui = getUi(locale);
  const t = ui.contact;
  const org = getOrg(locale);
  useDocumentTitle(t.pageTitle, t.pageDesc);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [topicIndex, setTopicIndex] = useState(volunteer ? 1 : 0);
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Partial<Record<keyof ContactInput, string>>>({});
  const [submitted, setSubmitted] = useState<ContactInput | null>(null);

  const selectedTopic = t.topics[topicIndex] ?? t.topics[0] ?? "";
  const whatsappNumber = org.phone.replace(/\D/g, "");

  const clearError = (field: keyof ContactInput) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const buildWhatsappHref = (data: ContactInput) =>
    `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(t.mailBody(data))}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const contactSchema = z.object({
      name: z.string().trim().min(2, t.validation.nameMin).max(80),
      phone: z
        .string()
        .trim()
        .transform((v) => v.replace(/[\s-]+/g, ""))
        .refine((v) => /^(\+?91)?[6-9]\d{9}$/.test(v), t.validation.phoneInvalid),
      email: z
        .string()
        .trim()
        .refine(
          (v) => v === "" || z.string().email().safeParse(v).success,
          t.validation.emailInvalid,
        )
        .max(120),
      topic: z.string().trim().min(1),
      message: z.string().trim().min(10, t.validation.messageMin).max(1500),
    });

    const res = contactSchema.safeParse({ name, phone, email, topic: selectedTopic, message });
    if (!res.success) {
      const next: Partial<Record<keyof ContactInput, string>> = {};
      for (const issue of res.error.issues) {
        const key = issue.path[0] as keyof ContactInput | undefined;
        if (key && !next[key]) next[key] = issue.message;
      }
      setErrors(next);
      const form = e.currentTarget;
      requestAnimationFrame(() =>
        form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(),
      );
      return;
    }
    setErrors({});
    setSubmitted(res.data);
    if (typeof window !== "undefined") {
      window.open(buildWhatsappHref(res.data), "_blank", "noopener,noreferrer");
    }
  };

  const whatsappHref = submitted ? buildWhatsappHref(submitted) : "#";
  const mailtoHref = submitted
    ? `mailto:${org.email}?subject=${encodeURIComponent(
        t.mailSubject(submitted.topic, submitted.name),
      )}&body=${encodeURIComponent(t.mailBody(submitted))}`
    : "#";

  return (
    <>
      <PageBanner page="contact" />
      <DonationPaymentNotice />
      <section className="border-b border-brand/20 surface-sage-mist">
        <div className="container-site pt-9 pb-16 md:pt-12">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
            <div className="min-w-0 lg:col-span-5">
              <h2 className={sectionTitle}>{t.title}</h2>

              <ul className="mt-5 space-y-4">
                <li className="rounded-2xl border border-brand/25 card-emerald-frost p-4 shadow-[0_12px_28px_-14px_oklch(0.45_0.12_150/0.2)] sm:p-5">
                  <div className="flex items-start gap-3">
                    <Phone
                      aria-hidden
                      className="size-10 shrink-0 rounded-full bg-brand p-2.5 text-brand-ink"
                    />
                    <div className="min-w-0">
                      <h3 className={contactLabel}>{t.phoneLabel}</h3>
                      <a
                        href={org.phoneHref}
                        className="mt-1 inline-block font-display text-xl font-extrabold hover:underline"
                      >
                        {org.phone}
                      </a>
                    </div>
                  </div>
                </li>
                <li className="rounded-2xl border border-brand/25 card-emerald-frost p-4 shadow-[0_12px_28px_-14px_oklch(0.45_0.12_150/0.2)] sm:p-5">
                  <div className="flex items-start gap-3">
                    <Mail
                      aria-hidden
                      className="size-10 shrink-0 rounded-full bg-brand p-2.5 text-brand-ink"
                    />
                    <div className="min-w-0">
                      <h3 className={contactLabel}>{t.emailLabel}</h3>
                      <a
                        href={`mailto:${org.email}`}
                        className="mt-1 inline-block [overflow-wrap:anywhere] font-display text-[0.9375rem] sm:text-lg font-extrabold hover:underline"
                      >
                        {org.email
                          .split("@")[0]
                          ?.split(".")
                          .map((part, index) => (
                            <span key={index}>
                              {index > 0 && (
                                <>
                                  .<wbr />
                                </>
                              )}
                              {part}
                            </span>
                          ))}
                        <wbr />@{org.email.split("@")[1]}
                      </a>
                    </div>
                  </div>
                </li>
                <li className="rounded-2xl border border-brand/25 card-emerald-frost p-4 shadow-[0_12px_28px_-14px_oklch(0.45_0.12_150/0.2)] sm:p-5">
                  <div className="flex items-start gap-3">
                    <MapPin
                      aria-hidden
                      className="size-10 shrink-0 rounded-full bg-brand p-2.5 text-brand-ink"
                    />
                    <div className="space-y-3">
                      <div>
                        <h3 className={contactLabel}>{t.officeLabel}</h3>
                        <p className="mt-1.5 font-medium leading-relaxed text-brand-ink">
                          {org.address}
                        </p>
                      </div>
                      <div className="border-t pt-3">
                        <h3 className={contactLabel}>{ui.footer.branchLabel}</h3>
                        <p className="mt-1.5 font-medium leading-relaxed text-brand-ink">
                          {org.branchAddress}
                        </p>
                      </div>
                    </div>
                  </div>
                </li>
                <li className="rounded-2xl border border-brand/25 card-emerald-frost p-4 shadow-[0_12px_28px_-14px_oklch(0.45_0.12_150/0.2)] sm:p-5">
                  <div className="flex items-start gap-3">
                    <Instagram
                      aria-hidden
                      className="size-10 shrink-0 rounded-full bg-brand p-2.5 text-brand-ink"
                    />
                    <div className="min-w-0">
                      <h3 className={contactLabel}>{t.updatesLabel}</h3>
                      <a
                        href={org.instagram}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-1 inline-block [overflow-wrap:anywhere] font-display text-lg font-extrabold hover:underline"
                      >
                        @shrimati_
                        <wbr />
                        anitadevi_
                        <wbr />
                        foundation
                      </a>
                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-base font-bold">
                        <a
                          href={org.facebook}
                          target="_blank"
                          rel="noreferrer"
                          className="text-brand-action hover:underline"
                        >
                          Facebook
                        </a>
                        <a
                          href={org.youtube}
                          target="_blank"
                          rel="noreferrer"
                          className="text-brand-action hover:underline"
                        >
                          YouTube
                        </a>
                      </div>
                    </div>
                  </div>
                </li>
              </ul>
            </div>

            <div className="min-w-0 rounded-3xl border border-brand/30 card-mint-elevated p-5 shadow-[0_18px_38px_-18px_oklch(0.45_0.14_150/0.25)] sm:p-8 lg:col-span-7">
              {!submitted ? (
                <form
                  id="enquiry"
                  style={{ scrollMarginTop: "7rem" }}
                  onSubmit={handleSubmit}
                  noValidate
                  className="space-y-5"
                >
                  <div>
                    <h2 className={sectionTitle}>{t.formTitle}</h2>
                    <p className="mt-2 text-base font-medium leading-relaxed text-brand-ink/80">
                      {t.formSubtitle}
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-name" className={fieldLabel}>
                        {t.nameLabel} <span className="text-destructive">*</span>
                      </label>
                      <Input
                        id="contact-name"
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          clearError("name");
                        }}
                        placeholder={t.namePlaceholder}
                        autoComplete="name"
                        className={`${fieldStyle} h-12`}
                        required
                        aria-describedby={errors.name ? "contact-name-error" : undefined}
                        aria-invalid={Boolean(errors.name)}
                      />
                      {errors.name && (
                        <p
                          id="contact-name-error"
                          className="mt-1.5 text-sm font-bold text-destructive"
                        >
                          {errors.name}
                        </p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="contact-phone" className={fieldLabel}>
                        {t.phoneInputLabel} <span className="text-destructive">*</span>
                      </label>
                      <Input
                        id="contact-phone"
                        type="tel"
                        inputMode="tel"
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          clearError("phone");
                        }}
                        placeholder={t.phoneInputPlaceholder}
                        autoComplete="tel"
                        className={`${fieldStyle} h-12`}
                        required
                        aria-describedby={errors.phone ? "contact-phone-error" : undefined}
                        aria-invalid={Boolean(errors.phone)}
                      />
                      {errors.phone && (
                        <p
                          id="contact-phone-error"
                          className="mt-1.5 text-sm font-bold text-destructive"
                        >
                          {errors.phone}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-email" className={fieldLabel}>
                        {t.emailInputLabel}{" "}
                        <span className="text-xs font-semibold text-muted-foreground">
                          {t.optionalLabel}
                        </span>
                      </label>
                      <Input
                        id="contact-email"
                        type="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          clearError("email");
                        }}
                        placeholder={t.emailPlaceholder}
                        autoComplete="email"
                        className={`${fieldStyle} h-12`}
                        aria-describedby={errors.email ? "contact-email-error" : undefined}
                        aria-invalid={Boolean(errors.email)}
                      />
                      {errors.email && (
                        <p
                          id="contact-email-error"
                          className="mt-1.5 text-sm font-bold text-destructive"
                        >
                          {errors.email}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="contact-topic" className={fieldLabel}>
                        {t.topicLabel}
                      </label>
                      <Select
                        value={String(topicIndex)}
                        onValueChange={(value) => setTopicIndex(Number(value))}
                      >
                        <SelectTrigger
                          id="contact-topic"
                          className="mt-2 h-auto min-h-12 gap-2 whitespace-normal rounded-xl border-brand-ink/25 bg-background px-3 text-base font-semibold text-brand-ink shadow-none hover:border-brand-action focus:ring-2 focus:ring-brand-action/30 data-[state=open]:border-brand-action [&>span]:line-clamp-none [&>svg]:size-5 [&>svg]:shrink-0 [&>svg]:text-brand-action [&>svg]:opacity-100 data-[state=open]:[&>svg]:rotate-180"
                        >
                          <SelectValue>
                            <TopicLabel index={topicIndex} label={selectedTopic} />
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent
                          sideOffset={4}
                          collisionPadding={{ top: 92, bottom: 12, left: 12, right: 12 }}
                          className="z-[80] w-(--radix-select-trigger-width) rounded-2xl border-brand-action/25 bg-background shadow-lg shadow-brand-ink/10"
                        >
                          {t.topics.map((topic, index) => (
                            <SelectItem
                              key={topic}
                              value={String(index)}
                              textValue={topic}
                              className="min-h-12 cursor-pointer rounded-xl py-2.5 pl-2 pr-9 text-[0.9375rem] font-semibold text-brand-ink focus:bg-mint focus:text-brand-ink focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-action data-[state=checked]:bg-brand/15 data-[state=checked]:font-bold [&_.lucide-check]:text-brand-action"
                            >
                              <TopicLabel index={index} label={topic} />
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-message" className={fieldLabel}>
                      {t.messageLabel} <span className="text-destructive">*</span>
                    </label>
                    <Textarea
                      id="contact-message"
                      value={message}
                      onChange={(e) => {
                        setMessage(e.target.value);
                        clearError("message");
                      }}
                      placeholder={t.messagePlaceholder}
                      rows={5}
                      className={`${fieldStyle} py-3 leading-relaxed`}
                      maxLength={1500}
                      required
                      aria-describedby={errors.message ? "contact-message-error" : undefined}
                      aria-invalid={Boolean(errors.message)}
                    />
                    {errors.message && (
                      <p
                        id="contact-message-error"
                        className="mt-1.5 text-sm font-bold text-destructive"
                      >
                        {errors.message}
                      </p>
                    )}
                  </div>

                  <Button
                    type="submit"
                    size="lg"
                    className="w-full text-base font-extrabold sm:w-auto"
                  >
                    <MessageCircle aria-hidden /> {t.submitBtn} <ArrowIcon />
                  </Button>
                </form>
              ) : (
                <div className="space-y-5 rounded-2xl bg-mint p-6 sm:p-8">
                  <CheckCircle2 aria-hidden className="size-10 text-brand-action" />
                  <h2 className="font-display text-2xl font-extrabold text-brand-ink">
                    {t.readyTitle}
                  </h2>
                  <p className="text-sm leading-relaxed text-brand-ink/85">
                    {t.readyBodyBeforeName} <strong>{submitted.name}</strong>
                    {isHindi ? "।" : "."} {t.readyBodyMiddle}{" "}
                    <a href={org.phoneHref} className="font-semibold underline">
                      {org.phone}
                    </a>{" "}
                    {t.readyBodyAfterPhone}
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <Button asChild size="lg">
                      <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
                        <MessageCircle aria-hidden /> {t.sendWhatsappBtn} <ArrowIcon />
                      </a>
                    </Button>
                    <Button asChild size="lg" variant="outline">
                      <a href={mailtoHref}>
                        <Mail aria-hidden /> {t.sendEmailBtn}
                      </a>
                    </Button>
                    <Button
                      type="button"
                      size="lg"
                      variant="outline"
                      onClick={() => {
                        setSubmitted(null);
                        setMessage("");
                      }}
                    >
                      {t.anotherBtn}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <FinalCTA />
    </>
  );
}

function DonationPaymentNotice() {
  const { isHindi } = useI18n();
  const outcome = useDonationOutcome();
  if (outcome?.status !== "failed" && outcome?.status !== "cancelled") return null;

  const message =
    outcome.status === "cancelled"
      ? ["Payment cancelled.", "भुगतान रद्द किया गया।"]
      : outcome.timedOut
        ? ["Payment timed out.", "भुगतान का समय समाप्त हो गया।"]
        : ["Payment failed.", "भुगतान विफल हुआ।"];

  return (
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
  );
}
