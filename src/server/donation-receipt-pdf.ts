import fontkit from "@pdf-lib/fontkit";
import hindiFont from "@fontsource/noto-sans-devanagari/files/noto-sans-devanagari-devanagari-400-normal.woff?inline";
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
// Fontkit's Indic layout engine uses the Babel generator runtime.
import "regenerator-runtime/runtime.js";
import logo from "../assets/foundation_logo_receipt.png?inline";

const ink = rgb(0.05, 0.14, 0.08);
const green = rgb(0.03, 0.48, 0.21);
const greenDark = rgb(0.02, 0.34, 0.15);
const muted = rgb(0.35, 0.42, 0.38);
const rule = rgb(0.86, 0.91, 0.88);
const mint = rgb(0.93, 0.98, 0.95);
const cardBg = rgb(0.98, 0.99, 0.985);
const white = rgb(1, 1, 1);

export type DonationReceiptPdfInput = {
  amount: string;
  reference: string;
  donorName: string;
  donorEmail: string;
  cause: string;
  verifiedAt: string;
  paymentId: string;
  taxRequested: boolean;
  test: boolean;
};

function drawMixedText(
  page: PDFPage,
  value: string,
  x: number,
  y: number,
  maxSize: number,
  maxWidth: number,
  regular: PDFFont,
  hindi: PDFFont,
  latinCharacters: Set<number>,
  hindiCharacters: Set<number>,
  color = ink,
) {
  const runs: { value: string; font: PDFFont }[] = [];
  for (const character of value.normalize("NFC").replace(/\s+/g, " ")) {
    const code = character.codePointAt(0)!;
    const font = hindiCharacters.has(code) && !latinCharacters.has(code) ? hindi : regular;
    const printable = font === hindi || latinCharacters.has(code) ? character : "?";
    const last = runs.at(-1);
    if (last?.font === font) last.value += printable;
    else runs.push({ font, value: printable });
  }
  const width = runs.reduce((total, run) => total + run.font.widthOfTextAtSize(run.value, maxSize), 0);
  const size = width > maxWidth ? (maxSize * maxWidth) / width : maxSize;
  let cursor = x;
  for (const run of runs) {
    page.drawText(run.value, { x: cursor, y, size, font: run.font, color });
    cursor += run.font.widthOfTextAtSize(run.value, size);
  }
}

function drawWrappedText(
  page: PDFPage,
  text: string,
  x: number,
  startY: number,
  maxWidth: number,
  lineHeight: number,
  size: number,
  font: PDFFont,
  color = ink,
) {
  const words = text.split(/\s+/);
  let line = "";
  let y = startY;
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, size) > maxWidth && line) {
      page.drawText(line, { x, y, size, font, color });
      line = word;
      y -= lineHeight;
    } else {
      line = candidate;
    }
  }
  if (line) {
    page.drawText(line, { x, y, size, font, color });
    y -= lineHeight;
  }
  return y;
}

