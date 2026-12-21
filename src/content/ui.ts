import type { Locale } from "@/lib/i18n";
import { uiEn } from "./ui.en";
import type { uiHi as UiHiType } from "./ui.hi";

export type UiDictionary = typeof uiEn | typeof UiHiType;

let cachedHi: typeof UiHiType | null = null;
let hiPromise: Promise<typeof UiHiType> | null = null;

export function registerHiUi(hi: typeof UiHiType) {
  cachedHi = hi;
}

export function isHiUiLoaded(): boolean {
  return cachedHi !== null;
}

export async function loadHiUi(): Promise<typeof UiHiType> {
  if (cachedHi) return cachedHi;
  if (!hiPromise) {
    hiPromise = import("./ui.hi").then((mod) => {
      cachedHi = mod.uiHi;
      return mod.uiHi;
    });
  }
  return hiPromise;
}

export function getUi(locale: Locale): UiDictionary {
  if (locale === "hi" && cachedHi) {
    return cachedHi;
  }
  return uiEn;
}
