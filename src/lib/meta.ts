// Shared non-secret contract. Keep provider credentials exclusively under src/server.
export const META_PIXEL_ID = "2202790307779055";
export const metaCampaignPaths = new Set([
  "/donate",
  "/donation",
  "/food-donation",
  "/cow-donation",
  "/women-empowerment",
  "/nature-care",
  "/what-we-do",
]);
export const metaPagePaths = new Set([
  "/",
  "/about",
  "/contact",
  "/gallery",
  "/transparency",
  "/get-involved",
  "/blog",
  "/category/blog",
  "/80g-certificate",
  "/donation-confirmation",
  "/donor-dashboard",
  "/account-details",
  "/terms-and-conditions",
  "/refund-cancellation",
  "/disclaimers",
  "/privacy-policy-2",
  ...metaCampaignPaths,
]);
export type MetaEventName = "PageView" | "ViewContent" | "InitiateCheckout" | "Donate";
export type MetaBrowserEvent = {
  eventName: MetaEventName;
  eventId: string;
  eventTime: number;
  test: boolean;
  value?: number;
};
export type MetaContextInput = {
  consentId: string;
  sourceUrl: string;
  fbp?: string;
  fbc?: string;
};
export const donationEventId = (payment: string) => "donate:" + payment;
