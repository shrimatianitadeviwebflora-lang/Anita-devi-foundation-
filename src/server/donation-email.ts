import { formatINR } from "../lib/donation-rules";
import type { PaymentResult } from "../lib/payment";

export type DonationEmailConfig = {
  apiKey: string;
  alertMailboxId: string;
  receiptMailboxId: string;
  alertTo: string;
  testTo: string;
};

export const donationEmailKinds = ["alert", "receipt"] as const;

const causeLabels: Record<PaymentResult["cause"], string> = {
  food: "Hunger relief",
  women: "Women empowerment",
  cow: "Gau Seva",
  nature: "Nature care",
  general: "General fund",
};

export async function sendDonationEmail(
  config: DonationEmailConfig,
  kind: (typeof donationEmailKinds)[number],
  donorEmail: string,
  donation: PaymentResult & { receipt: NonNullable<PaymentResult["receipt"]> },
) {
  const { receipt } = donation;
  const alert = kind === "alert";
  const mailboxId = alert ? config.alertMailboxId : config.receiptMailboxId;
  const to = receipt.test ? config.testTo : alert ? config.alertTo : donorEmail;
  if (!to || !mailboxId || !config.apiKey || config.alertMailboxId === config.receiptMailboxId)
    throw Error("Donation email configuration");
  const date = new Intl.DateTimeFormat("en-IN", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  }).format(new Date(receipt.date));
  const amount = formatINR(donation.amount / 100);
  const rows = [
    ["Donor", receipt.name],
    ["Cause", causeLabels[donation.cause]],
    ["Verified on", date + " (IST)"],
    ["Receipt reference", receipt.number],
    ["Payment ID", receipt.paymentId],
  ] as const;
  const details = [`Amount: ${amount}`, ...rows.map(([label, value]) => `${label}: ${value}`)].join(
    "\n",
  );
  const subject = alert ? "New donation received" : "Your donation receipt";
  const identifier = `${subject} | ${receipt.number}`;
  const text = alert
    ? [
        receipt.test ? "A test donation was confirmed." : "An online donation was confirmed.",
        details,
        `Donor email: ${donorEmail}`,
      ].join("\n\n")
    : [
        `Dear ${receipt.name},`,
        receipt.test
          ? "Your test receipt is attached."
          : "Thank you for supporting Shrimati Anita Devi Foundation. Your donation receipt is attached.",
        details,
        "The foundation reviews requests for an 80G certificate separately.",
      ].join("\n\n");
  let attachments;
  if (!alert) {
    const { donationReceiptPdf } = await import("./donation-receipt-pdf");
    attachments = [
      {
        filename: `Donation-receipt-${receipt.number}.pdf`,
        contentType: "application/pdf",
        content: await donationReceiptPdf({
          amount: "INR " + amount.replace(/^₹\s*/, ""),
          reference: receipt.number,
          donorName: receipt.name,
          donorEmail,
          cause: causeLabels[donation.cause],
          verifiedAt: date + " (IST)",
          paymentId: receipt.paymentId,
          taxRequested: receipt.taxRequested,
          test: receipt.test,
        }),
      },
    ];
  }
  const response = await fetch(
    `https://api.mail.hostinger.com/api/v1/mailboxes/${encodeURIComponent(mailboxId)}/send`,
    {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(8000),
      headers: {
        authorization: "Bearer " + config.apiKey,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        to: [to],
        displayName: "Shrimati Anita Devi Foundation",
        subject: (receipt.test ? "[TEST] " : "") + identifier,
        text,
        ...(attachments ? { attachments } : {}),
      }),
    },
  );
  if (response.status !== 204) console.warn("Donation email rejected", kind, response.status);
  return response.status === 204;
}
