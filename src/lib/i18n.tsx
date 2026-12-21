import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { isHiUiLoaded, loadHiUi } from "@/content/ui";

export type Locale = "en" | "hi";

export const GOOGLE_HI_FONTS_URL =
  "https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;500;600;700;800&family=Poppins:wght@600;700;800&display=swap";

const STORAGE_KEY = "adf_locale";
const COOKIE_NAME = "adf_locale";

export function readCookieLocale(): Locale | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${COOKIE_NAME}=(en|hi)`));
  return match?.[1] === "hi" ? "hi" : match?.[1] === "en" ? "en" : null;
}

export function readPreferredLocale(): Locale {
  if (typeof window === "undefined") return "en";
  try {
    const param = new URLSearchParams(window.location.search).get("lang");
    if (param === "hi" || param === "en") return param;
  } catch {
    /* ignore malformed search params */
  }
  const cookie = readCookieLocale();
  if (cookie) return cookie;
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "hi" || stored === "en") return stored;
  } catch {
    /* storage may be blocked */
  }
  return "en";
}

export function ensureHindiFontsLoaded() {
  if (typeof document === "undefined") return;
  if (document.querySelector('link[data-hi-fonts="true"]')) return;

  const ensurePreconnect = (href: string, crossOrigin?: string) => {
    if (document.head.querySelector(`link[rel="preconnect"][href="${href}"]`)) return;
    const link = document.createElement("link");
    link.rel = "preconnect";
    link.href = href;
    if (crossOrigin) link.crossOrigin = crossOrigin;
    document.head.appendChild(link);
  };

  ensurePreconnect("https://fonts.googleapis.com");
  ensurePreconnect("https://fonts.gstatic.com", "anonymous");

  const stylesheet = document.createElement("link");
  stylesheet.rel = "stylesheet";
  stylesheet.href = GOOGLE_HI_FONTS_URL;
  stylesheet.setAttribute("data-hi-fonts", "true");
  document.head.appendChild(stylesheet);
}

function persistLocale(locale: Locale) {
  if (typeof document !== "undefined") {
    document.documentElement.lang = locale;
    document.cookie = `${COOKIE_NAME}=${locale}; path=/; max-age=31536000; SameSite=Lax`;
  }
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, locale);
    } catch {
      /* storage may be blocked */
    }
  }
}

type I18nContextValue = {
  locale: Locale;
  isHindi: boolean;
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
};

const I18nContext = createContext<I18nContextValue>({
  locale: "en",
  isHindi: false,
  setLocale: () => {},
  toggleLocale: () => {},
});

export function I18nProvider({
  children,
  initialLocale = "en",
}: {
  children: ReactNode;
  initialLocale?: Locale;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);
  const localeRef = useRef<Locale>(locale);
  localeRef.current = locale;

  useEffect(() => {
    let active = true;
    const preferred = readPreferredLocale();

    if (preferred === "hi") {
      ensureHindiFontsLoaded();
      if (!isHiUiLoaded()) {
        void loadHiUi().then(() => {
          if (!active) return;
          setLocaleState("hi");
          document.documentElement.lang = "hi";
        });
        return () => {
          active = false;
        };
      }
    }

    setLocaleState(preferred);
    document.documentElement.lang = preferred;
    return () => {
      active = false;
    };
  }, []);

  const setLocale = useCallback((next: Locale) => {
    if (next === "hi") {
      ensureHindiFontsLoaded();
      if (isHiUiLoaded()) {
        setLocaleState("hi");
        persistLocale("hi");
      } else {
        void loadHiUi().then(() => {
          setLocaleState("hi");
          persistLocale("hi");
        });
      }
      return;
    }

    setLocaleState("en");
    persistLocale("en");
  }, []);

  const toggleLocale = useCallback(() => {
    setLocale(localeRef.current === "en" ? "hi" : "en");
  }, [setLocale]);

  return (
    <I18nContext.Provider value={{ locale, isHindi: locale === "hi", setLocale, toggleLocale }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  return useContext(I18nContext);
}

export function useDocumentTitle(title: string, description?: string) {
  useEffect(() => {
    if (typeof document === "undefined") return;
    document.title = title;
    if (description) {
      const meta = document.querySelector('meta[name="description"]');
      if (meta) meta.setAttribute("content", description);
    }
  }, [title, description]);
}
