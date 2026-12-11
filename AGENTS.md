# AGENTS.md — Oathwell Academy Portal

## 1. Goal & Design Standard
- Build **Oathwell Academy**, a top-tier Indian K-12 EdTech SaaS portal for CBSE schools (Class 3–8 Shared Computer Lab architecture).
- Treat `UI UX/` as **brand and functional reference**, NOT a rigid static template. Elevate the entire product to crisp, industrial-standard SaaS polish (clean spacing, clear hierarchy, restrained shadows, zero AI slop, zero decorative clutter).
- **Zero New Image Generation:** Reuse ONLY `UI UX/assets/brand/logo.webp` and the 94 `.webp` images from `UI UX/standalone-lab-class8-ai-ch1/public/images/`. Everywhere else use `lucide-react` icons, clean data visuals, and the BRIX SVG orb.

## 2. Tech Stack & Brand Tokens
- **Stack:** React 19 + TypeScript + Vite `6.4.5` + Tailwind CSS + `lucide-react` + `@fontsource-variable/nunito` (UI/body) + `@fontsource-variable/space-grotesk` (headings/KPIs).
- **Colors:**
  - Canvas: `#eaf0f5` / `#f4f7fa` | Cards: `#ffffff` | Soft Surface: `#f6f9fb` | Borders: `#dbe3ea`
  - Brand Teal: `#e9f8f5` (50), `#cdeee7` (100), `#9fdccf` (200), `#3fbfa6` (400), `#1fa98e` (500), `#168a75` (600), `#146e5f` (700), `#0b4a41` (deep)
  - Text Ink: `#1e2b3a` | Soft Ink: `#3b4a5a` | Muted: `#5b6b7c`
  - Semantic: OK `#22a06b`, Warn `#f59e0b` (unified), Bad `#d64545`, Lab Navy `#10263f` / `#0b1b2e`

## 3. Required Skills & Spec
- Always read `SPEC.md` before building features.
- Load and follow the matching skill in `.agents/skills/` before working in that area:
  - `.agents/skills/ui-craft/SKILL.md` for all UI screens, navigation, and responsive layouts.
  - `.agents/skills/lab-bridge/SKILL.md` when integrating BRIX and the Class 8 Chapter 1 lab.
  - `.agents/skills/print-layouts/SKILL.md` when building printable PDF reports and onboarding kits.

## 4. Non-Negotiable Quality Gate
- Keep the reference `UI UX/` folder intact (copy needed assets into root `public/` and `src/`).
- Zero external DB keys required: sync all 4 portals in real time across tabs using `localStorage` + `BroadcastChannel("oathwell-live-v1")`.
- Before finishing ANY task, run:
  `npx tsc --noEmit && npm run build`
  Fix every TypeScript, Vite, or asset-path issue before committing.
