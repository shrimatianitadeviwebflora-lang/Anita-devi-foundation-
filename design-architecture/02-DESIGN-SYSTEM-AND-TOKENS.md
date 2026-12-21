# 02 — Design System & Tokens (`src/styles.css` & `shadcn/ui`)

This document specifies the exact Tailwind CSS v4 configuration, `oklch` color system, shape/radius tokens, `shadcn/ui` primitives, and bilingual English/Hindi typography engineering used in `/Users/amiteshinteligenceai/Office/anita-devi-foundation-main`.

---

## 1. Tailwind CSS v4 CSS-First Architecture (`src/styles.css`)

There is **no** `tailwind.config.js` or custom PostCSS config. All Tailwind v4 configuration lives in `src/styles.css`:

```css
@import "tailwindcss" source(none);
@source "../src";
@import "tw-animate-css";

@custom-variant dark (&:is(.dark *));
```

### Critical Import Rules
1. Keep every `@import` strictly at the top of `src/styles.css` above `@theme inline`.
2. **Never `@import` remote URLs** (such as Google Fonts or CDN stylesheets) inside `src/styles.css` — Vite/Tailwind resolves CSS `@import` from the local filesystem. External Google Fonts are loaded via `<link>` tags in `src/routes/__root.tsx` `head()`.
3. Install any third-party CSS package via `bun` before `@import`ing it locally.

---

## 2. Complete `oklch` Token Dictionary (`:root` + `@theme inline`)

Every color variable in `:root` MUST use **`oklch(...)` notation**. All semantic tokens map through `@theme inline` to Tailwind v4 utility classes (`bg-*`, `text-*`, `border-*`, `ring-*`).

| `:root` Variable | `@theme inline` Mapping | Exact `oklch` Value | Hex Anchor | Tailwind Classes & Purpose |
| :--- | :--- | :--- | :--- | :--- |
| `--background` | `--color-background` | `oklch(1 0 0)` | `#FFFFFF` | `bg-background`, `text-background` (primary white canvas; also inverted ink on `--brand-ink`). |
| `--foreground` | `--color-foreground` | `oklch(0.2 0.02 150)` | `#101A13` | `text-foreground` (deep forest-neutral body ink; ~16:1 contrast on white). |
| `--card` / `--popover` | `--color-card` / `--color-popover` | `oklch(1 0 0)` | `#FFFFFF` | `bg-card`, `bg-popover` (elevated white surfaces, dialogs, dropdowns). |
| `--card-foreground` / `--popover-foreground` | `--color-card-foreground` / `--color-popover-foreground` | `oklch(0.2 0.02 150)` | `#101A13` | `text-card-foreground`, `text-popover-foreground`. |
| `--primary` / `--brand` | `--color-primary` / `--color-brand` | `oklch(0.73 0.2 149)` | `#16C953` | `bg-brand`, `bg-primary` (signature bright green: Marquee, FinalCTA, Women card, active badges). |
| `--primary-foreground` / `--brand-ink` | `--color-primary-foreground` / `--color-brand-ink` | `oklch(0.24 0.06 150)` | `#06260E` | `text-brand-ink`, `bg-brand-ink` (deep green ink: text on `--brand` AND dark section backdrop for Impact/Footer/Lightbox). |
| `--brand-action` | `--color-brand-action` | `oklch(0.5 0.13 150)` | `#087A35` | `text-brand-action`, `bg-brand-action` (WCAG AA compliant action green for links, eyebrows, icons, focus rings). |
| `--brand-action-foreground` | `--color-brand-action-foreground` | `oklch(1 0 0)` | `#FFFFFF` | `text-brand-action-foreground` (white text over `--brand-action`). |
| `--secondary` / `--muted` | `--color-secondary` / `--color-muted` | `oklch(0.973 0.003 150)` | `#F5F7F5` | `bg-secondary`, `bg-muted` (soft green-tinted neutral band for Trust, Cow, Food, FAQ sections). |
| `--secondary-foreground` | `--color-secondary-foreground` | `oklch(0.2 0.02 150)` | `#101A13` | `text-secondary-foreground`. |
| `--muted-foreground` | `--color-muted-foreground` | `oklch(0.47 0.02 150)` | `#56635A` | `text-muted-foreground` (subtle supporting copy; retains >= 4.5:1 AA contrast on `#FFFFFF` and `#F5F7F5`). |
| `--accent` / `--mint` | `--color-accent` / `--color-mint` | `oklch(0.97 0.025 155)` | `#EAF9EF` | `bg-mint`, `bg-accent` (soft mint wash for Women section, 80G block, nav hover pills). |
| `--accent-foreground` | `--color-accent-foreground` | `oklch(0.24 0.06 150)` | `#06260E` | `text-accent-foreground`. |
| `--destructive` | `--color-destructive` | `oklch(0.55 0.2 27)` | — | `text-destructive`, `bg-destructive` (form errors, required markers). |
| `--destructive-foreground` | `--color-destructive-foreground` | `oklch(1 0 0)` | `#FFFFFF` | `text-destructive-foreground`. |
| `--border` | `--color-border` | `oklch(0.91 0.012 150)` | `#DCE4DD` | `border-border` (also applied globally via `* { border-color: var(--color-border); }`). |
| `--input` | `--color-input` | `oklch(0.86 0.015 150)` | — | `border-input` (form field boundaries). |
| `--ring` | `--color-ring` | `oklch(0.5 0.13 150)` | `#087A35` | `ring-ring` (matches accessible `--brand-action`). |
| `--chart-1..5` | `--color-chart-1..5` | `oklch(0.24..0.85 0.05..0.2 149..150)` (`0.73`, `0.5`, `0.24`, `0.85`, `0.6`) | — | Green-monochromatic tonal scale if verified data charts are added later. |

