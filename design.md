# Shrimati Anita Devi Foundation — Design System & UI Architecture (`design.md`)

This document is the **Single Source of Truth (SSOT)** for visual design, typography, layout, interaction, accessibility, and content integrity across the Shrimati Anita Devi Foundation web application (`https://shrimatianitadevifoundation.org/`).

It integrates the foundation's established editorial identity (`#FFFFFF` + `#16C953` `oklch` design tokens, bilingual English + Hindi experience, TanStack Start + Tailwind CSS v4 + shadcn/ui `new-york`) with two mandatory global design disciplines:
1. **`ui-ux-pro-max`**: domain-grounded UX, accessibility, and stack intelligence (`python3 ~/.gemini/config/skills/ui-ux-pro-max/scripts/search.py`).
2. **`no-ai-design-slop`**: visual thesis discipline, 8 Compact Quality Gates, 5-Step Removal Test, and zero tolerance for generic AI SaaS clichés or fabricated proof.

---

## 1. Visual Thesis & Creative Direction

- **Visual Thesis**: *Pure white editorial humanitarianism anchored by solid signature bright green (`#16C953`), deep forest ink (`#06260E`), Swiss typographic scale, authentic documentary photography, and radical financial transparency.*
- **Tone & Restraint**: Warm, dignified, urgent without artificial panic, grounded in verifiable Indian NGO records.
- **Hard Exclusions**:
  - No purple-to-blue gradients, cyan futuristic dark themes, neon glows, radial spotlights, or arbitrary glassmorphism.
  - No decorative gradients on headlines or background grids that obscure photography or prose.
  - No generic NGO WordPress card walls, rounded-square icon tiles repeated identically on every block, or invented donor/impact counters.
  - Retain the official foundation logo (`src/assets/foundation_logo.webp`) unless explicitly instructed otherwise.

---

## 2. Locked Color System (`src/styles.css` `oklch` Tokens)

All colors live in `src/styles.css` (`:root` + `@theme inline`) and **MUST use `oklch` format**. Never hardcode per-component hex overrides when a semantic token exists, and never replace this palette with generic CLI recommendations (such as cyan/orange defaults).

| Semantic Role | CSS Variable (`:root`) | Tailwind Utility Token (`@theme inline`) | Exact `oklch` Value | Hex Anchor | Required Contrast & Usage |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Primary Canvas** | `--background` | `bg-background` / `text-background` | `oklch(1 0 0)` | `#FFFFFF` | Primary page & card canvas. |
| **Primary Ink** | `--foreground` | `text-foreground` / `bg-foreground` | `oklch(0.2 0.02 150)` | `#101A13` | Body copy & headings on white/mint. >= 4.5:1 AA. |
| **Signature Brand** | `--brand` / `--primary` | `bg-brand` / `text-brand` | `oklch(0.73 0.2 149)` | `#16C953` | Marquee, Final CTA, Women bento highlight, primary buttons. **Always pair with `--brand-ink` dark text, NEVER white text.** |
| **Brand Ink** | `--brand-ink` / `--primary-foreground` | `text-brand-ink` / `bg-brand-ink` | `oklch(0.24 0.06 150)` | `#06260E` | Text on `--brand`, dark editorial surfaces (`ImpactSection`, `Footer`, `Gallery` lightbox). |
| **Accessible Action** | `--brand-action` | `text-brand-action` / `bg-brand-action` | `oklch(0.5 0.13 150)` | `#087A35` | Inline text links, eyebrows, outline icons, focus rings (`:focus-visible`), `action` button variant with white foreground. |
| **Action Foreground** | `--brand-action-foreground` | `text-brand-action-foreground` | `oklch(1 0 0)` | `#FFFFFF` | Text on `--brand-action`. |
| **Soft Mint** | `--mint` / `--accent` | `bg-mint` / `bg-accent` | `oklch(0.97 0.025 155)` | `#EAF9EF` | Subtle green tint (`WomenSection`, `80G` panel, hover wash). Pair with `--brand-ink` or `--brand-action`. |
| **Secondary Surface** | `--secondary` / `--muted` | `bg-secondary` / `bg-muted` | `oklch(0.973 0.003 150)` | `#F5F7F5` | Alternating section surface (`TrustSection`, `CowSection`, `FoodSection`, `FaqSection`). |
| **Muted Ink** | `--muted-foreground` | `text-muted-foreground` | `oklch(0.47 0.02 150)` | `#56635A` | Supporting prose & captions (`>= 4.5:1` on white/secondary). |
| **Borders & Inputs** | `--border` / `--input` | `border-border` / `border-input` | `oklch(0.91 0.012 150)` / `oklch(0.86 0.015 150)` | `#DCE4DD` | Crisp 1px surface framing without heavy shadows. |
| **Destructive** | `--destructive` | `text-destructive` / `bg-destructive` | `oklch(0.55 0.2 27)` | — | Validation errors, required asterisks, danger states (never sole state signal). |
| **Focus Ring** | `--ring` | `ring-ring` | `oklch(0.5 0.13 150)` | `#087A35` | Global `:focus-visible` `3px solid var(--brand-action)` with `3px` offset. |

