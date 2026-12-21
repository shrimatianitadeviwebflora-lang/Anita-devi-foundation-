import { z } from "zod";
import type { Locale } from "@/lib/i18n";

export const DONATION_PRESETS = [251, 501, 1101, 2501, 5001, 11000, 21000] as const;
export function isDonationPreset(amount: number) {
  return DONATION_PRESETS.some((preset) => preset === amount);
}

export const DEFAULT_PRESET = 501;
export const MIN_DONATION_RUPEES = 10;
export const MAX_DONATION_RUPEES = 1_000_000;
export const DONATION_CAUSES = ["food", "women", "cow", "nature", "general"] as const;

export const PAN_PATTERN = /^[A-Z]{5}[0-9]{4}[A-Z]$/;

export function createDonationInputSchema(locale: Locale = "en") {
  const hi = locale === "hi";
  return z
    .object({
      cause: z.enum(DONATION_CAUSES),
      amount: z
        .number()
        .int(hi ? "कृपया पूर्ण रुपये की राशि लिखें" : "Please enter a whole rupee amount")
        .min(
          MIN_DONATION_RUPEES,
          hi
            ? `न्यूनतम दान राशि ₹${MIN_DONATION_RUPEES} है`
            : `Please enter at least ₹${MIN_DONATION_RUPEES}`,
        )
        .max(
          MAX_DONATION_RUPEES,
          hi
            ? "बड़ी राशि के दान के लिए कृपया हमसे संपर्क करें"
            : "For donations above ₹10,00,000, please contact us directly",
        ),
      firstName: z
        .string()
        .trim()
        .min(1, hi ? "कृपया अपना पूरा नाम लिखें" : "Please enter your full name")
        .max(60),
      lastName: z.string().trim().max(60).optional(),
      email: z
        .string()
        .trim()
        .email(hi ? "कृपया सही ईमेल पता लिखें" : "Please enter a valid email address")
        .max(120),
      phone: z
        .string()
        .trim()
        .regex(
          /^(\+91[\s-]?)?[6-9]\d{9}$/,
          hi
            ? "कृपया 10 अंकों का सही भारतीय मोबाइल नंबर लिखें"
            : "Please enter a 10-digit Indian mobile number",
        ),
      wants80g: z.boolean(),
      pan: z.string().trim().toUpperCase().optional(),
      address: z.string().trim().max(300).optional(),
    })
    .superRefine((d, ctx) => {
      if (!d.wants80g) return;
      if (!d.pan || !PAN_PATTERN.test(d.pan)) {
        ctx.addIssue({
          code: "custom",
          path: ["pan"],
          message: hi
            ? "कृपया सही PAN लिखें, जैसे ABCDE1234F"
            : "Please enter a valid PAN (for example, ABCDE1234F)",
        });
      }
      if (!d.address || d.address.length < 10) {
        ctx.addIssue({
          code: "custom",
          path: ["address"],
          message: hi
            ? "80G प्रमाणपत्र के लिए कृपया अपना पूरा पता लिखें"
            : "Please enter your full address for the 80G certificate",
        });
      }
    });
}

export const donationInputSchema = createDonationInputSchema("en");

export type DonationInput = z.infer<typeof donationInputSchema>;

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export const formatINR = (rupees: number) => inrFormatter.format(rupees);
