import { isCapturedDonation, type PaymentResult } from "@/lib/payment";
import {
  META_PIXEL_ID,
  metaCampaignPaths,
  metaPagePaths,
  donationEventId,
  purchaseForDonation,
  type MetaBrowserEvent,
  type MetaContextInput,
} from "@/lib/meta";
export { META_PIXEL_ID } from "@/lib/meta";
// Retain existing choices: a previous decline must never become an automatic opt-in.
export const metaConsentKey = "adf.meta.consent.v2";
const consentIdKey = "adf.meta.consent-id.v1";
const revokeKey = "adf.meta.revoke.v1";
type Consent = "granted" | "denied";
type Pixel = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue?: unknown[][];
  push?: Pixel;
  loaded?: boolean;
  version?: string;
};
type State = {
  pixel: Pixel;
  initialized: boolean;
  granted: boolean;
  sent: Set<string>;
};
let inMemoryConsent: Consent | undefined;
let memoryId: string | undefined;
declare global {
  interface Window {
    fbq?: Pixel;
    _fbq?: Pixel;
    __adfMeta?: State;
    __adfMetaPagePath?: string;
  }
}
export function getMetaConsent() {
  if (inMemoryConsent) return inMemoryConsent;
  try {
    const saved = localStorage.getItem(metaConsentKey);
    if (saved === "granted" || saved === "denied") return saved;
    if (localStorage.getItem("adf.meta.consent.v1") === "denied") return "denied";
  } catch {
    // Do not override an unreadable saved opt-out. An explicit in-memory
    // choice can still apply to this page if the visitor uses the controls.
    return "denied";
  }
  return undefined;
}
export function isMetaTrackingEnabled(pathname?: string) {
  return (
    typeof window !== "undefined" &&
    metaPagePaths.has(pathname ?? location.pathname) &&
    getMetaConsent() !== "denied"
  );
}
async function post(path: string, body: unknown) {
  return fetch("/api/meta/" + path, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
    keepalive: true,
    credentials: "same-origin",
    redirect: "error",
    signal: AbortSignal.timeout(8000),
  });
}
function flushRevocation() {
  try {
    const consentId = localStorage.getItem(revokeKey);
    if (consentId)
      void post("consent", { consentId })
        .then((r) => {
          if (r.ok && localStorage.getItem(revokeKey) === consentId)
            localStorage.removeItem(revokeKey);
        })
        .catch(() => {});
  } catch {
    /* A storage/network failure must not block consent controls. */
  }
}
export function saveMetaConsent(choice: Consent) {
  const wasEnabled = isMetaTrackingEnabled();
  if (choice === "denied") {
    delete window.__adfMetaPagePath;
    let consentId = memoryId;
    try {
      consentId ??= localStorage.getItem(consentIdKey) ?? undefined;
    } catch {
      /* Memory fallback. */
    }
    if (consentId) {
      try {
        localStorage.setItem(revokeKey, consentId);
      } catch {
        /* Best effort storage. */
      }
      void post("consent", { consentId }).catch(() => {});
    }
    memoryId = undefined;
    try {
      localStorage.removeItem(consentIdKey);
    } catch {
      /* Memory fallback. */
    }
    try {
      for (const name of ["_fbp", "_fbc"]) {
        document.cookie = `${name}=; Max-Age=0; Path=/`;
        const parts = location.hostname.split(".");
        for (let i = 0; i < parts.length - 1; i++)
          document.cookie = `${name}=; Max-Age=0; Path=/; Domain=.${parts.slice(i).join(".")}`;
      }
    } catch {
      /* Cookie restrictions must not prevent withdrawal. */
    }
  }
  try {
    localStorage.setItem(metaConsentKey, choice);
    inMemoryConsent = undefined;
  } catch {
    inMemoryConsent = choice;
  }
  if (choice === "granted" && !wasEnabled) delete window.__adfMetaPagePath;
  syncMetaPixel();
  if (choice === "granted") trackMetaPage(location.pathname);
}
function installPixel(): State {
  if (window.__adfMeta && window.__adfMeta.pixel === window.fbq) return window.__adfMeta;
  if (!window.fbq) {
    const queue: unknown[][] = [];
    const fbq: Pixel = (...args) => {
      if (fbq.callMethod) fbq.callMethod(...args);
      else queue.push(args);
    };
    Object.assign(fbq, { queue, push: fbq, loaded: true, version: "2.0" });
    window.fbq = fbq;
    window._fbq ??= fbq;
    if (!document.querySelector('script[src="https://connect.facebook.net/en_US/fbevents.js"]')) {
      const script = document.createElement("script");
      script.async = true;
      script.src = "https://connect.facebook.net/en_US/fbevents.js";
      document.head.append(script);
    }
  }
  return (window.__adfMeta = {
    pixel: window.fbq,
    initialized: false,
    granted: false,
    sent: new Set(),
  });
}
// Pixel reads the browser URL itself. A sanitized CAPI URL does not override that.
// Suppress the browser copy if URLs contain unrecognized parameters; CAPI can
// still use the validated path without exposing donor or receipt query values.
function pixelUrlAllowed(raw: string) {
  const url = new URL(raw);
  const allowed = new Set([
    "lang",
    "utm_source",
    "utm_medium",
    "utm_campaign",
    "utm_content",
    "utm_term",
    "fbclid",
    "amount",
  ]);
  return (
    [...url.searchParams].every(
      ([key, value]) => allowed.has(key) && /^[\p{L}\p{N}_.~ -]{0,200}$/u.test(value),
    ) && /^#[a-z0-9-]{0,64}$|^$/.test(url.hash)
  );
}
export function syncMetaPixel(pathname?: string) {
  if (typeof window === "undefined") return;
  flushRevocation();
  try {
    if (
      !isMetaTrackingEnabled(pathname) ||
      !pixelUrlAllowed(location.href) ||
      (document.referrer && !pixelUrlAllowed(document.referrer))
    ) {
      if (window.__adfMeta?.granted) window.fbq?.("consent", "revoke");
      if (window.__adfMeta) window.__adfMeta.granted = false;
      return;
    }
    const state = installPixel();
    if (!state.granted) state.pixel("consent", "grant");
    state.granted = true;
    if (state.initialized) return;
    state.pixel("set", "autoConfig", false, META_PIXEL_ID);
    state.pixel("init", META_PIXEL_ID);
    state.initialized = true;
  } catch {
    /* Analytics must never affect the site or payment. */
  }
}
export function getMetaContext(): MetaContextInput | undefined {
  if (typeof window === "undefined" || !isMetaTrackingEnabled()) return;
  try {
    memoryId = localStorage.getItem(consentIdKey) ?? crypto.randomUUID();
    localStorage.setItem(consentIdKey, memoryId);
  } catch {
    memoryId ??= crypto.randomUUID();
  }
  const cookie = (name: string) => {
    try {
      return document.cookie
        .split("; ")
        .find((c) => c.startsWith(name + "="))
        ?.slice(name.length + 1);
    } catch {
      return undefined;
    }
  };
  const fbp = cookie("_fbp"),
    fbc = cookie("_fbc");
  return {
    consentId: memoryId,
    sourceUrl: location.origin + location.pathname,
    ...(fbp && /^fb\.1\.\d{13}\.\d{1,30}$/.test(fbp) ? { fbp } : {}),
    ...(fbc && /^fb\.1\.\d{13}\.[A-Za-z0-9_-]{1,200}$/.test(fbc) ? { fbc } : {}),
  };
}
function sendBrowser(event: MetaBrowserEvent) {
  if (event.test || !isMetaTrackingEnabled()) return;
  syncMetaPixel();
  const state = window.__adfMeta;
  if (!state?.granted || !state.initialized) return;
  const key = "adf.meta.event.v2." + event.eventId;
  if (state.sent.has(key)) return;
  try {
    if (
      event.eventName !== "PageView" &&
      event.eventName !== "ViewContent" &&
      localStorage.getItem(key)
    )
      return;
  } catch {
    /* Memory fallback. */
  }
  const data = event.value === undefined ? {} : { value: event.value, currency: "INR" };
  try {
    state.pixel("trackSingle", META_PIXEL_ID, event.eventName, data, { eventID: event.eventId });
    state.sent.add(key);
    if (
      event.eventName === "Donate" ||
      event.eventName === "Purchase" ||
      event.eventName === "InitiateCheckout"
    ) {
      try {
        localStorage.setItem(key, "1");
      } catch {
        /* Memory deduplication remains. */
      }
    }
  } catch {
    /* A blocked Pixel cannot prevent the server event. */
  }
}
export function trackMetaPage(pathname: string) {
  if (typeof window === "undefined") return;
  syncMetaPixel(pathname);
  if (window.__adfMetaPagePath === pathname) return;
  window.__adfMetaPagePath = pathname;
  if (!isMetaTrackingEnabled(pathname)) return;
  const names: ("PageView" | "ViewContent")[] = [
    "PageView",
    ...(metaCampaignPaths.has(pathname) ? ["ViewContent" as const] : []),
  ];
  for (const eventName of names) {
    const event = {
      eventName,
      eventId: crypto.randomUUID(),
      eventTime: Math.floor(Date.now() / 1000),
      test: false,
    };
    const context = getMetaContext();
    if (context)
      void post("events", {
        ...context,
        eventName,
        eventId: event.eventId,
        eventTime: event.eventTime,
      }).catch(() => {});
    sendBrowser(event);
  }
}
export function trackMetaCheckout(result: PaymentResult) {
  if (result.meta?.eventName === "InitiateCheckout" && result.status === "created")
    sendBrowser(result.meta);
}
export async function trackMetaDonate(result: PaymentResult) {
  if (
    !isCapturedDonation(result) ||
    result.receipt.test !== false ||
    !isMetaTrackingEnabled() ||
    !Number.isSafeInteger(result.amount) ||
    result.amount <= 0 ||
    !result.receipt.paymentId
  )
    return;
  const event =
    result.meta?.eventName === "Donate"
      ? result.meta
      : {
          eventName: "Donate" as const,
          eventId: donationEventId(result.receipt.paymentId),
          eventTime: Math.floor(Date.parse(result.receipt.date) / 1000),
          value: result.amount / 100,
          test: false,
        };
  const send = () => {
    sendBrowser(event);
    const purchase = purchaseForDonation(event);
    if (
      purchase &&
      purchase.eventId === result.receipt.paymentId &&
      purchase.value === result.amount / 100
    )
      sendBrowser(purchase);
  };
  if (navigator.locks) {
    try {
      await navigator.locks.request(event.eventId, { signal: AbortSignal.timeout(1000) }, send);
    } catch {
      /* Server delivery remains available if a browser lock is unavailable. */
    }
  } else send();
}