### Contrast Rules
- Never place `--background` white text over `--brand` (`#16C953`) — always use `--brand-ink` (`#06260E`) on bright green surfaces.
- On dark `--brand-ink` sections (`ImpactSection`, `Footer`), keep primary prose at `text-background` and secondary text at `text-background/75`–`text-background/85` (never low-contrast muted gray).
- On photographic cards (`CauseCard`), always include the directional scrim (`bg-linear-to-t from-brand-ink via-brand-ink/50 to-transparent`) so bottom text remains legible over any image brightness.

---

## 3. Typography & Bilingual (`en` / `hi`) Devanagari Rules

### Font Families (`@theme inline` + Google Fonts `<link>` in `src/routes/__root.tsx`)
Never `@import` remote Google Font URLs inside `src/styles.css` (Tailwind v4 / Vite resolves CSS `@import` from the filesystem). Load external fonts strictly via `<link>` in `src/routes/__root.tsx` `head()`.

- `--font-display`: `"Manrope", ui-sans-serif, system-ui, sans-serif` (weights 600, 700, 800)
- `--font-sans`: `"Inter", "Noto Sans Devanagari", ui-sans-serif, system-ui, sans-serif` (weights 400, 500, 600, 700)
- `--font-hindi`: `"Noto Sans Devanagari", "Inter", ui-sans-serif, system-ui, sans-serif` (weights 400–800)
- `--font-hindi-display`: `"Poppins", "Noto Sans Devanagari", "Manrope", ui-sans-serif, system-ui, sans-serif` (weights 600, 700, 800)

### Type Scale & Utilities
- `.text-display`: `clamp(2.5rem, 1.2rem + 5.2vw, 6.5rem)` (`40px` -> `104px`), `font-weight: 800`, `line-height: 0.98`, `letter-spacing: -0.045em`.
- `.text-h2`: `clamp(1.9rem, 1.1rem + 3vw, 4rem)` (`30.4px` -> `64px`), `font-weight: 800`, `line-height: 1.02`, `letter-spacing: -0.04em`.
- `.eyebrow`: `0.75rem`, `font-weight: 700`, `letter-spacing: 0.16em`, `text-transform: uppercase`.
- Body prose: minimum `16px` (`text-base` / `text-lg`) with `leading-relaxed` (`1.625`) and bounded measure (`max-w-xl` / `max-w-2xl` / `max-w-3xl`), avoiding long centered paragraphs or justified rivers.
- Figures & counters: apply `tabular-nums` on slide counters (`01 / 04`), currency presets, and bank/registration numbers.