export async function donationReceiptPdf({
  amount,
  reference,
  donorName,
  donorEmail,
  cause,
  verifiedAt,
  paymentId,
  taxRequested,
  test,
}: DonationReceiptPdfInput) {
  const pdf = await PDFDocument.create({ updateMetadata: false });
  pdf.setTitle(`Donation receipt ${reference}`);
  pdf.setAuthor("Shrimati Anita Devi Foundation");
  pdf.registerFontkit(fontkit);
  const [regular, bold, italic, hindi, mark] = await Promise.all([
    pdf.embedFont(StandardFonts.Helvetica),
    pdf.embedFont(StandardFonts.HelveticaBold),
    pdf.embedFont(StandardFonts.HelveticaOblique),
    pdf.embedFont(hindiFont, { subset: true }),
    pdf.embedPng(logo),
  ]);
  const latinCharacters = new Set(regular.getCharacterSet());
  const hindiCharacters = new Set(hindi.getCharacterSet());

  const page = pdf.addPage([595, 842]);
  const margin = 40;
  const contentWidth = 515;

  const text = (value: string, x: number, y: number, size: number, font = regular, color = ink) =>
    page.drawText(value, { x, y, size, font, color });
  const textRight = (
    value: string,
    rightX: number,
    y: number,
    size: number,
    font = regular,
    color = ink,
  ) => {
    const w = font.widthOfTextAtSize(value, size);
    page.drawText(value, { x: rightX - w, y, size, font, color });
  };
  const hLine = (y: number, x1 = margin, x2 = margin + contentWidth, thickness = 0.6) =>
    page.drawLine({ start: { x: x1, y }, end: { x: x2, y }, thickness, color: rule });

  // Subtle outer page frame & top brand bar
  page.drawRectangle({
    x: 20,
    y: 20,
    width: 555,
    height: 802,
    borderColor: rule,
    borderWidth: 1,
    color: white,
  });
  page.drawRectangle({ x: 20, y: 814, width: 555, height: 8, color: green });

  // Header: Logo + Organization Details
  const logoDims = mark.scaleToFit(155, 56);
  page.drawImage(mark, { x: margin, y: 742, ...logoDims });

  const rightEdge = margin + contentWidth;
  textRight("SHRIMATI ANITA DEVI FOUNDATION", rightEdge, 782, 14.5, bold, ink);
  textRight("REGISTERED NGO  |  HELP NEEDY PEOPLE", rightEdge, 767, 8.5, bold, green);
  textRight(
    "Reg. No: U85300BR2022NPL055854  |  DARPAN ID: BR/2022/0324165  |  PAN: ABHCS6171P",
    rightEdge,
    753,
    7.5,
    regular,
    muted,
  );
  textRight(
    "H.O. Khasra No. 85, 1st Floor, Village Budh Pur Bija Pur, North West Delhi - 110036",
    rightEdge,
    741,
    7.5,
    regular,
    muted,
  );

  hLine(726, margin, rightEdge, 1);

  // Receipt Status Banner
  page.drawRectangle({
    x: margin,
    y: 654,
    width: contentWidth,
    height: 58,
    color: mint,
    borderColor: rule,
    borderWidth: 0.75,
  });
  page.drawRectangle({ x: margin, y: 654, width: 4, height: 58, color: green });

  text("RECEIPT REFERENCE", margin + 16, 692, 8, bold, muted);
  drawMixedText(
    page,
    reference,
    margin + 16,
    671,
    12,
    290,
    bold,
    hindi,
    latinCharacters,
    hindiCharacters,
    ink,
  );

  const badgeLabel = test ? "TEST DONATION RECEIPT" : "DONATION RECEIPT";
  const badgeW = bold.widthOfTextAtSize(badgeLabel, 8.5) + 20;
  page.drawRectangle({
    x: rightEdge - badgeW - 14,
    y: 684,
    width: badgeW,
    height: 18,
    color: green,
  });
  textRight(badgeLabel, rightEdge - 24, 689.5, 8.5, bold, white);
  textRight(
    taxRequested ? "80G TAX EXEMPTION REQUESTED" : "OFFICIAL PAYMENT ACKNOWLEDGEMENT",
    rightEdge - 14,
    667,
    8,
    bold,
    greenDark,
  );

  // Amount Highlight Card
  page.drawRectangle({
    x: margin,
    y: 578,
    width: contentWidth,
    height: 62,
    color: cardBg,
    borderColor: rule,
    borderWidth: 0.75,
  });
  text(test ? "TEST AMOUNT" : "DONATION AMOUNT RECEIVED", margin + 16, 620, 8, bold, green);
  text(amount, margin + 16, 591, 24, bold, ink);
  textRight("PAYMENT STATUS", rightEdge - 16, 620, 8, bold, muted);
  textRight("VERIFIED & CAPTURED", rightEdge - 16, 597, 10.5, bold, green);

  // Two-column Structured Donation Details Grid
  const col1X = margin;
  const col2X = margin + 270;
  const colWidth = 242;
  const gridRows: readonly [readonly [string, string], readonly [string, string]][] = [
    [
      ["DONOR NAME", donorName],
      ["CAUSE / PROGRAMME", cause],
    ],
    [
      ["DONOR EMAIL", donorEmail],
      ["DONATION DATE & TIME", verifiedAt],
    ],
    [
      ["PAYMENT ID", paymentId],
      ["PAYMENT METHOD", "Online (Razorpay)"],
    ],
    [
      ["RECEIPT NO.", reference],
      ["80G CERTIFICATE", taxRequested ? "Requested (reviewed separately)" : "Standard receipt"],
    ],
  ];

  let rowY = 542;
  for (const [left, right] of gridRows) {
    text(left[0], col1X, rowY, 8, bold, muted);
    drawMixedText(
      page,
      left[1],
      col1X,
      rowY - 16,
      10.5,
      colWidth,
      bold,
      hindi,
      latinCharacters,
      hindiCharacters,
      ink,
    );

    text(right[0], col2X, rowY, 8, bold, muted);
    drawMixedText(
      page,
      right[1],
      col2X,
      rowY - 16,
      10.5,
      colWidth,
      regular,
      hindi,
      latinCharacters,
      hindiCharacters,
      ink,
    );

    hLine(rowY - 28, margin, rightEdge, 0.6);
    rowY -= 50;
  }

  // Thank You & 80G Tax Note Box
  page.drawRectangle({
    x: margin,
    y: 214,
    width: contentWidth,
    height: 112,
    color: mint,
    borderColor: rule,
    borderWidth: 0.75,
  });
  const salutation = test
    ? "Test transaction — no actual donation was made."
    : "Thank you for your generous contribution!";
  text(salutation, margin + 14, 304, 10, bold, ink);
  drawWrappedText(
    page,
    "Your support helps us create a lasting, positive impact for communities in need. All eligible donations qualify for tax deduction under Section 80G of the Income Tax Act, 1961. This document serves as your official payment acknowledgement; requests for an 80G certificate are reviewed separately. Please keep this receipt for your records.",
    margin + 14,
    287,
    contentWidth - 28,
    13,
    8.5,
    regular,
    muted,
  );

  // Bottom Cards: Verification / Impact & Authorized Signatory
  page.drawRectangle({
    x: margin,
    y: 96,
    width: 248,
    height: 98,
    color: cardBg,
    borderColor: rule,
    borderWidth: 0.75,
  });
  text("VERIFY OR CONTACT US", margin + 14, 174, 8.5, bold, green);
  drawWrappedText(
    page,
    "For 80G certificate requests or receipt verification, please share your Receipt Reference and Payment ID with our support desk.",
    margin + 14,
    156,
    220,
    12,
    8.5,
    regular,
    muted,
  );
  text("shrimatianitadevifoundation.org", margin + 14, 110, 8.5, bold, green);

  page.drawRectangle({
    x: rightEdge - 248,
    y: 96,
    width: 248,
    height: 98,
    color: cardBg,
    borderColor: rule,
    borderWidth: 0.75,
  });
  text("For SHRIMATI ANITA DEVI FOUNDATION", rightEdge - 234, 174, 8.5, bold, greenDark);
  text("Sanjeev", rightEdge - 234, 144, 16, italic, muted);
  text("Director", rightEdge - 110, 128, 8.5, bold, green);
  hLine(120, rightEdge - 234, rightEdge - 16, 0.6);
  text("Authorized Signatory", rightEdge - 234, 106, 9, bold, ink);

  // Footer
  hLine(74, margin, rightEdge, 0.6);
  text(
    "Phone: +91 95607 72533   |   Email: shrimatianitadevi.foundation16@gmail.com   |   Web: https://shrimatianitadevifoundation.org",
    margin,
    56,
    7.5,
    regular,
    muted,
  );
  text(
    "This is a system-generated receipt.",
    margin,
    42,
    7.5,
    italic,
    muted,
  );

  return pdf.saveAsBase64();
}
