import {
  createContext,
  forwardRef,
  useCallback,
  useEffect,
  useContext,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import { useRouter } from "@tanstack/react-router";
import {
  DONATION_CAUSES,
  DEFAULT_PRESET,
  MIN_DONATION_RUPEES,
  MAX_DONATION_RUPEES,
  type DonationInput,
} from "@/lib/donation-rules";
import { receiptSessionKey, savedSession, sessionKey } from "./checkout";
import { useI18n } from "@/lib/i18n";
import { isCapturedDonation, type PaymentResult } from "@/lib/payment";
import { loadDialog, loadedDialog, warmDialog } from "./dialog-loader";
import { trackMetaDonate } from "./meta-pixel";

export type Start = {
  cause: DonationInput["cause"];
  amount: number;
  trigger: HTMLElement;
  initialStep: 1 | 2;
};
type Options = { cause?: string; amount?: number; amountConfirmed?: boolean };
const OpenDonation = createContext<(trigger: HTMLElement, options?: Options) => void>(() => {});
const DonationOutcome = createContext<PaymentResult | undefined>(undefined);

export function useDonationOutcome() {
  return useContext(DonationOutcome);
}
export const DonationButton = forwardRef<
  HTMLButtonElement,
  ComponentPropsWithoutRef<"button"> & { search?: Options }
>(function DonationButton({ search, onClick, ...props }, ref) {
  const open = useContext(OpenDonation);
  return (
    <button
      {...props}
      ref={ref}
      type="button"
      aria-haspopup="dialog"
      onPointerEnter={(e) => {
        props.onPointerEnter?.(e);
        if (!e.defaultPrevented) warmDialog();
      }}
      onFocus={(e) => {
        props.onFocus?.(e);
        if (!e.defaultPrevented) warmDialog();
      }}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) open(e.currentTarget, search);
      }}
    />
  );
});
export function DonationProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { isHindi } = useI18n();
  const [start, setStart] = useState<Start | null>(null);
  const [outcome, setOutcome] = useState<PaymentResult>();

  const [DonationDialog, setDialog] = useState<typeof import("./DonationDialog").default>();
  const [loadState, setLoadState] = useState<"waiting" | "error" | null>(null);

  // Restore only the opaque reference after an app switch or page reload.
  // Recovery checks status and never launches a payment automatically.
  useEffect(() => {
    if (savedSession()) {
      setStart({ trigger: document.body, cause: "food", amount: DEFAULT_PRESET, initialStep: 1 });
    }
  }, []);
  // Mount the resolved component directly. A fast import should never flash
  // a full-page loading screen or wait for a Suspense fallback to clear.
  useEffect(() => {
    if (!start || DonationDialog) return;
    let active = true;
    const timer = window.setTimeout(() => setLoadState("waiting"), 150);
    void loadDialog().then(
      (module) => {
        if (active) setDialog(() => module.default);
      },
      () => {
        window.clearTimeout(timer);
        if (active) setLoadState("error");
      },
    );
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [start, DonationDialog]);

  const close = useCallback(() => {
    setStart(null);
    setLoadState(null);
  }, []);

  const settle = useCallback(
    (token: string, result: PaymentResult, track: boolean) => {
      const captured = isCapturedDonation(result);
      try {
        if (sessionStorage.getItem(sessionKey) === token) sessionStorage.removeItem(sessionKey);
        if (captured) sessionStorage.setItem(receiptSessionKey, token);
        else sessionStorage.removeItem(receiptSessionKey);
      } catch {
        // The current navigation can still show the outcome without storage.
      }
      setOutcome(result);
      close();
      const navigate = () => {
        void router.navigate({
          to: captured ? "/donation-confirmation" : "/contact",
          replace: true,
        });
      };
      // Complete the bounded browser lock on the verified donation page before
      // route tracking revokes Pixel on the confirmation page. CAPI is independent.
      if (captured && track) void trackMetaDonate(result).then(navigate, navigate);
      else navigate();
    },
    [close, router],
  );
  function open(trigger: HTMLElement, options?: Options) {
    if (start && loadState !== "error") return;
    setLoadState(null);
    const { pathname, search } = router.state.location;
    const q = pathname === "/donate" ? search : {};
    const campaigns: Record<string, DonationInput["cause"]> = {
      "/women-empowerment": "women",
      "/cow-donation": "cow",
      "/nature-care": "nature",
      "/food-donation": "food",
    };
    const cause =
      DONATION_CAUSES.find((c) => c === (options?.cause ?? q.cause)) ??
      campaigns[pathname] ??
      "food";
    const amount = Number(options?.amount ?? q.amount);
    const valid =
      Number.isInteger(amount) && amount >= MIN_DONATION_RUPEES && amount <= MAX_DONATION_RUPEES;
    // Only a donor-confirmed amount may skip step one. URL values are suggestions.
    const confirmed = options?.amountConfirmed && options.amount !== undefined && valid;
    if (loadedDialog) setDialog(() => loadedDialog);
    setStart({
      trigger,
      cause,
      amount: valid ? amount : DEFAULT_PRESET,
      initialStep: confirmed ? 2 : 1,
    });
  }
  return (
    <OpenDonation.Provider value={open}>
      <DonationOutcome.Provider value={outcome}>{children}</DonationOutcome.Provider>
      {start && DonationDialog && <DonationDialog start={start} close={close} onSettled={settle} />}
      {start && !DonationDialog && loadState && (
        <div className="fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-[80] mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl bg-brand-ink px-4 py-2 text-sm font-semibold text-white shadow-lg">
          <span role="status">
            {loadState === "error"
              ? isHindi
                ? "फ़ॉर्म नहीं खुला। कृपया दोबारा कोशिश करें।"
                : "Couldn’t open the form. Please try again."
              : isHindi
                ? "दान फ़ॉर्म खुल रहा है…"
                : "Opening donation form…"}
          </span>
          <button
            type="button"
            onClick={close}
            className="min-h-11 shrink-0 cursor-pointer underline"
          >
            {isHindi ? "बंद करें" : loadState === "error" ? "Dismiss" : "Cancel"}
          </button>
        </div>
      )}
    </OpenDonation.Provider>
  );
}
