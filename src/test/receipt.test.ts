import { expect, it } from "vitest";
import type { PaymentResult } from "@/lib/payment";
import { receiptDocument } from "@/components/donation/receipt";

const record: PaymentResult = {
  reference: "ADF-fixture",
  amount: 50100,
  cause: "food",
  status: "captured",
  receipt: {
    name: "Asha <b>Devi</b>",
    test: true,
    number: "ADF-fixture",
    paymentId: "pay_fixture",
    date: "2026-12-01T00:00:00Z",
    taxRequested: true,
  },
};
it("only renders receipts for matching verified donations", () => {
  expect(() => receiptDocument({ ...record, status: "authorized" }, false)).toThrow();
  expect(() => receiptDocument({ ...record, reference: "different" }, false)).toThrow();
});
it("prints a labelled test acknowledgement with escaped donor text and no external resources", () => {
  for (const hi of [true, false]) {
    const doc = new DOMParser().parseFromString(receiptDocument(record, hi), "text/html");
    expect(doc.body.textContent).toContain("Asha <b>Devi</b>");
    expect(doc.body.textContent).toContain("₹501");
    expect(doc.body.textContent).toContain("TEST PAYMENT");
    expect(doc.querySelector("b,script,img,link")).toBeNull();
    expect(doc.documentElement.lang).toBe(hi ? "hi" : "en");
  }
});