### Adding a New Semantic Token (Mandatory 2-Step Rule)
1. Define the `oklch(...)` variable in `:root` (and `.dark` if dark mode is ever intentionally added — currently light-first with intentional `--brand-ink` dark editorial blocks).
2. Register `--color-<name>: var(--<name>);` inside `@theme inline`.
3. Verify `>= 4.5:1` contrast (normal text) and `>= 3:1` (large text / UI boundaries / focus indicators) before committing.

---

## 3. Radius, Motion & Spacing Utilities

### Radius Scale (`--radius: 1.25rem` / `20px`)
- `--radius-sm`: `calc(var(--radius) - 4px)` (`16px`)
- `--radius-md`: `calc(var(--radius) - 2px)` (`18px`)
- `--radius-lg`: `var(--radius)` (`20px`)
- `--radius-xl` .. `--radius-4xl`: `+4px`, `+8px`, `+12px`, `+16px`
- **Component Conventions**:
  - Pills, primary buttons, nav capsules, filter tabs: `rounded-full`
  - Inputs & compact list items: `rounded-xl` / `rounded-2xl`
  - Feature cards, carousels, galleries, donation/contact panels: `rounded-[1.25rem]`, `rounded-[1.5rem]`, `rounded-[1.75rem]`, `rounded-[2rem]`
  - **Rule**: Keep radii consistent within each component family; avoid turning tiny chips into soft blobs or mixing sharp corners with 32px cards in the same tier.

### Custom `@utility` Primitives in `src/styles.css`
- `container-site`: `max-width: 1440px`, centered, horizontal gutters `1.25rem` -> `2rem` (`md`) -> `4rem` (`xl`).
- `section-y`: vertical rhythm `3.5rem` -> `5rem` (`md`) -> `7rem` (`xl`).
- `text-display`: `clamp(2.5rem, 1.2rem + 5.2vw, 6.5rem)`, `800`, `line-height: 0.98`, `tracking: -0.045em`.
- `text-h2`: `clamp(1.9rem, 1.1rem + 3vw, 4rem)`, `800`, `line-height: 1.02`, `tracking: -0.04em`.
- `eyebrow`: `0.75rem`, `700`, `tracking: 0.16em`, `uppercase`.

### Motion Token
- `--ease-out-expo: cubic-bezier(0.22, 1, 0.36, 1)` mapped to `--ease-expo` (`ease-(--ease-expo)`).

---

## 4. `shadcn/ui` & `Button` Variant Architecture

From `components.json` and `src/components/ui/button.tsx`:
- **Config**: `style: "new-york"`, `rsc: false`, `tsx: true`, `baseColor: "slate"`, `cssVariables: true`, `iconLibrary: "lucide"`, `rtl: false`.
- **Aliases**: `@/components`, `@/components/ui`, `@/lib/utils`, `@/lib`, `@/hooks`.
- **Button Variants (`buttonVariants`)**:
  - `default`: `bg-brand text-brand-ink hover:bg-brand-ink hover:text-brand` (signature bright green CTA with dark ink!)
  - `action`: `bg-brand-action text-brand-action-foreground hover:bg-brand-ink` (accessible deep green with white text)
  - `ink`: `bg-brand-ink text-background hover:bg-foreground` (used inside `--brand` / `--mint` containers)
  - `outline`: `border-2 border-foreground bg-background text-foreground hover:bg-foreground hover:text-background`
  - `secondary` / `ghost` / `link` / `destructive`
- **Button Sizes & Touch Targets**: `sm` (`h-10`), `default` (`h-12`), `lg` (`h-14`), `icon` (`h-11 w-11` = `44x44px` minimum mobile touch target). All buttons include `cursor-pointer`, `active:scale-[0.98]`, `focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-brand-action`, and `disabled:opacity-60 disabled:cursor-not-allowed`.

---

## 5. Bilingual Typography & Devanagari (`html[lang="hi"]`) Engineering

### Font Loading (`src/routes/__root.tsx`)
Google Fonts `<link>` preconnects and loads:
- `Inter` (`400;500;600;700`)
- `Manrope` (`600;700;800`)
- `Noto Sans Devanagari` (`400;500;600;700;800`)
- `Poppins` (`600;700;800`)

### Why `html[lang="hi"]` Has Explicit CSS Overrides (`src/styles.css` lines 155–184)
Devanagari script relies on horizontal shirorekha top bars, conjunct ligatures, and vowel matras above/below the baseline:
1. **Tight negative tracking (`-0.03em` to `-0.045em`) collides Hindi glyphs.** Therefore `src/styles.css` overrides `letter-spacing: 0em !important` for `html[lang="hi"]`, `:lang(hi)`, `.eyebrow`, and `[class*="tracking-"]`, and components conditionally omit `tracking-tight` / `uppercase` whenever `isHindi` is true.
2. **Tight display line-height (`0.98`) clips upper/lower matras.** Therefore `html[lang="hi"]` expands `body` to `line-height: 1.7`, `.text-display` to `line-height: 1.16`, and `.text-h2` to `line-height: 1.22`, and swaps headings to `--font-hindi-display` (`"Poppins", "Noto Sans Devanagari", "Manrope", ...`).
3. **Inline mixed-language blocks** (such as Hindi testimonials rendered when `locale === "en"`, e.g. `TestimonialSection`) MUST set `lang={current.lang}` and switch to `font-hindi leading-relaxed tracking-normal` when `current.lang === "hi"`.
