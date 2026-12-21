import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { I18nProvider } from "@/lib/i18n";
import type { PaymentResult } from "@/lib/payment";
import { META_PIXEL_ID, trackMetaDonate } from "@/components/donation/meta-pixel";
import { PaymentStep } from "@/components/donation/PaymentStep";

function makeCapturedResult(reference: string): PaymentResult {
  return {
    reference,
    amount: 50100,
    cause: "food",
    status: "captured",
    receipt: {
      number: reference,
      name: "Asha Devi",
      date: "2026-12-22T00:00:00.000Z",
      paymentId: "pay_sensitive123",
      test: false,
      taxRequested: true,
    },
  };
}

describe("Meta Donate pixel tracking", () => {
  beforeEach(() => {
    sessionStorage.clear();
    delete window.fbq;
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    sessionStorage.clear();
    delete window.fbq;
  });

  it("ignores non-captured statuses and captured results without a receipt", () => {
    const fbq = vi.fn();
    window.fbq = fbq;

    for (const status of [
      "created",
      "pending",
      "authorized",
      "failed",
      "cancelled",
      "expired",
    ] as const) {
      trackMetaDonate({ reference: `ADF-${status}`, amount: 50100, cause: "food", status });
    }
    trackMetaDonate({
      reference: "ADF-no-receipt",
      amount: 50100,
      cause: "food",
      status: "captured",
    });

    expect(fbq).not.toHaveBeenCalled();
  });

  it("fires Donate once for pixel 2202790307779055 with no donor details, payment IDs, or amounts", () => {
    const fbq = vi.fn();
    window.fbq = fbq;
    const result = makeCapturedResult("ADF-unique-unit-1");

    trackMetaDonate(result);
    trackMetaDonate(result);

    expect(fbq).toHaveBeenCalledTimes(1);
    expect(fbq).toHaveBeenCalledWith("trackSingle", META_PIXEL_ID, "Donate");
    expect(fbq.mock.calls[0]).toHaveLength(3);
    const serialized = JSON.stringify(fbq.mock.calls[0]);
    expect(serialized).not.toContain("Asha Devi");
    expect(serialized).not.toContain("pay_sensitive123");
    expect(serialized).not.toContain("50100");
  });

  it("does not double count when PaymentStep recovers the same captured donation after reload", async () => {
    const fbq = vi.fn();
    window.fbq = fbq;
    const reference = "ADF-recover-dedupe-1";
    const token = "11111111-1111-4111-8111-111111111111";

    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json(makeCapturedResult(reference))),
    );

    const view = render(
      <I18nProvider initialLocale="en">
        <PaymentStep session={{ token }} onClose={vi.fn()} onEdit={vi.fn()} />
      </I18nProvider>,
    );

    expect(await screen.findByText("Payment verified. Your receipt is ready.")).toBeInTheDocument();
    expect(fbq).toHaveBeenCalledTimes(1);
    expect(fbq).toHaveBeenCalledWith("trackSingle", "2202790307779055", "Donate");

    // Simulate a page reload / recovery remount for the same donation reference.
    view.unmount();
    render(
      <I18nProvider initialLocale="en">
        <PaymentStep session={{ token }} onClose={vi.fn()} onEdit={vi.fn()} />
      </I18nProvider>,
    );

    expect(await screen.findByText("Payment verified. Your receipt is ready.")).toBeInTheDocument();
    expect(fbq).toHaveBeenCalledTimes(1);
  });

  it("keeps payment confirmation working when fbq throws or is blocked", async () => {
    window.fbq = vi.fn(() => {
      throw new Error("blocked");
    });
    const reference = "ADF-fbq-error-1";
    const token = "22222222-2222-4222-8222-222222222222";

    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json(makeCapturedResult(reference))),
    );

    render(
      <I18nProvider initialLocale="en">
        <PaymentStep session={{ token }} onClose={vi.fn()} onEdit={vi.fn()} />
      </I18nProvider>,
    );

    expect(await screen.findByText("Payment verified. Your receipt is ready.")).toBeInTheDocument();
  });
});
