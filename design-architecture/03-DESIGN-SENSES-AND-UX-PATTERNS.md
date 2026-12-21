# 03 — Design Senses & UX Patterns (Pro Max + Anti-Slop Applied)

This guide translates the global **`ui-ux-pro-max`** intelligence and **`no-ai-design-slop`** craft principles into concrete architectural rules for every surface in the **Shrimati Anita Devi Foundation** website.

---

## 1. Reconciling `ui-ux-pro-max` Recommendations with the Foundation's Locked System

Running `ui-ux-pro-max` (`search.py`) for `"non-profit NGO humanitarian charity food relief transparent donation"` surfaces:
- **Product Profile (`products.csv`)**: *Non-profit/Charity* -> **Accessible & Ethical + Organic Biophilic** (`Minimalism & Swiss Style`, `Editorial Grid / Magazine`), Pattern: **Storytelling-Driven + Trust**, `rtl_level: full`.
- **Landing Pattern (`landing.csv`)**: **Trust & Authority + Conversion** -> `Hero (mission/credibility) > Proof (certs/records) > Overview > Clear CTA path`.
- **Anti-Patterns Flagged**: *No impact data* (solved via qualitative honest reporting when numerical records are unverified), *Hidden financials* (solved via `TrustSection` + `/transparency` bank/UPI/PAN/registration disclosure).
- **Critical Translation Rule (`no-ai-design-slop` Principle 3 & System Gate)**:
  - `search.py` default palettes/fonts (e.g., Cyan `#0891B2` + Orange `#EA580C`, or `Playfair Display` italic) are **generic industry fallbacks** and MUST **NOT** override `design.md`.
  - **Keep** the UX/accessibility/structure insights from `ui-ux-pro-max` (`ux-guidelines.csv`, `stacks/react.csv`, `stacks/shadcn.csv`, `stacks/html-tailwind.csv`) and **render 100% of them through the foundation's locked `oklch` white/bright-green tokens and `Manrope`/`Inter`/`Noto Sans Devanagari`/`Poppins` typography**.

---

## 2. Surface-by-Surface Design Architecture

### A. Navigation & Bilingual Switcher (`Header.tsx`)
- **Pattern**: Single-row sticky header (`h-16 md:h-[4.5rem]`), capsule desktop nav (`rounded-full border`), causes dropdown (`DropdownMenu`) showing numbered anchors (`/what-we-do#food`..`#nature`), always-accessible mobile `Donate` pill (`sm:hidden`) + `Sheet` drawer (`lg:hidden`).
- **Craft Rules**:
  - Highlight active route consistently (`bg-background text-brand-ink shadow-2xs` on desktop; `bg-mint text-brand-ink` in drawer) — never rely on uneven borders or outlines alone.
  - Bilingual switcher (`English` / `हिन्दी`) is exposed both in the desktop utility bar and inside the top of the mobile `Sheet` drawer with `aria-pressed` state and `min-h-11` tap targets.
  - Because sticky header is `4rem–4.5rem` tall, global `html { scroll-padding-top: 5.5rem; }` and `scroll-mt-24` on target cards keep keyboard focus and hash targets unobstructed (`focus-not-obscured`, WCAG 2.2 AA).

### B. Hero Carousel (`HeroCarousel.tsx`)
- **Composition**: Split editorial desktop composition (`lg:grid-cols-12`, copy `lg:col-span-6`, documentary photo `lg:col-span-6 min-h-[520px]`), mobile-first top-image (`36–40svh`) + stable bottom controls so hero fits cleanly above the fold without horizontal overflow.
- **Accessibility & Motion (`auto-rotation-controls` + `dragging-alternative`)**:
  - Visible **Pause / Play**, **Previous**, **Next**, and **Slide Selector** buttons (`aria-roledescription="carousel"`, `aria-pressed` / `aria-current`).
  - Auto-advance (`7000ms`) pauses on **user pause**, **hover**, **focus capture**, **offscreen** (`IntersectionObserver` threshold `0.25`), and **`prefers-reduced-motion: reduce`**.
  - Supports touch swipe / mouse drag (`threshold > 50px`, `touch-pan-y`), plus keyboard `ArrowLeft`/`ArrowRight` on the carousel region.
  - Progress bar uses GPU `transform: scaleX(...)` rather than `width`.

### C. Promise Marquee (`Marquee.tsx`)
- **Pattern**: Full-width solid `--brand` (`#16C953`) with `--brand-ink` (`#06260E`) bold display type.
- **Anti-Slop & A11y Guardrails**:
  - Container enforces `overflow-hidden` inside `overflow-x: clip` document so zero horizontal scrollbar occurs.
  - Duplicated `<ul>` row carries `aria-hidden="true"` so screen readers read the promise once.
  - `motion-reduce:hidden` hides the moving track and reveals a clean centered static `<p class="motion-reduce:block">` fallback.

### D. Trust & Transparency (`TrustSection`, `/transparency`)
- **Honesty Principle**: Every credential (`Registration BR/2022/055854`, `PAN ABHCS6171P`, bank account `AUBL0002580`, UPI QR `upiQr`) comes directly from `src/content/site.ts`. Never invent seals, awards, CSR badges, or unverified 80G approval assertions beyond what the verified copy states.
- **Layout**: `4 / 8` split with crisp 1px bordered `CertificateCard` / `<dl>` pairs (`tabular-nums` / `break-words` so long account numbers and emails never overflow narrow 320px viewports).

