import fontkit from "@pdf-lib/fontkit";
import hindiFont from "@fontsource/noto-sans-devanagari/files/noto-sans-devanagari-devanagari-400-normal.woff?inline";
import { PDFDocument, StandardFonts, rgb, type PDFFont } from "pdf-lib";
// Fontkit's Indic layout engine uses the Babel generator runtime.
import "regenerator-runtime/runtime.js";
import logo from "../assets/foundation_logo_receipt.png?inline";

const ink = rgb(0.025, 0.15, 0.055);
const green = rgb(0.03, 0.48, 0.21);
const muted = rgb(0.29, 0.36, 0.31);
const rule = rgb(0.85, 0.9, 0.86);
const mint = rgb(0.92, 0.98, 0.94);
const margin = 48;
const contentWidth = 499;

export async function donationReceiptPdf({
  amount,
  rows,
  reference,
  test,
}: {
  amount: string;
  rows: readonly (readonly [string, string])[];
  reference: string;
  test: boolean;
}) {
  const pdf = await PDFDocument.create({ updateMetadata: false });
  pdf.setTitle(`Donation receipt ${reference}`);
  pdf.setAuthor("Shrimati Anita Devi Foundation");
  pdf.registerFontkit(fontkit);
  const [regular, bold, hindi, mark] = await Promise.all([
    pdf.embedFont(StandardFonts.Helvetica),
    pdf.embedFont(StandardFonts.HelveticaBold),
    pdf.embedFont(hindiFont, { subset: true }),
    pdf.embedPng(logo),
  ]);
  const latinCharacters = new Set(regular.getCharacterSet());
  const hindiCharacters = new Set(hindi.getCharacterSet());
  const page = pdf.addPage([595, 670]);
  const text = (value: string, x: number, y: number, size: number, font = regular, color = ink) =>
    page.drawText(value, { x, y, size, font, color });
  const line = (y: number) =>
    page.drawLine({
      start: { x: margin, y },
      end: { x: margin + contentWidth, y },
      thickness: 0.6,
      color: rule,
    });

  page.drawRectangle({ x: 0, y: 660, width: 595, height: 10, color: green });
  page.drawImage(mark, { x: margin, y: 567, ...mark.scaleToFit(176, 55) });
  text("PAYMENT ACKNOWLEDGEMENT", margin, 531, 10, bold, green);
  text(test ? "Test donation receipt" : "Donation receipt", margin, 493, 31, bold);
  page.drawRectangle({ x: margin, y: 386, width: contentWidth, height: 77, color: mint });
  text(test ? "TEST AMOUNT" : "AMOUNT RECEIVED", 65, 437, 9, bold, green);
  text(amount, 65, 404, 26, bold);

  for (const [index, [label, value]] of rows.entries()) {
    const y = 353 - index * 45;
    text(label, margin, y, 10, bold, muted);
    const runs: { value: string; font: PDFFont }[] = [];
    for (const character of value.normalize("NFC").replace(/\s+/g, " ")) {
      const code = character.codePointAt(0)!;
      const font = hindiCharacters.has(code) && !latinCharacters.has(code) ? hindi : regular;
      const printable = font === hindi || latinCharacters.has(code) ? character : "?";
      const last = runs.at(-1);
      if (last?.font === font) last.value += printable;
      else runs.push({ font, value: printable });
    }
    const width = runs.reduce((total, run) => total + run.font.widthOfTextAtSize(run.value, 11), 0);
    const size = width > 352 ? (11 * 352) / width : 11;
    let x = 195;
    for (const run of runs) {
      text(run.value, x, y, size, run.font);
      x += run.font.widthOfTextAtSize(run.value, size);
    }
    line(y - 16);
  }

  text(
    test ? "Test transaction only. No donation was made." : "Thank you for supporting our work.",
    margin,
    110,
    13,
    bold,
  );
  text(
    "The foundation reviews requests for an 80G certificate separately.",
    margin,
    88,
    10,
    regular,
    muted,
  );
  text("shrimatianitadevifoundation.org", margin, 52, 10, regular, green);
  return pdf.saveAsBase64();
}