### Hindi / Devanagari Parity (`html[lang="hi"]`)
- `I18nProvider` (`src/lib/i18n.tsx`) sets `document.documentElement.lang = locale` (`"en"` or `"hi"`).
- Under `html[lang="hi"]` and `:lang(hi)` in `src/styles.css`:
  - **NEVER apply negative tracking or uppercase transforms to Devanagari text** (`letter-spacing: 0em !important` and `text-transform: none`), because negative tracking breaks Hindi matras and conjunct ligatures.
  - Use `--font-hindi-display` for headings and increase vertical line height (`body` `1.7`, `.text-display` `1.16`, `.text-h2` `1.22`).
  - In JSX, gate English-only utilities with `!isHindi && "tracking-tight"` or `!isHindi && "uppercase tracking-wider"` (as already established in `Header`, `Logo`, `AnimatedMarquee`, `CertificateCard`, `FaqSection`, and `donate.tsx`).
  - Every UI string, route `<title>`/`description`, photo `alt`, Zod error message, and legal block MUST have parity in both `en` and `hi` (`src/content/ui.ts`, `src/content/site.ts`, `src/content/legal.ts`, `src/lib/donation-rules.ts`).

---

## 4. Layout, Spatial Rhythm & Elevation Model

- **Containers & Vertical Rhythm**:
  - `.container-site`: `max-width: 1440px`, `padding-inline`: `1.25rem` (`<768px`), `2rem` (`>=768px`), `4rem` (`>=1280px`).
  - `.section-y`: `padding-block`: `3.5rem` (`<768px`), `5rem` (`>=768px`), `7rem` (`>=1280px`).
  - **No horizontal overflow**: `html` and `body` enforce `overflow-x: clip` (preserving sticky header behavior while preventing marquee/bleed scrollbars).
- **Composition Discipline**:
  - Primary desktop grid is 12-column (`lg:grid-cols-12`) with intentional asymmetry (`BentoGrid`: 7/5 + 5/7; `IntroSection`: 7/5; `TrustSection`/`FaqSection`/`TestimonialSection`: 4/8; `donate.tsx`: 5/7).
  - **Proximity before containers**: do not wrap every paragraph or bullet in nested cards. Use dividers (`divide-y border-y` in `NatureSection`), spacing, and alternating background bands (`bg-background` -> `bg-secondary` -> `bg-mint` -> `bg-brand-ink`) to establish hierarchy.
- **Shape & Radius Scale**:
  - Base `--radius: 1.25rem` (`20px`).
  - Interactive buttons & nav pills: `rounded-full`.
  - Small tiles/inputs: `rounded-xl` / `rounded-2xl`.
  - Feature media & large editorial containers: `rounded-[1.5rem]`, `rounded-[1.75rem]`, `rounded-[2rem]`, or circular `rounded-full` (`CowSection` portrait).
  - **Border-first elevation**: prefer crisp `border border-border` + surface contrast over diffuse heavy drop shadows. Reserve subtle shadow (`shadow-sm` / sticky scroll shadow) strictly for sticky chrome, popovers/dialogs, and primary form surfaces.

---

## 5. Motion & Reduced-Motion Contract

- **Shared Easing Token**: `--ease-out-expo: cubic-bezier(0.22, 1, 0.36, 1)` (`--ease-expo`).
- **Compositor-Only Transitions**: Animate `transform`, `opacity`, `clip-path`, `background-color`, and `color` only. Never animate `width`, `height`, `margin`, or `padding`.
- **Static First-Frame Safety (`RevealObserver`)**:
  - Content MUST remain visible (`opacity: 1`) if JavaScript or `IntersectionObserver` fails or has not hydrated. `.js-reveal [data-reveal]` keeps `opacity: 1` and settles subtle transform motion on intersection.
- **Auto-Rotating & Continuous Motion Controls**:
  - `HeroCarousel`: must always provide Previous, Next, Slide Selector, and visible Play/Pause controls; pause on hover, focus, user swipe/keyboard interaction, offscreen (`IntersectionObserver`), and `prefers-reduced-motion: reduce`.
  - `AnimatedMarquee`: must hide duplicated track from screen readers (`aria-hidden`), clip overflow, and replace continuous scrolling with a static centered line under `motion-reduce:block`.
- **Global Reduced-Motion Rule**: `@media (prefers-reduced-motion: reduce)` collapses transitions/animations to `0.01ms` and switches `scroll-behavior: auto`, ensuring stable final states rather than merely shortened loops.

