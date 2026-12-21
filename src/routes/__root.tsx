import { DonationProvider } from "@/components/donation/DonationProvider";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createIsomorphicFn } from "@tanstack/react-start";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import type { ReactNode } from "react";

import appCss from "../styles.css?url";
import { Header } from "@/components/site/Header";
import { AnimatedMarquee } from "@/components/site/Marquee";
import { FloatingDonateCta } from "@/components/site/FloatingDonateCta";
import { Footer } from "@/components/site/Footer";
import { RevealObserver } from "@/components/site/Reveal";
import { getUi, loadHiUi } from "@/content/ui";
import {
  GOOGLE_HI_FONTS_URL,
  I18nProvider,
  readPreferredLocale,
  useI18n,
  type Locale,
} from "@/lib/i18n";

type RootLocaleData = {
  initialLocale: Locale;
  fromCookie: boolean;
};

const getRootLocaleData = createIsomorphicFn()
  .server(async (): Promise<RootLocaleData> => {
    const { getRequest } = await import("@tanstack/react-start/server");
    const req = getRequest();
    const url = new URL(req.url);
    const param = url.searchParams.get("lang");
    if (param === "hi" || param === "en") {
      if (param === "hi") await loadHiUi();
      return { initialLocale: param, fromCookie: false };
    }
    const cookie = req.headers.get("cookie") ?? "";
    const match = cookie.match(/(?:^|;\s*)adf_locale=(en|hi)/);
    if (match?.[1] === "hi") {
      await loadHiUi();
      return { initialLocale: "hi", fromCookie: true };
    }
    return { initialLocale: "en", fromCookie: false };
  })
  .client(async (): Promise<RootLocaleData> => {
    const initialLocale = readPreferredLocale();
    if (initialLocale === "hi") {
      await loadHiUi();
    }
    return { initialLocale, fromCookie: false };
  });

function NotFoundComponent() {
  const { locale } = useI18n();
  const t = getUi(locale);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">{t.system.notFoundTitle}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{t.system.notFoundDesc}</p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {t.system.goHome}
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  const { locale, isHindi } = useI18n();
  const t = getUi(locale);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className={`text-xl font-semibold text-foreground ${!isHindi ? "tracking-tight" : ""}`}>
          {t.system.errorTitle}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">{t.system.errorDesc}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {t.system.tryAgain}
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            {t.system.goHome}
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  loader: () => getRootLocaleData(),
  staleTime: Infinity,
  headers: ({ loaderData }) =>
    loaderData?.fromCookie ? { "Cache-Control": "private, no-store" } : {},
  head: ({ loaderData }) => {
    const isHindi = loaderData?.initialLocale === "hi";
    return {
      // Default fallback metadata; each content route sets its own head() meta.
      // Never add og:image or twitter:image here so child routes do not inherit a generic preview image.
      meta: [
        { charSet: "utf-8" },
        {
          name: "viewport",
          content:
            "width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content",
        },
        { title: "Shrimati Anita Devi Foundation" },
        {
          name: "description",
          content:
            "Help feed families, support women, care for cows, and plant trees with Shrimati Anita Devi Foundation.",
        },
        { name: "author", content: "Shrimati Anita Devi Foundation" },
        { property: "og:title", content: "Shrimati Anita Devi Foundation" },
        {
          property: "og:description",
          content:
            "Help feed families, support women, care for cows, and plant trees with Shrimati Anita Devi Foundation.",
        },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [
        {
          rel: "stylesheet",
          href: appCss,
        },
        { rel: "icon", type: "image/png", href: "/favicon.png" },
        ...(isHindi
          ? [
            { rel: "preconnect", href: "https://fonts.googleapis.com" },
            {
              rel: "preconnect",
              href: "https://fonts.gstatic.com",
              crossOrigin: "anonymous" as const,
            },
            {
              rel: "stylesheet",
              href: GOOGLE_HI_FONTS_URL,
              "data-hi-fonts": "true",
            },
          ]
          : []),
      ],
    };
  },
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  const data = Route.useLoaderData();
  const initialLocale: Locale = data?.initialLocale ?? "en";

  return (
    <html lang={initialLocale}>
      <head>
        <HeadContent />
        <script
          dangerouslySetInnerHTML={{
            __html: `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','2202790307779055');fbq('track','PageView');`,
          }}
        />
        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: "none" }}
            src="https://www.facebook.com/tr?id=2202790307779055&ev=PageView&noscript=1"
            alt=""
          />
        </noscript>
      </head>
      <body>
        <I18nProvider initialLocale={initialLocale}>{children}</I18nProvider>
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const path = useRouterState({ select: (s) => s.location.pathname });

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <DonationProvider>
        <Header />
        <RevealObserver />
        <main>
          <Outlet />
        </main>
        {path !== "/" && <AnimatedMarquee />}
        <Footer />
        <FloatingDonateCta />
      </DonationProvider>
    </QueryClientProvider>
  );
}
