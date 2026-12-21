import type { PaymentResult } from "@/lib/payment";

export const META_PIXEL_ID = "2202790307779055";
const trackedReferences = new Set<string>();
const storagePrefix = "adf.meta.donate.v1.";

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

/**
 * Fires the Meta standard Donate browser event once per confirmed donation
 * reference, omitting donor details, payment IDs, and amounts.
 */
export function trackMetaDonate(result: PaymentResult) {
  if (result.status !== "captured" || !result.receipt) return;
  const reference = result.reference || result.receipt.number;
  if (!reference || trackedReferences.has(reference)) return;

  const storageKey = storagePrefix + reference;
  try {
    if (sessionStorage.getItem(storageKey)) {
      trackedReferences.add(reference);
      return;
    }
  } catch {
    /* Fall back to in-memory deduplication when sessionStorage is unavailable. */
  }

  const fbq = typeof window !== "undefined" ? window.fbq : undefined;
  if (typeof fbq !== "function") return;

  try {
    fbq("trackSingle", META_PIXEL_ID, "Donate");
    trackedReferences.add(reference);
    try {
      sessionStorage.setItem(storageKey, "1");
    } catch {
      /* Ignore storage quota or private-mode restrictions. */
    }
  } catch {
    /* Never let analytics failures affect donation confirmation. */
  }
}
