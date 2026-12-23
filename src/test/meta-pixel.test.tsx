import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { PaymentResult } from "@/lib/payment";

const id = "2202790307779055";
const result: PaymentResult = {
  status: "captured",
  reference: "ADF-sensitive321",
  amount: 50125,
  cause: "food",
  receipt: {
    number: "ADF-sensitive321",
    name: "Asha Devi",
    date: "2026-12-22T00:00:00.000Z",
    paymentId: "pay_sensitive123",
    test: false,
    taxRequested: true,
  },
};

let pixel: typeof import("@/components/donation/meta-pixel");
const donateCalls = (fbq: ReturnType<typeof vi.fn>) =>
  fbq.mock.calls.filter((args) => args[2] === "Donate");

describe("Meta Donate pixel tracking", () => {
  beforeEach(async () => {
    vi.resetModules();
    pixel = await import("@/components/donation/meta-pixel");
  });

  afterEach(() => {
    cleanup();
    localStorage.clear();
    sessionStorage.clear();
    document.querySelector('script[src*="connect.facebook.net"]')?.remove();
    delete window.fbq;
    delete window._fbq;
  });

  it("opens settings on request and only loads the Pixel after opt-in", async () => {
    const { MetaPixelConsent } = await import("@/components/site/MetaPixelConsent");
    const { I18nProvider: Provider } = await import("@/lib/i18n");
    render(
      <Provider initialLocale="en">
        <MetaPixelConsent />
      </Provider>,
    );

    pixel.trackMetaDonate(result);
    expect(window.fbq).toBeUndefined();
    expect(document.querySelector('script[src*="connect.facebook.net"]')).toBeNull();
    expect(screen.queryByRole("complementary", { name: "Ad measurement" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Ad measurement settings" }));
    fireEvent.click(screen.getByRole("button", { name: "Decline" }));
    expect(window.fbq).toBeUndefined();
    fireEvent.click(screen.getByRole("button", { name: "Ad measurement settings" }));
    fireEvent.click(screen.getByRole("button", { name: "Allow ad measurement" }));
    expect(window.fbq?.queue).toEqual([
      ["consent", "grant"],
      ["set", "autoConfig", false, id],
      ["init", id],
      ["trackSingle", id, "PageView"],
    ]);
    pixel.saveMetaConsent("denied");
    pixel.trackMetaDonate(result);
    pixel.saveMetaConsent("granted");
    expect(window.fbq?.queue?.slice(4)).toEqual([
      ["consent", "revoke"],
      ["consent", "grant"],
    ]);
    expect(document.querySelectorAll('script[src*="connect.facebook.net"]')).toHaveLength(1);
  });

  it("ignores pending, authorized, failure, cancellation, test mode and capture without a matching receipt", () => {
    const fbq = vi.fn();
    window.fbq = fbq;
    pixel.saveMetaConsent("granted");

    for (const status of ["pending", "authorized", "failed", "cancelled"] as const)
      pixel.trackMetaDonate({ ...result, status });
    pixel.trackMetaDonate({ ...result, reference: "ADF-mismatch" });
    pixel.trackMetaDonate({ ...result, receipt: { ...result.receipt!, test: true } });
    expect(donateCalls(fbq)).toEqual([]);
  });

  it("sends only rupees and INR for a verified donation and deduplicates repeat calls and reloads", async () => {
    const fbq = vi.fn();
    window.fbq = fbq;
    pixel.saveMetaConsent("granted");
    pixel.trackMetaDonate(result);
    pixel.trackMetaDonate(result);

    vi.resetModules();
    const reloaded = await import("@/components/donation/meta-pixel");
    reloaded.trackMetaDonate(result);
    expect(donateCalls(fbq)).toEqual([
      ["trackSingle", id, "Donate", { value: 501.25, currency: "INR" }],
    ]);
  });

  it("omits both optional parameters when the amount is unknown and tolerates a blocked Pixel", () => {
    const fbq = vi.fn();
    window.fbq = fbq;
    pixel.saveMetaConsent("granted");
    pixel.trackMetaDonate({ ...result, amount: 0 });
    expect(donateCalls(fbq)).toEqual([["trackSingle", id, "Donate"]]);

    fbq.mockImplementation(() => {
      throw Error("blocked");
    });
    expect(() =>
      pixel.trackMetaDonate({
        ...result,
        reference: "ADF-second",
        receipt: { ...result.receipt!, number: "ADF-second" },
      }),
    ).not.toThrow();
  });
});
