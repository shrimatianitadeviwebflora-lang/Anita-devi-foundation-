import type { DonationRequest, PaymentProof, PaymentResult } from "@/lib/payment";
import { getMetaContext } from "./meta-pixel";

export type Session = { token: string; donor?: DonationRequest };
export const sessionKey = "adf.donation.active.v1";
export const receiptSessionKey = "adf.donation.receipt.v1";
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

const checkoutScriptUrl = "https://checkout.razorpay.com/v1/checkout.js";
let script: Promise<SDK> | undefined;

export function preloadCheckout() {
  if (
    window.Razorpay ||
    script ||
    document.head.querySelector(`link[rel="preload"][href="${checkoutScriptUrl}"]`)
  )
    return;
  const preload = document.createElement("link");
  preload.rel = "preload";
  preload.setAttribute("as", "script");
  preload.href = checkoutScriptUrl;
  preload.fetchPriority = "low";
  document.head.append(preload);
}

export function loadCheckout(): Promise<SDK> {
  if (window.Razorpay) return Promise.resolve(window.Razorpay);
  return (script ??= new Promise<SDK>((resolve, reject) => {
    const tag = document.createElement("script");
    tag.src = checkoutScriptUrl;
    tag.async = true;
    tag.fetchPriority = "high";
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
      body: JSON.stringify({
        ...fields,
        token,
        ...(action === "create" ? { meta: getMetaContext() } : {}),
      }),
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
