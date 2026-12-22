import { isCapturedDonation, type PaymentResult } from "@/lib/payment";

export const META_PIXEL_ID = "2202790307779055";
export const metaConsentKey = "adf.meta.consent.v1";
type Consent = "granted" | "denied";
type Pixel = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue?: unknown[][];
  push?: Pixel;
  loaded?: boolean;
  version?: string;
};

let inMemoryConsent: Consent | undefined;
let initialized = false;
let granted = false;
const sent = new Set<string>();

declare global {
  interface Window {
    fbq?: Pixel;
    _fbq?: Pixel;
  }
}

export function getMetaConsent() {
  if (inMemoryConsent) return inMemoryConsent;
  try {
    const saved = localStorage.getItem(metaConsentKey);
    if (saved === "granted" || saved === "denied") return saved;
  } catch {
    // Consent can still be given for the current page.
  }
  return undefined;
}

export function saveMetaConsent(choice: Consent) {
  try {
    localStorage.setItem(metaConsentKey, choice);
    inMemoryConsent = undefined;
  } catch {
    inMemoryConsent = choice;
  }
  syncMetaPixel();
}

function installPixel(): Pixel {
  if (window.fbq) return window.fbq;
  const queue: unknown[][] = [];
  const fbq: Pixel = (...args) => {
    if (fbq.callMethod) fbq.callMethod(...args);
    else queue.push(args);
  };
  fbq.queue = queue;
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = "2.0";
  window.fbq = fbq;
  window._fbq ??= fbq;
  const script = document.createElement("script");
  script.async = true;
  script.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.append(script);
  return fbq;
}

export function syncMetaPixel() {
  if (typeof window === "undefined") return;
  try {
    const permitted = getMetaConsent() === "granted";
    if (!permitted) {
      if (granted) window.fbq?.("consent", "revoke");
      granted = false;
      return;
    }

    const fbq = installPixel();
    if (!granted) fbq("consent", "grant");
    granted = true;
    if (initialized) return;
    fbq("set", "autoConfig", false, META_PIXEL_ID);
    fbq("init", META_PIXEL_ID);
    initialized = true;
    fbq("trackSingle", META_PIXEL_ID, "PageView");
  } catch {
    // Analytics must never affect the site or the payment flow.
  }
}

export function trackMetaDonate(result: PaymentResult) {
  if (!isCapturedDonation(result) || result.receipt.test || getMetaConsent() !== "granted") return;

  // One ledger reference per captured transaction. It stays in the browser.
  const key = "adf.meta.donate.v1." + result.reference;
  // Where supported, serialize the read and write across same-origin tabs.
  if (navigator.locks) void navigator.locks.request(key, send).catch(() => {});
  else send();

  function send() {
    if (sent.has(key) || getMetaConsent() !== "granted") return;
    try {
      if (localStorage.getItem(key) || sessionStorage.getItem(key)) return;
    } catch {
      // Fall back to in-memory deduplication.
    }
    syncMetaPixel();
    if (!granted || !initialized || !window.fbq) return;
    try {
      const value = result.amount / 100;
      if (Number.isSafeInteger(result.amount) && value > 0) {
        window.fbq("trackSingle", META_PIXEL_ID, "Donate", { value, currency: "INR" });
      } else {
        window.fbq("trackSingle", META_PIXEL_ID, "Donate");
      }
      sent.add(key);
      localStorage.setItem(key, "1");
    } catch {
      // Ignore blocked analytics or storage.
    }
  }
}
