import { org, causeById } from "@/content/site";
import { getUi } from "@/content/ui";
import { formatINR } from "@/lib/donation-rules";
import type { PaymentResult } from "@/lib/payment";

// A portable, printable receipt with no scripts, network requests or donor tax data.
export function receiptDocument(record: PaymentResult, hi: boolean) {
  const r = record.receipt;
  if (record.status !== "captured" || !r || r.number !== record.reference)
    throw Error("Unverified donation");
  const locale = hi ? "hi" : "en";
  const t = (a: string, b: string) => (hi ? b : a);
  const title = r.test ? "TEST PAYMENT" : t("Donation receipt", "दान रसीद");
  const rows = [
    [t("Donor", "दाता"), r.name],
    [
      t("Purpose", "उद्देश्य"),
      (record.cause === "general"
        ? getUi(locale).donate.generalCauseTitle
        : causeById(record.cause, locale)?.title) ?? record.cause,
    ],
    [
      t("Verified on", "पुष्टि की तारीख"),
      new Date(r.date).toLocaleString(hi ? "hi-IN" : "en-IN", {
        dateStyle: "long",
        timeStyle: "short",
        timeZone: "Asia/Kolkata",
      }) + " IST",
    ],
    [t("Receipt number", "रसीद संख्या"), r.number],
    [t("Payment ID", "भुगतान आईडी"), r.paymentId],
  ] as const;
  const escape = (text: string) =>
    text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  return `<!doctype html><html lang="${locale}"><meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
  <title>${title} · ${escape(r.number)}</title>
  <style>
  *{box-sizing:border-box}body{margin:0;background:#f4f8f5;color:#06260e;font:16px/1.5 system-ui,sans-serif}
  main{max-width:42rem;margin:5vh auto;padding:clamp(1.25rem,6vw,3rem);border-top:6px solid #087a35;background:white;overflow-wrap:anywhere}
  header{font-weight:700;color:#087a35}h1{font-size:1.5rem;margin:2rem 0 0}strong{font-size:2.4rem}
  dl{margin-block:1.8rem}div{border-top:1px solid #d5e5da;padding:.75rem 0;display:flex;flex-wrap:wrap;gap:.25rem 1rem;justify-content:space-between}dt,footer{color:#45584c}dd{font-weight:600;margin:0}
  footer{font-size:.875rem;border-top:1px solid #d5e5da;padding-top:1rem}@media print{body{background:white}main{margin:0 auto}}
  </style>
  <main><header>${escape(org.name)}</header><h1>${title}</h1><strong>${formatINR(record.amount / 100)}</strong>
  <dl>${rows.map(([label, value]) => `<div><dt>${label}</dt><dd>${escape(value)}</dd></div>`).join("")}</dl>
  <footer>${r.test ? t("Test transaction only. No donation was made.", "यह केवल परीक्षण है। कोई दान नहीं हुआ।") : t("Thank you for your donation. This acknowledgement is separate from an 80G certificate.", "आपके दान के लिए धन्यवाद। यह पावती 80G प्रमाणपत्र से अलग है।")}<p>${escape(org.email)}</p></footer></main></html>`;
}
