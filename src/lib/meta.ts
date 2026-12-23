// Shared non-secret contract. Keep provider credentials exclusively under src/server.
export const META_PIXEL_ID = "2202790307779055";
// Ads and automatic measurement are restricted to the donation landing page.
// Both client and server enforce this boundary, including the trailing-slash URL.
export const metaCampaignPaths = new Set(["/donate", "/donate/"]);
export const metaPagePaths = new Set(metaCampaignPaths);
export type MetaEventName = "PageView" | "ViewContent" | "InitiateCheckout" | "Donate";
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