### E. Programme Showcase & Impact (`BentoGrid`, `ImpactSection`, `WomenSection`, `NatureSection`, `CowSection`, `FoodSection`)
- **Anti-Slop Visual Variety**: Notice how each cause section deliberately uses a distinct editorial composition instead of cloning the same rounded-card template:
  - `BentoGrid`: 12-column asymmetrical grid (`7 / 5` + `5 / 7`), contrasting `photo` dark-scrim cards with one solid `--brand` green `Women` card.
  - `ImpactSection`: Deep `--brand-ink` editorial contrast band with **qualitative** 4-pillar grid (`/* qualitative: no verified figures yet */` — strictly honoring product truth over fake animated numbers).
  - `WomenSection`: `--mint` backdrop, asymmetric collage + overlapping `--brand` callout card (stacking safely above gallery thumbnails on mobile via `mt-3 ... lg:absolute`), 4 structured pillars.
  - `NatureSection`: Full-bleed `21:9` landscape visual with `<IllustrativeTag />` + clean `divide-y border-y` action list (demonstrating **proximity/dividers instead of nested cards**).
  - `CowSection`: `--secondary` backdrop, circular portrait frame (`rounded-full`) with Hindi devotional eyebrow (`lang="hi"`).
- **Photo Integrity**: `Img` uses `object-cover object-[center_22%]`, explicit `width`/`height` for zero CLS, `loading="lazy"` below the fold, and `<IllustrativeTag />` whenever `photo.illustrative === true`.

### F. Donation & Contact Forms (`/donate`, `/contact-us`)
Guided directly by `ui-ux-pro-max` (`ux-guidelines.csv` Form rules + `stacks/shadcn.csv`):
- **Preserve Approved Donation Rules (`src/lib/donation-rules.ts`)**:
  - Presets `₹251`, `₹501` (default), `₹1,101`, `₹2,501`, `₹5,001`, `₹11,000`, `₹21,000`; custom amount `₹10`–`₹1,000,000`; 5 causes (`food`, `women`, `cow`, `nature`, `general`).
  - Conditional 80G tax-receipt block (`wants80g` checkbox) revealing `pan` (`ABCDE1234F`) and `address` (`>= 10` chars) only when requested.
  - The donation form collects the amount and donor details, then shows bank transfer instructions. Donors can copy account details and open an email draft with their transfer reference. Staff confirm the transfer manually.
- **Form UX & Accessibility Rules (Required for New/Updated Forms)**:
  1. **Visible labels**: `<label htmlFor>` on every control; never placeholder-only.
  2. **Preserve input on error**: Never reset form state on failed validation or server error.
  3. **No premature errors**: Validate modified fields on blur or submit; clear each field error immediately when edited (`clearError`).
  4. **Inline + Summary Error Accessibility**: Pair `aria-invalid={Boolean(errors.field)}` with `aria-describedby` pointing to each error `<p id="...-error">`, and on multi-error failed submit, include and focus a top error summary (`role="alert" tabIndex={-1}`) linking directly to each invalid field.
  5. **Interactive Button Affordance**: Keep submit buttons enabled (disable only during in-flight async mutation with clear loading indicator).

### G. Gallery, Lightbox & Documentary Video (`/gallery`)
- **Category Filter**: Pill group (`role="group"`) with `aria-pressed` and `min-h-11` targets; resets `activeIndex` on category switch.
- **Masonry & Lazy Media**: CSS `columns-1 sm:columns-2 lg:columns-3` with `break-inside-avoid`, `loading="lazy"`, and explicit intrinsic `width`/`height`.
- **Accessible Lightbox**: Uses Radix `<Dialog>` (`DialogContent`, `DialogTitle`, `DialogDescription`) which traps focus automatically, supports `Escape` close, returns focus to trigger, and wires `ArrowLeft`/`ArrowRight` stepping plus visible Previous/Next buttons.
- **Video Sustainability (`auto-play-video`)**: Documentary video (`youtube-nocookie.com`) renders a lightweight poster image first and loads the `<iframe>` **only on explicit user click** (never autoplays audio or heavy iframe bundles on page load).

### H. Testimonials, FAQ & Final CTA (`TestimonialSection`, `FaqSection`, `FinalCTA`, `Footer`)
- `TestimonialSection`: Displays authentic Hindi/English quotes with explicit `lang={current.lang}`, `tabular-nums` counter (`01 / 0N`), keyboard `ArrowLeft`/`ArrowRight`, and visible `Prev`/`Next`/dot buttons (`aria-current`).
- `FaqSection`: Uses accessible Radix `Accordion` (`type="single" collapsible`) with generous `py-5` trigger height and `leading-relaxed` answers.
- `FinalCTA`: Full-width `--brand` (`#16C953`) with oversized `--brand-ink` typography and `motion-safe:animate-[spin_60s_linear_infinite]` decorative sunburst hidden from screen readers (`aria-hidden`) and halted under reduced motion.
- `Footer`: High-contrast `--brand-ink` backdrop, verified registration/PAN `<dl>`, 3 structured link columns (Explore, Causes, Contact), 4 preserved legal links, and Donate CTA.
