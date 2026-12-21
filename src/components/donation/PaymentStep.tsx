import { useEffect, useState, useRef } from "react";
import { flushSync } from "react-dom";
import * as Dialog from "@radix-ui/react-dialog";
import { useRouterState } from "@tanstack/react-router";
import { CircleCheck, Clock3, Download, LoaderCircle, ShieldCheck, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { causeById, getOrg, org } from "@/content/site";
import { getUi } from "@/content/ui";
import { formatINR } from "@/lib/donation-rules";
import { useI18n } from "@/lib/i18n";
import type { PaymentProof, PaymentResult } from "@/lib/payment";
import { receiptDocument } from "./receipt";
import {
  isMobileCheckout,
  loadCheckout,
  paymentRequest,
  sessionKey,
  submitHostedCheckout,
  type Session,
} from "./checkout";

type Phase =
  | "missing"
  | "opening"
  | "hosted"
  | "checking"
  | "pending"
  | "complete"
  | "offline"
  | "unavailable"
  | "retry"
  | "expired";
type Action = "create" | "recover" | "retry" | "check";
const canOpen = (r: PaymentResult) =>
  ["created", "failed", "cancelled"].includes(r.status) && !!r.orderId && !!r.key;

export function PaymentStep({
  session,
  onClose,
  onEdit,
}: {
  session: Session;
  onClose: () => void;
  onEdit: (bank?: boolean) => void;
}) {
  const { isHindi, locale } = useI18n();
  const t = (en: string, hi: string) => (isHindi ? hi : en);
  const foundation = getOrg(locale);
  const [action, setAction] = useState<{ type: Action }>({
    type: session.donor ? "create" : "recover",
  });
  const [phase, setPhase] = useState<Phase>(session.donor ? "opening" : "checking");
  const [record, setRecord] = useState<PaymentResult>();
  const cancelRef = useRef<() => void>(() => {});
  const openFullPageRef = useRef<() => void>(() => {});
  const currentPath = useRouterState({ select: (s) => s.location.pathname });
  const returnPathRef = useRef(currentPath);
  returnPathRef.current = currentPath;
  useEffect(() => {
    const { token, donor } = session;
    const controller = new AbortController();
    const { signal } = controller;
    let gateway: InstanceType<Awaited<ReturnType<typeof loadCheckout>>> | undefined;
    let timer = 0,
      checks = 0,
      revision = 0;
    let hosted = false,
      redirected = false,
      finished = false,
      closed = false,
      confirmedBySdk = false;
    const deadline = () => Date.now() + 90000;
    let until = deadline();
    const stop = () => {
      clearTimeout(timer);
      revision++;
    };
    function endHosted() {
      if (!hosted) return;
      hosted = false;
      try {
        gateway?.close();
      } catch {
        /* Checkout may already have closed. */
      }
    }
    function display(r: PaymentResult) {
      setRecord(r);
      if (r.status === "captured" && r.receipt) {
        finished = true;
        stop();
        endHosted();
        setPhase("complete");
        return true;
      }
      return false;
    }
    function schedule() {
      if (finished || signal.aborted) return;
      if (Date.now() >= until || checks >= 8) {
        if (!hosted) setPhase("pending");
        return;
      }
      const delay = Math.min(15000, 1500 * 2 ** checks++);
      timer = window.setTimeout(() => void check(), delay);
    }
    async function check(proof?: PaymentProof) {
      if (signal.aborted || finished) return;
      stop();
      const version = revision;
      if (!hosted && !checks) setPhase("checking");
      try {
        const r = await paymentRequest(
          proof ? "verify" : "status",
          token,
          proof ?? { closed },
          signal,
        );
        if (signal.aborted || version !== revision || display(r)) return;
        if (!hosted && !confirmedBySdk) {
          if (r.status === "expired") {
            setPhase("expired");
            return;
          }
          if (canOpen(r)) {
            setPhase("retry");
            return;
          }
        }
      } catch (error) {
        if (signal.aborted || version !== revision) return;
        if (
          error instanceof Error &&
          error.message === "unknown" &&
          action.type === "recover" &&
          checks >= 2
        ) {
          setPhase("missing");
          return;
        }
      }
      if (!hosted) setPhase("pending");
      schedule();
    }
    function checkoutEnded(proof?: PaymentProof) {
      if (finished || signal.aborted || (!hosted && !proof)) return;
      hosted = false;
      closed = !proof;
      confirmedBySdk = !!proof;
      until = deadline();
      checks = 0;
      void check(proof);
    }
    async function begin() {
      if (action.type === "recover" || action.type === "check") {
        await check();
        return;
      }
      setPhase("opening");
      const mobile = isMobileCheckout();
      try {
        const [Razorpay, r] = await Promise.all([
          mobile ? Promise.resolve(undefined) : loadCheckout().catch(() => undefined),
          paymentRequest(
            action.type === "create" ? "create" : "status",
            token,
            action.type === "create" ? { donor } : {},
            signal,
          ),
        ]);
        if (signal.aborted || display(r)) return;
        if (!canOpen(r)) {
          await check();
          return;
        }
        if (donor && (donor.amount * 100 !== r.amount || donor.cause !== r.cause))
          throw Error("mismatch");
        const launchHosted = () => {
          hosted = false;
          redirected = true;
          endHosted();
          stop();
          flushSync(() => setPhase("hosted"));
          submitHostedCheckout({
            key: r.key!,
            orderId: r.orderId!,
            name: org.name,
            description: isHindi ? "दान" : "Donation",
            image: new URL("/favicon.png", location.origin).href,
            donor,
            returnPath: returnPathRef.current,
          });
        };
        openFullPageRef.current = launchHosted;
        if (mobile || !Razorpay) {
          launchHosted();
          return;
        }
        gateway = new Razorpay({
          key: r.key!,
          order_id: r.orderId!,
          amount: r.amount,
          currency: "INR",
          name: org.name,
          description: isHindi ? "दान" : "Donation",
          image: new URL("/favicon.png", location.origin).href,
          theme: { color: "#087A35" },
          config: { display: { language: isHindi ? "hi" : "en" } },
          prefill: donor
            ? {
                method: "upi",
                name: [donor.firstName, donor.lastName].filter(Boolean).join(" "),
                email: donor.email,
                contact: "+91" + donor.phone.replace(/\D/g, "").slice(-10),
              }
            : undefined,
          retry: { enabled: false },
          modal: {
            ondismiss: () => checkoutEnded(),
            backdropclose: false,
            escape: true,
            handleback: true,
          },
          handler: ({ razorpay_order_id, razorpay_payment_id, razorpay_signature }) =>
            checkoutEnded({ razorpay_order_id, razorpay_payment_id, razorpay_signature }),
        });
        // The host sheet is unmounted before opening the provider's own focus trap.
        flushSync(() => setPhase("hosted"));
        timer = window.setTimeout(() => {
          if (signal.aborted) return;
          hosted = true;
          try {
            gateway?.on("payment.failed", () => {
              if (hosted) {
                endHosted();
                closed = true;
                void check();
              }
            });
            gateway?.open();
            if (hosted) schedule();
          } catch {
            endHosted();
            setPhase("unavailable");
          }
        }, 0);
      } catch (error) {
        if (signal.aborted) return;
        // Only a rejected initial creation can offer a direct switch to bank
        // transfer. A prior checkout may still settle during a status outage.
        if (action.type !== "create") setPhase("pending");
        else if (error instanceof Error && error.message === "configuration") setPhase("offline");
        else setPhase("unavailable");
      }
    }
    let background = false;
    function visibility() {
      if (document.hidden) {
        background = true;
        return;
      }
      if (background) {
        background = false;
        resume();
      }
    }
    function cancelCheckout() {
      if (!hosted && !redirected) return;
      redirected = false;
      endHosted();
      closed = true;
      checks = 0;
      until = deadline();
      void check();
    }
    function resume() {
      if (finished || signal.aborted || (!hosted && !checks && !redirected)) return;
      redirected = false;
      checks = 0;
      until = deadline();
      void check();
    }
    document.addEventListener("visibilitychange", visibility);
    cancelRef.current = cancelCheckout;
    window.addEventListener("pageshow", resume);
    window.addEventListener("online", resume);
    void begin();
    return () => {
      controller.abort();
      stop();
      endHosted();
      document.removeEventListener("visibilitychange", visibility);
      cancelRef.current = () => {};
      openFullPageRef.current = () => {};
      window.removeEventListener("pageshow", resume);
      window.removeEventListener("online", resume);
    };
  }, [action, session, isHindi]);

  const receipt = record?.receipt;
  const amount = formatINR(record ? record.amount / 100 : (session.donor?.amount ?? 0));
  const busy = phase === "checking" || phase === "opening";
  const paid = phase === "complete" && !!receipt;
  const cause = record?.cause ?? session.donor?.cause;
  const purpose =
    cause === "general"
      ? getUi(locale).donate.generalCauseTitle
      : cause
        ? causeById(cause, locale)?.title
        : "";
  const messages = {
    missing: [
      t("Order not found", "ऑर्डर नहीं मिला"),
      t(
        "If money was debited, contact the foundation before donating again.",
        "अगर पैसे कटे हैं, तो दोबारा दान करने से पहले फाउंडेशन से संपर्क करें।",
      ),
    ],
    complete: [
      receipt?.test
        ? t("Test payment verified", "परीक्षण भुगतान की पुष्टि हुई")
        : t("Thank you for your generous donation!", "आपके उदार दान के लिए धन्यवाद!"),
      t(
        "Payment verified. Your receipt is ready.",
        "भुगतान की पुष्टि हो गई है। आपकी रसीद तैयार है।",
      ),
    ],
    opening: [
      t("Opening secure checkout…", "सुरक्षित भुगतान खुल रहा है…"),
      t(
        "Choose UPI or another available method in Razorpay.",
        "Razorpay में UPI या अन्य उपलब्ध विकल्प चुनें।",
      ),
    ],
    offline: [
      t("Online donations are temporarily unavailable", "ऑनलाइन दान अभी उपलब्ध नहीं है"),
      t(
        "You can donate by bank transfer now or try online later.",
        "आप अभी बैंक ट्रांसफर से दान कर सकते हैं या बाद में ऑनलाइन कोशिश करें।",
      ),
    ],
    unavailable: [
      t("Checkout couldn’t open", "भुगतान नहीं खुल सका"),
      t(
        "Check your connection and try again, or choose bank transfer.",
        "इंटरनेट जाँचें और फिर कोशिश करें या बैंक ट्रांसफर चुनें।",
      ),
    ],
    expired: [
      t("Checkout session expired", "भुगतान सत्र समाप्त हो गया"),
      t("Check the status before starting a new donation.", "नया दान करने से पहले स्थिति जाँचें।"),
    ],
    retry: record?.timedOut
      ? [
          t("Payment timed out", "भुगतान का समय समाप्त हुआ"),
          t(
            "The payment wasn’t approved in time. If money was debited, check the status before retrying.",
            "समय पर भुगतान की अनुमति नहीं मिली। अगर पैसे कटे हैं तो दोबारा कोशिश से पहले स्थिति जाँचें।",
          ),
        ]
      : [
          record?.status === "failed"
            ? t("Payment failed", "भुगतान विफल हुआ")
            : t("Payment incomplete", "भुगतान अधूरा है"),
          t(
            "If your account was debited, check the status before trying again.",
            "अगर पैसे कटे हैं, तो फिर से भुगतान करने से पहले स्थिति जाँचें।",
          ),
        ],
    checking: [
      t("Verifying your payment…", "भुगतान की पुष्टि हो रही है…"),
      t("Please do not make another payment yet.", "अभी दोबारा भुगतान न करें।"),
    ],
    pending: [
      t("Your payment is being verified.", "आपके भुगतान की जाँच हो रही है।"),
      t(
        "Please do not make another payment yet. You can check the status again here.",
        "अभी दोबारा भुगतान न करें। आप यहाँ फिर से स्थिति जाँच सकते हैं।",
      ),
    ],
  };
  function leave(edit = false, bank = false) {
    if (busy) return;
    if (
      paid ||
      phase === "missing" ||
      phase === "expired" ||
      phase === "offline" ||
      phase === "unavailable" ||
      phase === "retry"
    )
      try {
        sessionStorage.removeItem(sessionKey);
      } catch {
        /* Storage may have been disabled during checkout. */
      }
    if (edit && session.donor) onEdit(bank);
    else onClose();
  }
  function download() {
    if (!paid || !receipt) return;
    const url = URL.createObjectURL(
      new Blob([receiptDocument(record, isHindi)], { type: "text/html;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = receipt.number + ".html";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  if (phase === "hosted")
    return (
      <section className="fixed inset-0 z-[65] overflow-auto overscroll-contain bg-secondary px-4 pt-[max(1.5rem,env(safe-area-inset-top))] pb-8 text-brand-ink">
        <div className="mx-auto max-w-lg overflow-hidden rounded-2xl border bg-background">
          <div className="flex items-center gap-3 border-b p-5">
            <img src="/favicon.png" alt="" className="size-10" />
            <div>
              <p className="text-xs font-semibold text-muted-foreground">{foundation.name}</p>
              <h2 className="font-display text-xl font-extrabold">
                {t("Donation checkout", "दान का भुगतान")}
              </h2>
            </div>
          </div>
          <div className="space-y-4 p-5">
            <div>
              <p className="font-semibold">{purpose}</p>
              <strong className="font-display text-3xl font-extrabold">{amount}</strong>
            </div>
            <p className="break-all text-sm text-muted-foreground">
              {t("Order", "ऑर्डर")} · {record?.orderId}
            </p>
            <p
              role="status"
              className="flex items-center gap-2 rounded-xl bg-mint p-3 text-sm font-medium"
            >
              <ShieldCheck aria-hidden className="size-5 shrink-0 text-brand-action" />
              {t("Complete your payment in Razorpay.", "Razorpay पर भुगतान पूरा करें।")}
            </p>
            <Button
              variant="outline"
              className="w-full border-brand-action/30 text-brand-action hover:bg-mint"
              onClick={() => openFullPageRef.current()}
            >
              {t("Open UPI apps in full-page checkout", "UPI ऐप के लिए पूरा भुगतान पेज खोलें")}
            </Button>
            <Button
              variant="ghost"
              className="w-full text-brand-action"
              onClick={() => cancelRef.current()}
            >
              {t("Close and check status", "बंद करें और स्थिति जाँचें")}
            </Button>
          </div>
        </div>
      </section>
    );
  const [title, text] = messages[phase];
  return (
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open) leave();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[65] bg-brand-ink/60 backdrop-blur-[3px]" />
        <Dialog.Content
          data-step="payment"
          className="donation-sheet fixed z-[70] mx-auto max-w-[30rem] overflow-y-auto overscroll-contain bg-background text-brand-ink shadow-xl outline-none"
        >
          <div className="flex items-center gap-3 border-b px-5 py-4">
            <img src="/favicon.png" alt="" className="size-9" />
            <span className="flex-1 text-sm font-bold">{foundation.name}</span>
            {!busy && (
              <Button
                variant="ghost"
                size="icon"
                aria-label={t("Close", "बंद करें")}
                onClick={() => leave()}
              >
                <X aria-hidden />
              </Button>
            )}
          </div>
          <div className="space-y-4 p-5 sm:p-6">
            <div aria-live="polite" className="space-y-2">
              {busy ? (
                <LoaderCircle
                  aria-hidden
                  className="size-7 text-brand-action motion-safe:animate-spin"
                />
              ) : paid ? (
                <CircleCheck aria-hidden className="size-8 text-brand-action" />
              ) : (
                <Clock3 aria-hidden className="size-7 text-brand-action" />
              )}
              <Dialog.Title className="font-display text-2xl leading-tight font-extrabold">
                {title}
              </Dialog.Title>
              <Dialog.Description className="text-sm leading-relaxed text-muted-foreground">
                {text}
              </Dialog.Description>
            </div>
            {(record || session.donor) && (
              <div className="space-y-2 rounded-2xl bg-mint p-4 text-sm">
                <p className="font-semibold">{purpose}</p>
                <strong className="block font-display text-2xl font-extrabold">{amount}</strong>
                {paid && receipt && (
                  <>
                    {receipt.test && <b>TEST PAYMENT</b>}
                    <p>
                      {receipt.name} ·{" "}
                      {new Date(receipt.date).toLocaleDateString(isHindi ? "hi-IN" : "en-IN", {
                        timeZone: "Asia/Kolkata",
                        dateStyle: "medium",
                      })}
                    </p>
                    <p>
                      {t("Payment", "भुगतान")} · {receipt.paymentId}
                    </p>
                    {receipt.taxRequested && (
                      <p>
                        {t(
                          "80G request received for review.",
                          "80G अनुरोध समीक्षा के लिए प्राप्त हुआ।",
                        )}
                      </p>
                    )}
                  </>
                )}
                {record && (
                  <p className="select-all text-xs">
                    {paid ? t("Receipt", "रसीद") : t("Reference", "संदर्भ")} · {record.reference}
                  </p>
                )}
              </div>
            )}
            {paid ? (
              <Button
                className="min-h-13 w-full rounded-[.875rem] bg-brand bg-none font-bold"
                onClick={download}
              >
                <Download aria-hidden />
                {t("Download receipt", "रसीद डाउनलोड करें")}
              </Button>
            ) : busy ? (
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <ShieldCheck aria-hidden className="size-4" /> Razorpay
              </p>
            ) : (
              <div className="grid gap-2">
                {phase === "offline" && (
                  <Button
                    className="min-h-13 rounded-[.875rem] bg-brand bg-none font-bold"
                    onClick={() => leave(true, true)}
                  >
                    {t("Use bank transfer", "बैंक ट्रांसफर से दान करें")}
                  </Button>
                )}
                {(phase === "retry" || phase === "unavailable") && (
                  <Button
                    className="min-h-13 rounded-[.875rem] bg-brand bg-none font-bold"
                    onClick={() =>
                      setAction({
                        type: phase === "unavailable" && session.donor ? "create" : "retry",
                      })
                    }
                  >
                    {t("Try again", "फिर कोशिश करें")}
                  </Button>
                )}
                {phase !== "unavailable" && phase !== "offline" && (
                  <Button
                    className={
                      phase === "retry"
                        ? "rounded-[.875rem] border border-border"
                        : "min-h-13 rounded-[.875rem] bg-brand bg-none font-bold"
                    }
                    variant={phase === "retry" ? "ghost" : "default"}
                    onClick={() => setAction({ type: "check" })}
                  >
                    {t("Check payment status", "भुगतान की स्थिति जाँचें")}
                  </Button>
                )}
                {["unavailable", "offline", "retry", "expired"].includes(phase) && (
                  <Button variant="ghost" onClick={() => leave(true)}>
                    {session.donor
                      ? t("Back to details", "विवरण पर वापस जाएँ")
                      : t("Close", "बंद करें")}
                  </Button>
                )}
                {(phase === "pending" || phase === "missing") && (
                  <a
                    className="inline-flex min-h-11 items-center justify-center text-sm font-bold text-brand-action underline"
                    href={"mailto:" + org.email}
                  >
                    {t("Contact the foundation", "फाउंडेशन से संपर्क करें")}
                  </a>
                )}
              </div>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
