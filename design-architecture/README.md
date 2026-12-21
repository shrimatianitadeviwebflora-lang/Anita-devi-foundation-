# Design & Project Architecture Index

Welcome to the workspace-level `design-architecture/` documentation for the **Shrimati Anita Devi Foundation** web application. This folder maps the exact codebase, TanStack Start routing, Tailwind CSS v4 `oklch` design system, bilingual English/Hindi rules, and the integrated **`ui-ux-pro-max` + `no-ai-design-slop`** craft workflow.

---

## 1. End-to-End Architecture Map (Global Antigravity + Workspace)

```text
GLOBAL ANTIGRAVITY LAYER (~/.gemini/ & ~/.agents/)
├── ~/.gemini/AGENTS.md                             # Global always-on rule anchor across Antigravity surfaces
├── ~/.gemini/config/
│   ├── skills/                                     # Shared App + CLI + IDE skills
│   │   ├── ui-ux-pro-max/                          # Design intelligence CLI (scripts/search.py + CSV catalogs)
│   │   ├── brand/, design-system/, ui-styling/     # Sibling design & token tooling
│   │   ├── no-ai-design-slop/                      # Passive anti-slop quality gate + ARTICLE.md catalog
│   │   └── audit-ai-design-slop/                   # Read-only evidence-backed design audit workflow
│   ├── plugins/design-architect/                   # Global plugin packaging rules, orchestrator skills, agents & hooks
│   └── design-architecture/                        # Global 12-file Design Senses Atlas (00..10)
└── ~/.agents/skills/                               # Universal skills mirror

WORKSPACE LAYER (/Users/amiteshinteligenceai/Office/anita-devi-foundation-main/)
├── README.md                                       # Shrimati Anita Devi Foundation brief & local dev guide
├── design.md                                       # Project Visual Design Single Source of Truth (SSOT)
├── design-architecture/                            # THIS FOLDER: Complete project & design-system architecture docs
│   ├── README.md                                   # Architecture map & reading order (this file)
│   ├── 01-PROJECT-FOLDER-AND-ROUTING-ARCHITECTURE.md
│   ├── 02-DESIGN-SYSTEM-AND-TOKENS.md
│   ├── 03-DESIGN-SENSES-AND-UX-PATTERNS.md
│   └── 04-PRE-SHIP-GATES-AND-AUDIT-CHECKLIST.md
└── src/                                            # Application source (TanStack Start + React 19 + Tailwind v4)
```

---

## 2. How to Read & Use This Folder

| Document | Audience & When to Read | Core Contents |
| :--- | :--- | :--- |
| **[design.md](../design.md)** | Read **first** before any UI edit | Locked `oklch` palette (`#FFFFFF` + `#16C953`), `en`/`hi` font & tracking invariants, layout/motion/form contracts, dual-skill gates. |
| **[01-PROJECT-FOLDER-AND-ROUTING-ARCHITECTURE.md](./01-PROJECT-FOLDER-AND-ROUTING-ARCHITECTURE.md)** | Adding routes, debugging SSR/middleware, checking generated files | Exact `src/` layout, TanStack Start routes, `start.ts`/`server.ts`/`router.tsx`, `i18n.tsx`, `content/*`. |
| **[02-DESIGN-SYSTEM-AND-TOKENS.md](./02-DESIGN-SYSTEM-AND-TOKENS.md)** | Editing `src/styles.css`, tokens, shadcn primitives, or Hindi typography | Tailwind v4 `@theme inline` & `:root` `oklch` dictionary, `Button` variants, radius scale, `html[lang="hi"]` rules. |
| **[03-DESIGN-SENSES-AND-UX-PATTERNS.md](./03-DESIGN-SENSES-AND-UX-PATTERNS.md)** | Designing or refactoring any section, carousel, gallery, or form | Section-by-section adaptation of `ui-ux-pro-max` + `no-ai-design-slop` to this foundation's real components & flows. |
| **[04-PRE-SHIP-GATES-AND-AUDIT-CHECKLIST.md](./04-PRE-SHIP-GATES-AND-AUDIT-CHECKLIST.md)** | Before finalizing any PR, UI update, or visual audit | 8 Compact Gates, 5-Step Removal Test, 6 High-Signal Clusters, P0–P3 triage, responsive/EN-HI/reduced-motion/build verification. |

---

## 3. Precedence & Conflict Resolution

1. **`design.md`** governs all visual tokens, typography, and brand decisions for this project. If a generic `ui-ux-pro-max` CLI query outputs a generic palette (e.g., blue/orange) or generic serif pairing, **keep the UX/accessibility logic and translate all styling into the foundation's locked `oklch` tokens and `Manrope`/`Inter`/`Noto Sans Devanagari`/`Poppins` stack**.
2. **`no-ai-design-slop` + `ui-ux-pro-max`** govern execution quality, component state completeness, accessibility (WCAG 2.2 AA), and subtraction-first anti-slop cleanup.

---

## 4. Essential Project Commands (Bun)

| Task | Command | Notes |
| :--- | :--- | :--- |
| Development server | `bun run dev` | Runs `vite dev` (TanStack Start SSR + Vite 8). |
| Unit & E2E tests | `bun run test` | Runs `vitest run` (`src/test/*.test.{ts,tsx}` with jsdom). |
| Lint & format check | `bun run lint` | Runs `eslint .` (includes `eslint-plugin-prettier` and `no-restricted-imports`). |
| Production build | `bun run build` | Runs `vite build` via Nitro (`cloudflare` default target). |
| Query design intelligence | `python3 ~/.gemini/config/skills/ui-ux-pro-max/scripts/search.py "<query>" --domain ux` | Python 3 stdlib only; combine with `--stack shadcn` or `--stack react`. |
