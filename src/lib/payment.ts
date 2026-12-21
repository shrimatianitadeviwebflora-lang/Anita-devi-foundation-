import type { DonationInput } from "./donation-rules";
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
  receipt?: {
    number: string;
    name: string;
    paymentId: string;
    date: string;
    test: boolean;
    taxRequested: boolean;
  };
};
