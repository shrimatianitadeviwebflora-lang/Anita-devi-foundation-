import { DonationButton } from "@/components/donation/DonationProvider";
import { warmDialog } from "@/components/donation/dialog-loader";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { Check, IndianRupee } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ArrowIcon } from "@/components/site/ArrowLink";
import { DonateHeartIcon } from "@/components/site/DonateHeartIcon";
import {
  DEFAULT_PRESET,
  type DonationInput,
  DONATION_PRESETS,
  MAX_DONATION_RUPEES,
  MIN_DONATION_RUPEES,
  formatINR,
  isDonationPreset,
} from "@/lib/donation-rules";
import { getUi } from "@/content/ui";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const MAX_PRESET = Math.max(...DONATION_PRESETS);

type QuickDonationFormProps = {
  cause?: DonationInput["cause"];
  initialAmount?: number;
  embedded?: boolean;
};

export function QuickDonationForm({
  cause = "food",
  initialAmount = DEFAULT_PRESET,
  embedded = false,
}: QuickDonationFormProps) {
  const { locale, isHindi } = useI18n();
  const ui = getUi(locale);
  const q = ui.sections.quickDonate;
  const presetsMeta = ui.donate.presets;

  const [amountInput, setAmountInput] = useState(String(initialAmount));
  const inputId = embedded ? "appeal-amount" : "home-quick-amount";
  const inputRef = useRef<HTMLInputElement>(null);

  // Fetch the popup as the amount field approaches the viewport, including on touch screens.
  useEffect(() => {
    const field = inputRef.current;
    if (!field || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        warmDialog();
      },
      { rootMargin: "250px 0px" },
    );
    observer.observe(field);
    return () => observer.disconnect();
  }, []);

  const numericAmount = /^\d+$/.test(amountInput) ? Number(amountInput) : 0;
  const validNumeric = Number.isFinite(numericAmount) && numericAmount > 0 ? numericAmount : 0;
  const customActive = !isDonationPreset(validNumeric);
  const progressRatio = validNumeric <= 0 ? 0 : Math.min(1, validNumeric / MAX_PRESET);
  const progressPercent = Math.round(progressRatio * 100);
  const invalidAmount = validNumeric < MIN_DONATION_RUPEES || validNumeric > MAX_DONATION_RUPEES;
  const showAmountError = invalidAmount && amountInput !== "";
  const formattedLive = validNumeric > 0 ? formatINR(validNumeric) : "₹0";

  const handleCustomTileClick = () => {
    if (!customActive) setAmountInput("");
    inputRef.current?.focus();
    inputRef.current?.select();
  };

  return (
    <div
      data-reveal={embedded ? undefined : true}
      className={
        embedded
          ? "appeal-form card-emerald-frost"
          : "home-donate-card mx-auto max-w-2xl rounded-3xl border-2 border-background card-emerald-frost lg:max-w-5xl lg:rounded-[2rem] shadow-[0_24px_60px_-16px_oklch(0.24_0.06_150/0.32)] lg:px-11 lg:py-6"
      }
    >
      {!embedded && (
        <div className="mx-auto max-w-2xl text-center">
          <h2
            id="home-donate-h"
            className={cn(
              "font-display text-[clamp(1.25rem,6.4vw,1.75rem)] font-extrabold text-balance text-brand-ink @4xl/quick:text-[2.8rem]",
              isHindi ? "leading-[1.2] tracking-normal" : "leading-[1.06] tracking-[-0.03em]",
            )}
          >
            {q.title}
          </h2>
          <p className="mt-2 hidden font-display text-lg font-bold text-brand-action @4xl/quick:block">
            {q.subtitle}
          </p>
          <p className="home-donate-hint mx-auto mt-1 max-w-xl text-sm leading-snug text-muted-foreground @4xl/quick:mt-1.5 @4xl/quick:text-base @4xl/quick:leading-relaxed">
            <span className="@4xl/quick:hidden">{q.mobileHelper}</span>
            <span className="hidden @4xl/quick:inline">{q.helper}</span>
          </p>
        </div>
      )}

      <div className="overflow-hidden rounded-xl @4xl/quick:mt-5 @4xl/quick:rounded-[1rem] border-2 border-border bg-background shadow-2xs transition-colors focus-within:border-brand-action">
        <div className="flex min-h-11 items-stretch @4xl/quick:min-h-[4.25rem]">
          <div
            aria-hidden="true"
            className="flex shrink-0 items-center justify-center border-r border-brand-action/20 bg-brand px-3 text-brand-ink @4xl/quick:px-7"
          >
            <IndianRupee className="size-5 @4xl/quick:size-7" strokeWidth={2.75} />
          </div>

          <div className="flex min-w-0 flex-1 items-center px-3 @4xl/quick:px-6">
            <label htmlFor={inputId} className="sr-only">
              {q.inputLabel}
            </label>
            <input
              ref={inputRef}
              id={inputId}
              aria-invalid={showAmountError}
              aria-describedby={showAmountError ? "quick-amount-error" : undefined}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              placeholder={ui.donate.customPlaceholder}
              className="min-h-11 w-full min-w-0 bg-transparent font-display text-xl font-extrabold tabular-nums text-brand-ink placeholder:text-muted-foreground/60 focus:outline-none @4xl/quick:text-3xl"
            />

            <span
              className={cn(
                "quick-donate-percent ml-2 shrink-0 rounded-full px-2.5 py-1 @4xl/quick:ml-3 @4xl/quick:px-3.5 font-display text-xs font-extrabold tabular-nums transition-colors duration-300",
                progressRatio >= 1
                  ? "bg-brand text-brand-ink"
                  : "border border-border bg-secondary text-brand-action",
              )}
            >
              {progressRatio >= 1 ? (
                <>
                  <span className="@4xl/quick:hidden">100%</span>
                  <span className="hidden @4xl/quick:inline">{q.meterFull}</span>
                </>
              ) : (
                `${progressPercent}%`
              )}
            </span>
          </div>
        </div>
      </div>

      {/* Standalone Fluid Pill Progress Bar */}
      <div className={cn("@4xl/quick:mt-3.5", invalidAmount && "quick-donate-empty-meter")}>
        <div
          role="progressbar"
          aria-label={q.meterAria}
          aria-valuemin={0}
          aria-valuemax={MAX_PRESET}
          aria-valuenow={Math.min(MAX_PRESET, validNumeric)}
          className="rounded-full border border-border bg-background p-0.5 shadow-2xs @4xl/quick:p-1"
        >
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary @4xl/quick:h-3">
            <div
              className="h-full w-full rounded-full bg-brand-gradient transition-transform duration-500 ease-(--ease-expo) motion-reduce:transition-none"
              style={{ transform: `translateX(-${(1 - progressRatio) * 100}%)` }}
            />
          </div>
        </div>
        <div className="mt-0.5 flex items-center justify-between px-1 text-xs @4xl/quick:mt-1.5 font-bold tabular-nums text-muted-foreground">
          <span>₹0</span>
          <span>{formatINR(MAX_PRESET)}+</span>
        </div>
      </div>

      {/* Preset Amounts from Site Donation Rules + Custom Amount Card */}
      <div className="quick-donate-presets grid grid-cols-2 gap-2 @lg/quick:grid-cols-4 @4xl/quick:mt-5 @4xl/quick:gap-3">
        {DONATION_PRESETS.map((amt) => {
          const selected = validNumeric === amt;
          const meta = cause === "food" ? presetsMeta[amt] : undefined;
          return (
            <AmountOption key={amt} selected={selected} onClick={() => setAmountInput(String(amt))}>
              {meta && (
                <span
                  className={cn(
                    "quick-donate-caption text-xs font-bold leading-tight @4xl/quick:leading-snug",
                    selected ? "text-brand-ink" : "text-muted-foreground",
                  )}
                >
                  {meta.label}
                </span>
              )}
              <span className="font-display text-base font-extrabold tabular-nums text-brand-ink @4xl/quick:mt-1 @4xl/quick:text-xl">
                {formatINR(amt)}
              </span>
            </AmountOption>
          );
        })}

        <AmountOption selected={customActive} onClick={handleCustomTileClick}>
          <span className="font-display text-base font-extrabold leading-tight text-brand-ink @4xl/quick:text-lg">
            {q.customTitle}
          </span>
          {cause === "food" && (
            <span className="quick-donate-caption text-xs font-bold tabular-nums text-muted-foreground @4xl/quick:mt-1">
              {customActive && !invalidAmount ? formattedLive : q.customHint}
            </span>
          )}
        </AmountOption>
      </div>

      <div className="quick-donate-action flex flex-col items-center gap-2 text-center @4xl/quick:mt-5 @4xl/quick:gap-3">
        {showAmountError && (
          <p
            role="alert"
            id="quick-amount-error"
            className="text-sm font-semibold text-destructive @4xl/quick:text-base"
          >
            {isHindi
              ? "₹10 से ₹10,00,000 तक पूरे रुपये लिखें।"
              : "Use whole rupees (₹10–₹10,00,000)."}
          </p>
        )}
        <Button
          asChild
          size="lg"
          className="donate-btn-live min-h-11 w-full px-2 py-2 text-base sm:px-2 @4xl/quick:min-h-14 @4xl/quick:w-auto @4xl/quick:min-w-56 @4xl/quick:px-9 font-extrabold shadow-xs transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0 motion-reduce:transform-none"
        >
          <DonationButton
            disabled={invalidAmount}
            search={{ cause, amount: validNumeric, amountConfirmed: true }}
          >
            <DonateHeartIcon />
            {invalidAmount ? q.ctaEmpty : q.cta(formattedLive)} <ArrowIcon />
          </DonationButton>
        </Button>
        {embedded ? (
          !showAmountError && (
            <p className="text-xs font-medium text-muted-foreground">{ui.donate.paymentMethods}</p>
          )
        ) : (
          <>
            <p className="hidden max-w-2xl text-xs leading-relaxed text-muted-foreground @4xl/quick:block">
              {q.footnote}
            </p>
            {!showAmountError && (
              <p className="home-donate-hint text-xs text-muted-foreground @4xl/quick:hidden">
                {q.mobileFootnote}
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function AmountOption({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        "group relative flex cursor-pointer flex-col items-center justify-center rounded-[0.875rem] px-1 py-1 @4xl/quick:min-h-18 @4xl/quick:rounded-2xl @4xl/quick:px-3 @4xl/quick:py-2 text-center transition-[transform,border-color,background-color,box-shadow] duration-200 ease-out active:scale-[0.98] motion-reduce:transform-none",
        selected
          ? "border-2 border-brand-action bg-mint shadow-xs"
          : "border-2 border-border bg-background @4xl/quick:border hover:-translate-y-0.5 hover:border-brand-action",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "absolute -right-1.5 -top-1.5 inline-flex size-4 @max-4xl/quick:ring-2 @max-4xl/quick:ring-background @4xl/quick:right-2 @4xl/quick:top-2 @4xl/quick:size-5 items-center justify-center rounded-full bg-brand text-brand-ink transition-[transform,opacity] duration-200 motion-reduce:transition-none",
          selected ? "scale-100 opacity-100" : "scale-75 opacity-0",
        )}
      >
        <Check className="size-3" strokeWidth={3} />
      </span>

      {children}
    </button>
  );
}
