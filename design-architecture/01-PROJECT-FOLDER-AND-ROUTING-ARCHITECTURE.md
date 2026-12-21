# 01 — Project Folder & Routing Architecture

This guide documents the complete folder structure, runtime entrypoints, TanStack Start routing architecture, and content/i18n modules of `/Users/amiteshinteligenceai/Office/anita-devi-foundation-main`.

---

## 1. Tech Stack Summary (Verified from `package.json` & Configs)

| Layer | Technology & Version | Configuration File |
| :--- | :--- | :--- |
| **Runtime & Package Manager** | Bun (`1.4.2`, `bun.lock`, `bunfig.toml`), Node (`v26.13.0`) | `package.json`, `bunfig.toml` |
| **App Framework & SSR** | TanStack Start (`1.168.61`), TanStack Router (`1.170.42`), Nitro (`3.0.260603-beta`) | `vite.config.ts`, `src/start.ts`, `src/server.ts`, `src/router.tsx` |
| **UI & State** | React (`^19.2.0`), TanStack React Query (`^5.101.1`) | `src/routes/__root.tsx`, `src/router.tsx` |
| **Styling & Components** | Tailwind CSS v4 (`@tailwindcss/vite ^4.3.5`), `tw-animate-css ^1.3.4`, `shadcn/ui` (`new-york`, `lucide-react ^0.575.0`) | `src/styles.css`, `components.json` |
| **Forms & Validation** | Zod (`^4.6.7`), `react-hook-form ^7.71.2`, `@hookform/resolvers ^5.2.2` | `src/lib/donation-rules.ts`, `src/routes/donate.tsx`, `src/routes/contact-us.tsx` |
| **Build & Quality** | Vite (`8.1.7`), `@tanstack/react-start` (`1.168.61`), `nitro` (`3.0.260603-beta`), TypeScript (`^5.8.3`), Vitest (`^4.1.12`), ESLint (`^9.32.0`), Prettier (`^3.7.3`) | `vite.config.ts`, `tsconfig.json`, `vitest.config.ts`, `eslint.config.js`, `.prettierrc` |

### Strict TypeScript Flags (`tsconfig.json`)
Any new or edited `.ts`/`.tsx` code MUST satisfy:
- `"strict": true`
- `"noUncheckedIndexedAccess": true` (array indexing returns `T | undefined`; always guard before reading properties)
- `"exactOptionalPropertyTypes": true` (do not assign `undefined` to optional properties unless explicitly `| undefined`)
- `"noPropertyAccessFromIndexSignature": true` (use bracket notation `obj["key"]` for dynamic index-signature keys, as seen in `validateSearch` in `src/routes/donate.tsx`)
- `"noImplicitOverride": true`, `"noImplicitReturns": true`, `"noFallthroughCasesInSwitch": true`
- Path alias: `@/*` resolves to `./src/*`.

---

## 2. Annotated Root & Source Tree

