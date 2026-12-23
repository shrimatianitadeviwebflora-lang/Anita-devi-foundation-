import type { DonationInput } from "./donation-rules";
import type { MetaBrowserEvent } from "./meta";
export type PaymentStatus =
  "created" | "pending" | "authorized" | "captured" | "failed" | "cancelled" | "expired";
export type DonationRequest = DonationInput & { dedication: string };
export type PaymentProof = {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
};
export type PaymentResult = {
  reference: string;
  amount: number;
  cause: DonationInput["cause"];
  status: PaymentStatus;
  timedOut?: boolean;
  orderId?: string;
  key?: string;
  meta?: MetaBrowserEvent;
  receipt?: {
    number: string;
    name: string;
    paymentId: string;
    date: string;
    test: boolean;
    taxRequested: boolean;
  };
};

export type CapturedDonation = PaymentResult & {
  status: "captured";
  receipt: NonNullable<PaymentResult["receipt"]>;
};

export function isCapturedDonation(result: PaymentResult): result is CapturedDonation {
  return (
    result.status === "captured" &&
    !!result.reference &&
    result.receipt?.number === result.reference
  );
}
