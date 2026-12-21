# 04 — Pre-Ship Gates & Design Audit Checklist

Every UI feature, redesign pass, or bug fix in `/Users/amiteshinteligenceai/Office/anita-devi-foundation-main` must pass this verification gate before completion.

---

## 1. The 8 Compact Quality Gates (`no-ai-design-slop`)

Check every section, component, effect, and interactive state against all 8 gates:

| Gate | Question to Answer & Verify in This Project |
| :--- | :--- |
| **1. System** | Does it strictly use `src/styles.css` `oklch` tokens, `--radius` ladder, `Manrope`/`Inter`/`Noto Sans Devanagari`/`Poppins`, `shadcn/ui` `new-york`, and `lucide-react`? |
| **2. Hierarchy** | Is the primary focal point and CTA (`Donate Now` / cause action) immediately obvious from scale, contrast, and spacing without redundant eyebrows, badges, or fake step numbers? |
| **3. Composition** | Are alignment, `container-site` gutters, proximity, intentional overlaps (`IntroSection` / `WomenSection`), and vertical rhythm balanced with zero horizontal overflow at `320px–1920px`? |
| **4. Typography** | Are `en` and `hi` type roles clear, body >= `16px`, measure <= `75ch`, and `html[lang="hi"]` free of negative tracking or uppercase transforms that clip Devanagari matras? |
| **5. Color & Material** | Is `--brand` (`#16C953`) paired exclusively with `--brand-ink` (`#06260E`) dark text, `--brand-action` (`#087A35`) used for links/rings, and zero purple gradients, glows, or unmotivated glass? |
| **6. Product Truth** | Are credentials (`BR/2022/055854`, `ABHCS6171P`), photos, `IllustrativeTag` flags, qualitative impact copy, and UPI/Bank details 100% genuine and un-fabricated? |
| **7. Interaction** | Are `default`, `hover`, `active`, `focus-visible`, `loading`, `empty`, `error`, `disabled`, `selected`/`aria-pressed`, and `success` states complete and accessible? |
| **8. Motion & Access** | Do animations use `transform`/`opacity` only, keep `[data-reveal]` visible without JS, provide carousel/marquee pause controls, and honor `prefers-reduced-motion: reduce`? |

---

## 2. The 5-Step Removal Test (Subtraction-First Cleanup)

Whenever any visual layer, card, badge, icon tile, border, shadow, or animation feels suspect:
1. **Name it precisely**: e.g., *tracked uppercase eyebrow*, *nested border-in-border card*, *pulsing status dot*, *hover scale*, *hero badge pill*, *unpaired diffuse shadow*.
2. **State its job**: What concrete information, state, hierarchy, navigation aid, or brand meaning does it carry?
3. **Mentally remove it**: If meaning, state, action, hierarchy, and brand character survive — and clarity improves — **delete it**.
4. **Smallest correction**: If deletion causes a real loss (e.g., grouping or state clarity), solve it with the smallest tool in the existing system (spacing, 1px `--border`, `--secondary` surface, or typography weight).
5. **Replace only when essential**: Never compensate for deleting one decorative crutch by adding a new effect.

---

## 3. High-Signal Anti-Slop Clusters to Reject

1. **Generic AI SaaS**: Overused tracked eyebrow + hero pill + purple/cyan gradient + radial glow + glass cards + identical 3-column rounded-square icon tiles.
2. **Card Apocalypse**: Outer section container wrapping nested feature cards with pills, thick side stripes, borders AND heavy shadows stacked together.
3. **Motion Theater**: Hidden-at-rest (`opacity: 0`) sections that break without JS, identical scroll reveals on every paragraph, pulsing fake "live" status dots, or layout-thrashing width/height animations.
4. **Fake Sophistication**: Micro monospace ceremony labels, decorative background grids, fake dashboards, or invented impact counters (`"100,000+ Meals Served"` without verified records).
5. **Reference Mismatch**: Copying cyan/orange palettes or unrelated serif fonts directly from a generic generator into this white/green editorial site.
6. **Polish Before Truth**: Fancy animations or micro-polish masking broken forms, missing Hindi strings, dead links, or unreadable contrast on mobile.

---

## 4. Audit Severity Triage (`audit-ai-design-slop` Contract)

When reviewing code or rendered pages (or invoking `@foundation-ui-reviewer`):
- Classify every finding strictly as **`Quality defect`** or **`Slop pattern`** with concrete file/line/viewport evidence (never guess AI authorship or emit numeric taste scores).
- **P0 (Blocker)**: Prevents donation/contact completion, breaks route matching, violates WCAG 2.2 AA contrast/keyboard access, hides content at `opacity: 0`, or fabricates NGO proof.
- **P1 (High)**: Materially harms trust, EN/HI Devanagari legibility, mobile responsiveness (`320px`–`430px`), sticky focus visibility, or carousel/form error clarity.
- **P2 (Medium)**: Repeated card/container slop, inconsistent radii/spacing, missing secondary interaction states, or unmotivated decorative stacking.
- **P3 (Low)**: Minor optical alignment, numeral alignment (`tabular-nums`), or polish refinement.

---

## 5. Mandatory Pre-Ship Verification Matrix

Run and verify **every applicable check** after UI changes:

### Automated Checks (Bun)
```bash
bun run test    # Vitest: routing, asset integrity, donation Zod rules, EN/HI site E2E
bun run lint    # ESLint + Prettier + forbidden Next.js imports check
bun run build   # Nitro + Vite production SSR & client bundle check
```

### Visual, Bilingual & Accessibility Checks
- **Viewports**: `320px`, `375px`, `390px`, `430px` (mobile), `768px` (tablet), `1024px`, `1280px`, `1440px`, `1920px` (desktop) — zero horizontal scrollbar (`overflow-x: clip`), no sticky header occlusion, no clipped dropdowns/popovers.
- **Bilingual Parity**: Toggle `English` <-> `हिन्दी` (`?lang=hi` / Header button / Mobile Sheet switcher) and confirm zero untranslated strings, zero colliding Devanagari matras, and working route titles.
- **Keyboard & Focus**: Tab from top nav through dropdowns, carousel Prev/Next/Pause, forms, accordion triggers, and gallery Dialog lightbox (`Escape` closes & restores focus).
- **Reduced Motion**: Enable `prefers-reduced-motion: reduce` and confirm HeroCarousel stops auto-advancing, AnimatedMarquee shows static centered copy, FinalCTA sunburst stops spinning, and all content renders immediately.
- **Generated & Secret Files Audit**: Confirm `src/routeTree.gen.ts` is auto-generated cleanly and `.env*` secrets remain untracked and unexposed.