---

## 6. Component, Form & Interaction Standards

- **Component Primitives**: Build with `shadcn/ui` (`new-york` style in `components.json`), Radix primitives, and `lucide-react` icons only (never mix icon libraries or use raw emojis as structural UI icons).
- **Icon Semantics**: Decorative icons beside labels MUST carry `aria-hidden`; icon-only buttons MUST carry `aria-label`; `ArrowIcon` transitions via CSS transform without shifting button bounds.
- **Touch Targets & Cursor**: Interactive controls must meet `min-h-10` / `min-h-11` (`44px` on mobile touch controls) with `>= 8px` (`gap-2`+) spacing and `cursor-pointer` on clickable controls.
- **Form & Validation Excellence (`donate.tsx`, `contact-us.tsx`)**:
  - Visible `<label htmlFor>` on every input (never placeholder-only).
  - Required markers (`*`), semantic input types (`type="email"`, `type="tel"`, `inputMode="numeric"`), and `autoComplete` attributes.
  - Forgiving trimming/casing (e.g., uppercase PAN auto-normalization, trimmed strings in Zod schemas).
  - Never clear/reset user-entered values on validation failure; keep submit enabled and focus either a focusable top error summary (`role="alert" tabIndex={-1}` linking to invalid fields) or the first invalid field, with inline errors linked via `aria-describedby` and `aria-invalid`.
  - Do not prematurely show errors before a user leaves a modified field or clicks submit.
  - Clear a field's error immediately as the user edits toward a valid value (`clearError`).

---

## 7. Content Truth, Photography & NGO Integrity

- **Zero Fabricated Proof**:
  - Display verified credentials only (`org.registrationNo = BR/2022/055854`, `org.pan = ABHCS6171P`, verified bank/UPI details in `src/content/site.ts`).
  - `ImpactSection` MUST stay qualitative unless approved, auditable impact metrics are supplied (`/* qualitative: no verified figures yet */`). Never invent donor notifications, ticker popups, or fake numerical counters.
  - Illustrative images (`cowCare`, `natureCare`) MUST retain `illustrative: true` and display `<IllustrativeTag />`.
- **Donation & Legal Guardrails**:
  - Preserve approved INR presets (`₹251`, `₹501`, `₹1,101`, `₹2,501`, `₹5,001`, `₹11,000`, `₹21,000`) and bounds (`MIN_DONATION_RUPEES = 10`, `MAX_DONATION_RUPEES = 1_000_000`) in `src/lib/donation-rules.ts`.
  - Collect 80G tax fields (`pan`, `address`) conditionally only when `wants80g` is enabled.
  - Never fake successful payment settlement or expose secrets.
  - Preserve existing legal URLs (`/privacy-policy-2`, `/terms-and-conditions`, `/refund-cancellation`, `/disclaimers`).

---

## 8. Mandatory Dual-Skill Workflow & Pre-Ship Gates

Every UI change in this repository MUST pass:
1. **Context & Pattern Lookup**: Read `design.md` + `design-architecture/` + run targeted `ui-ux-pro-max` queries (`python3 ~/.gemini/config/skills/ui-ux-pro-max/scripts/search.py "<intent>" --domain ux` or `--stack shadcn`), adapting UX/a11y guidance into the foundation's locked `oklch` green/white tokens.
2. **8 Compact Quality Gates (`no-ai-design-slop`)**:
   - **System** · **Hierarchy** · **Composition** · **Typography** · **Color & material** · **Product truth** · **Interaction** (default, hover, active, focus, loading, empty, error, disabled, selected, success) · **Motion & access**.
3. **5-Step Removal Test**: Name pattern -> state job -> mentally remove -> smallest fix in existing system if needed -> replace only when essential.
4. **Verification**: Inspect rendered layouts across `320px`, `375px`, `768px`, `1024px`, `1440px` in **both English (`en`) and Hindi (`hi`)**, with `prefers-reduced-motion: reduce` and keyboard navigation, plus run `bun run test`, `bun run lint`, and `bun run build`.
