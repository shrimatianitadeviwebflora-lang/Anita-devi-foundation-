// Shared non-secret contract. Keep provider credentials exclusively under src/server.
export const META_PIXEL_ID = "2202790307779055";
// Ads and automatic measurement are restricted to the donation landing page.
// Both client and server enforce this boundary, including the trailing-slash URL.
export const metaCampaignPaths = new Set(["/donate", "/donate/"]);
export const metaPagePaths = new Set(metaCampaignPaths);
export type MetaEventName = "PageView" | "ViewContent" | "InitiateCheckout" | "Donate" | "Purchase";
export type MetaBrowserEvent = {
  eventName: MetaEventName;
  eventId: string;
  eventTime: number;
  test: boolean;
  value?: number;
};
export type MetaContextInput = {
  // Historical field name: an opaque withdrawal ID, not proof of an opt-in.
  consentId: string;
  sourceUrl: string;
  fbp?: string;
  fbc?: string;
};
export const donationEventId = (payment: string) => "donate:" + payment;

// A single capture still drives the existing Donate ad set. Purchase uses the
// unprefixed Razorpay ID, identically in the browser and in the durable outbox.
export function purchaseForDonation(event: MetaBrowserEvent): MetaBrowserEvent | undefined {
  if (event.eventName !== "Donate" || !/^donate:pay_[a-zA-Z0-9]{5,64}$/.test(event.eventId)) return;
  if (event.value === undefined || !Number.isFinite(event.value) || event.value <= 0) return;
  return { ...event, eventName: "Purchase", eventId: event.eventId.slice("donate:".length) };
}
