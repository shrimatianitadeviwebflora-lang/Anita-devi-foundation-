import type { DonationRequest, PaymentProof, PaymentResult } from "@/lib/payment";

export type Session = { token: string; donor?: DonationRequest };
export const sessionKey = "adf.donation.active.v1";
export function savedSession(): Session | null {
  try {
    const token = sessionStorage.getItem(sessionKey);
    return token ? { token } : null;
  } catch {
    return null;
  }
}
export function startSession(donor: DonationRequest) {
  const token = crypto.randomUUID();
  sessionStorage.setItem(sessionKey, token);
  return { token, donor };
}

type Options = {
  key: string;
  amount: number;
  order_id: string;
  currency: "INR";
  name: string;
  description: string;
  image: string;
  prefill: { method: "upi"; name: string; email: string; contact: string } | undefined;
  theme: { color: string };
  config: { display: { language: string } };
  handler: (proof: PaymentProof) => void;
  retry: { enabled: boolean };
  modal: { ondismiss: () => void; backdropclose: boolean; escape: boolean; handleback: boolean };
};
type Gateway = {
  open: () => void;
  close: () => void;
  on: (event: "payment.failed", cb: () => void) => void;
};
type SDK = new (options: Options) => Gateway;
declare global {
  interface Window {
    Razorpay?: SDK;
  }
}

let script: Promise<SDK> | undefined;
export function loadCheckout(): Promise<SDK> {
  if (window.Razorpay) return Promise.resolve(window.Razorpay);
  return (script ??= new Promise<SDK>((resolve, reject) => {
    const tag = document.createElement("script");
    tag.src = "https://checkout.razorpay.com/v1/checkout.js";
    tag.async = true;
    const timer = window.setTimeout(failed, 12000);
    function failed() {
      window.clearTimeout(timer);
      tag.remove();
      script = undefined;
      reject(Error("sdk"));
    }
    tag.onload = () => {
      window.clearTimeout(timer);
      if (window.Razorpay) resolve(window.Razorpay);
      else failed();
    };
    tag.onerror = failed;
    document.head.appendChild(tag);
  }));
}

export const RAZORPAY_HOSTED_URL = "https://api.razorpay.com/v1/checkout/embedded";

export function safeReturnPath(
  pathname = typeof location !== "undefined" ? location.pathname : "/donate",
): string {
  return /^\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+)*)?$/i.test(pathname) ? pathname : "/donate";
}

export function isMobileCheckout(): boolean {
  if (typeof window === "undefined" || typeof navigator === "undefined") return false;
  const nav = navigator as Navigator & { userAgentData?: { mobile?: boolean } };
  if (nav.userAgentData?.mobile === true) return true;
  if (
    /Android|iPhone|iPad|iPod|Mobile|CriOS|FxiOS|SamsungBrowser|Instagram|FBAN|FBAV|WhatsApp/i.test(
      navigator.userAgent,
    )
  ) {
    return true;
  }
  return (
    typeof window.matchMedia === "function" &&
    window.matchMedia("(pointer: coarse)").matches &&
    navigator.maxTouchPoints > 0
  );
}

/**
 * Navigates top-level window to Razorpay Hosted Checkout via HTTP POST so
 * mobile Chrome/Safari/in-app browsers trigger native UPI intent apps cleanly
 * without cross-origin iframe deep-link blocking.
 */
export function submitHostedCheckout({
  key,
  orderId,
  name,
  description,
  image,
  donor,
  origin = location.origin,
  returnPath = safeReturnPath(),
}: {
  key: string;
  orderId: string;
  name: string;
  description: string;
  image: string;
  donor?: DonationRequest | undefined;
  origin?: string;
  returnPath?: string;
}) {
  const form = document.createElement("form");
  form.method = "POST";
  form.action = RAZORPAY_HOSTED_URL;
  form.style.display = "none";

  const safeNext = safeReturnPath(returnPath);
  const callbackUrl = new URL("/api/donations/callback", origin);
  callbackUrl.searchParams.set("next", safeNext);

  const fields: Record<string, string> = {
    key_id: key,
    order_id: orderId,
    name,
    description,
    image,
    "theme[color]": "#087A35",
    callback_url: callbackUrl.href,
    cancel_url: callbackUrl.href,
    webview_intent: "true",
    redirect: "true",
  };
  if (donor) {
    const fullName = [donor.firstName, donor.lastName].filter(Boolean).join(" ");
    if (fullName) fields["prefill[name]"] = fullName;
    if (donor.email) fields["prefill[email]"] = donor.email;
    const digits = donor.phone.replace(/\D/g, "").slice(-10);
    if (digits) fields["prefill[contact]"] = "+91" + digits;
  }
  for (const [k, v] of Object.entries(fields)) {
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = k;
    input.value = v;
    form.appendChild(input);
  }
  document.body.appendChild(form);
  form.submit();
  window.setTimeout(() => form.remove(), 1000);
}

export async function paymentRequest(
  action: "create" | "verify" | "status",
  token: string,
  fields: object,
  signal: AbortSignal,
) {
  const controller = new AbortController();
  const abort = () => controller.abort();
  if (signal.aborted) abort();
  signal.addEventListener("abort", abort, { once: true });
  const timer = window.setTimeout(abort, 18000);
  try {
    const response = await fetch("/api/donations/" + action, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
      redirect: "error",
      body: JSON.stringify({ ...fields, token }),
      signal: controller.signal,
    });
    const data = await response.json();
    if (!response.ok) throw Error(data.error ?? "unavailable");
    if (!data.reference || !Number.isSafeInteger(data.amount) || !data.status)
      throw Error("unavailable");
    return data as PaymentResult;
  } finally {
    clearTimeout(timer);
    signal.removeEventListener("abort", abort);
  }
}
