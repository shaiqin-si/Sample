---
name: lab-bridge
description: Integration playbook for embedding BRIX and the standalone Class 8 AI Chapter 1 lab inside a Tailwind CSS portal without style collisions.
---

# Lab Bridge — Zero-Collision Integration Playbook

## 1. Preserving Assets & Gameplay
- Copy all 94 `.webp` images from `UI UX/standalone-lab-class8-ai-ch1/public/images/` into root `public/images/`.
- Copy `UI UX/assets/brand/logo.webp` into `public/brand/logo.webp`.
- Port `src/brix/` (all 29 expressions, 9 costumes, SVG orb) so both portal and lab share one BRIX module.
- Preserve all 11 missions (`m1`–`m11`) and `learn/*` logic intact. Unify warn color to `#f59e0b`.

## 2. Preventing Tailwind CSS Collisions (CRITICAL)
The standalone lab uses plain global classes (`.btn`, `.panel`, `.star`, `.toast`) and `body { overflow: hidden }`, which WILL break if mixed directly with Tailwind Preflight.
Use ONE of these two clean isolation strategies (Strategy A preferred):
- **Strategy A (Recommended — Isolated Vite Sub-Entry Iframe):**
  - Configure Vite `rollupOptions.input` with `main: "index.html"` and `lab: "lab.html"`.
  - Mount the Class 8 lab inside `lab.html` WITHOUT importing Tailwind CSS there.
  - Render `<iframe src="/lab.html" ... />` fullscreen inside the portal's lab shell and exchange events via `window.postMessage` (origin-checked).
- **Strategy B (Scoped Wrapper):**
  - If mounted in the same DOM tree, strip `body`/`html` overrides from the lab CSS and scope every lab rule under `.oathwell-lab-scope`, ensuring Tailwind resets do not override lab buttons/headings.

## 3. Standardized 3-Event Telemetry Bridge
Wire `store.ts` and `MissionRunner.tsx` to emit:
1. `OATHWELL_PROGRESS`: `{ pct: number, step: number, missionId: string }`
2. `OATHWELL_MISTAKE`: `{ step: number, mistakes: number, missionId: string }` (auto-flags Amber on Teacher heatmap at 3+ mistakes)
3. `OATHWELL_COMPLETE`: `{ stars: 1 | 2 | 3, missionId: string }`

And listen for host commands:
- `OATHWELL_GATE`: `{ maxAllowedMission: number }` (enforces Teacher's Step Gatekeeper cleanly)