```text
anita-devi-foundation-main/
├── README.md                         # Foundation redesign brief & local development guide
├── design.md                         # Visual Design Single Source of Truth (SSOT)
├── design-architecture/              # Deep workspace architecture & design-sense reference docs
├── package.json / bun.lock           # Dependencies & Bun lockfile
├── components.json                   # shadcn/ui (style: new-york, css: src/styles.css, lucide icons)
├── vite.config.ts                    # Standard Vite + TanStack Start + Tailwind v4 + Nitro config
├── tsconfig.json                     # Strict TypeScript compiler options
├── vitest.config.ts                  # Vitest + jsdom + ./src/test/setup.ts
├── eslint.config.js                  # ESLint 9 + Prettier + blocks Next.js `server-only` import
├── public/                           # Static public files (favicon.png, robots.txt)
└── src/
    ├── server.ts                     # Nitro/TanStack Start SSR fetch entry + h3 error normalization
    ├── start.ts                      # Global middlewares (errorMiddleware, csrfMiddleware)
    ├── router.tsx                    # Per-request QueryClient + TanStack Router factory (scrollRestoration: true)
    ├── routeTree.gen.ts              # [AUTO-GENERATED] TanStack Router tree — DO NOT EDIT
    ├── styles.css                    # Tailwind v4 entry, oklch tokens, typography & motion utilities
    ├── assets/
    │   ├── foundation_logo.webp      # Official foundation logo
    │   └── photos/                   # 20 .webp assets (19 documentary/illustrative photos + upi_payment_qr.webp)
    ├── components/
    │   ├── site/                     # Domain-authored foundation components (10 files)
    │   │   ├── ArrowLink.tsx         # Animated dual-arrow icon (`ArrowIcon`)
    │   │   ├── Footer.tsx            # Dark ink footer w/ registration, PAN, legal/cause/contact columns
    │   │   ├── Header.tsx            # Sticky nav, Causes dropdown, EN/HI switcher, mobile Sheet drawer
    │   │   ├── HeroCarousel.tsx      # 4-slide accessible swipe/drag/keyboard hero carousel
    │   │   ├── LegalPage.tsx         # Shared layout for the 4 bilingual legal routes
    │   │   ├── Logo.tsx              # Official brand emblem + bilingual lockup
    │   │   ├── Marquee.tsx           # Seamless green marquee + static reduced-motion fallback
    │   │   ├── Reveal.tsx            # Non-blocking IntersectionObserver scroll reveal (`RevealObserver`)
    │   │   ├── SectionHeading.tsx    # Shared eyebrow + H2 + intro heading block
    │   │   └── Sections.tsx          # TrustSection, IntroSection, BentoGrid, Impact, Women, Nature, Cow, Food, Testimonials, FAQ, FinalCTA
    │   └── ui/                       # 46 shadcn/ui primitives (Radix-backed, new-york style)
    ├── content/
    │   ├── site.ts                   # Bilingual photos, org details, 4 causes, heroSlides, gallery, testimonials, faqs
    │   ├── ui.ts                     # Complete EN/HI UI strings & routeMeta across every page/component
    │   └── legal.ts                  # Complete EN/HI legal document blocks for all 4 legal slugs
    ├── hooks/
    │   └── use-mobile.tsx            # Viewport mobile breakpoint hook
    ├── lib/
    │   ├── donation-rules.ts         # INR presets, min/max bounds, PAN regex, localized Zod schema, formatINR
    │   ├── donations.server.ts       # Donation server handlers (direct mode active until DB attached)
    │   ├── error-capture.ts          # SSR error capture & normalization helper
    │   ├── error-page.ts             # Standalone HTML 500 fallback page renderer
    │   ├── i18n.tsx                  # I18nProvider (`en`/`hi`), URL/cookie/localStorage sync, useDocumentTitle
    │   └── utils.ts                  # `cn()` (`clsx` + `tailwind-merge`)
    ├── routes/
    │   ├── README.md                 # TanStack Start file-based routing rules
    │   ├── __root.tsx                # Root shell (`HeadContent`, `Header`, `<Outlet />`, conditional `AnimatedMarquee`, `Footer`)
    │   ├── index.tsx                 # `/` — Landing composition (Hero -> Marquee -> Trust -> Intro -> Bento -> Impact -> Women -> Nature -> Cow -> Testimonials -> FAQ -> FinalCTA)
    │   ├── about.tsx                 # `/about` — Intro + Impact + FinalCTA
    │   ├── what-we-do.tsx            # `/what-we-do` — BentoGrid + anchored #food, #women, #cow, #nature sections + FinalCTA
    │   ├── gallery.tsx               # `/gallery` — Filterable masonry gallery, Radix Dialog lightbox, click-to-play YouTube documentary
    │   ├── transparency.tsx          # `/transparency` — TrustSection + Bank transfer table + UPI QR
    │   ├── contact-us.tsx            # `/contact-us` — Contact cards + validated mailto inquiry form
    │   ├── donate.tsx                # `/donate` — Sticky cause/trust summary + 2-step donation & 80G + UPI/Bank/UTR receipt flow
    │   ├── privacy-policy-2.tsx      # `/privacy-policy-2` — LegalPage ("privacy-policy-2")
    │   ├── terms-and-conditions.tsx  # `/terms-and-conditions` — LegalPage ("terms-and-conditions")
    │   ├── refund-cancellation.tsx   # `/refund-cancellation` — LegalPage ("refund-cancellation")
    │   └── disclaimers.tsx           # `/disclaimers` — LegalPage ("disclaimers")
    └── test/
        ├── setup.ts                  # Vitest + Testing Library setup
        ├── app-routing.test.tsx      # Verifies all routes match + local asset integrity
        ├── donation-rules.test.ts    # Verifies Zod schema, 80G PAN/address rules, paise/INR formatting
        └── site-e2e.test.tsx         # Renders routes, tests EN/HI switching, donation form, contact form, gallery filters
```

---

## 3. TanStack Start & SSR Mechanics

1. **File-Based Routing (`src/routes/`)**:
   - Every `.tsx` file under `src/routes/` defines a route (excluding `__root.tsx` shell and `README.md`).
   - Do **not** introduce `src/pages/` or Next.js/Remix conventions (`server-only` package is explicitly banned by `eslint.config.js` — use `*.server.ts` or `@tanstack/react-start/server-only`).
   - Preserve all 11 existing URLs (especially `/privacy-policy-2` which preserves the legacy indexed URL).
2. **Root Shell (`src/routes/__root.tsx`)**:
   - `<Outlet />` inside `<main>` renders all child routes.
   - `<AnimatedMarquee />` renders automatically below `<main>` on all non-home routes (`path !== "/"`), while `src/routes/index.tsx` places it directly below `<HeroCarousel />`.
   - `head()` injects meta tags, favicon, Google Fonts (`Inter`, `Manrope`, `Noto Sans Devanagari`, `Poppins`), and the stylesheet `appCss` (`../styles.css?url`). Each route ALSO overrides `head()` meta tags AND calls `useDocumentTitle(meta.title, meta.desc)` for client-side bilingual updates.
3. **Request & Function Middleware (`src/start.ts` & `src/server.ts`)**:
   - `startInstance` wires `requestMiddleware: [errorMiddleware, csrfMiddleware]`.
   - Never drop `csrfMiddleware` (`ctx.handlerType === "serverFn"`).
   - Never add HTTP compression in `server.ts` or `vite.config.ts` — Nitro/Cloudflare edge hosting handles compression automatically.
4. **Per-Request QueryClient (`src/router.tsx`)**:
   - Always instantiate `new QueryClient()` inside `getRouter()` so SSR requests never leak cached data across users.
   - Note `scrollRestoration: true` and `html { scroll-padding-top: 5.5rem; }` in `src/styles.css` so anchor links (`#donation-form`, `#food`, `#women`, `#cow`, `#nature`) clear the sticky header.

---

## 4. Protected & Auto-Generated Boundaries

| Target | Reason | Action Required Instead |
| :--- | :--- | :--- |
| `src/routeTree.gen.ts` | Auto-generated by TanStack Router plugin | Never edit manually; Vite plugin regenerates on dev/build. |
| `.env` / `.env.local` | Secrets managed by environment | Never read secret values into code/docs or expose server keys to browser bundles. |
