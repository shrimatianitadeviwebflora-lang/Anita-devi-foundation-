import { describe, expect, it } from "vitest";
import { DONATION_PRESETS, donationInputSchema } from "@/lib/donation-rules";

const base = {
  cause: "food" as const,
  amount: 501,
  firstName: "Asha",
  email: "asha@example.com",
  phone: "9876543210",
  wants80g: false,
};

describe("donation rules", () => {
  it("keeps the approved donation amounts in display order", () => {
    expect([...DONATION_PRESETS]).toEqual([251, 501, 1101, 2501, 5001, 11000, 21000]);
  });
  it("requires PAN and address only when an 80G certificate is requested", () => {
    expect(donationInputSchema.safeParse(base).success).toBe(true);
    expect(donationInputSchema.safeParse({ ...base, wants80g: true }).success).toBe(false);
    expect(
      donationInputSchema.safeParse({
        ...base,
        wants80g: true,
        pan: "abhcs6171p",
        address: "12 Main Road, Delhi 110036",
      }).success,
    ).toBe(true);
  });
  it("rejects amounts below the minimum", () => {
    expect(donationInputSchema.safeParse({ ...base, amount: 5 }).success).toBe(false);
  });
});
