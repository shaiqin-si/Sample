---
name: ui-craft
description: Industrial-standard EdTech SaaS UI/UX craft rules for Oathwell Academy. Use whenever designing or coding layouts, dashboards, navigation, cards, modals, or mobile teacher controls.
---

# UI Craft — Anti-AI-Slop Engineering Rules

## 1. Visual Hierarchy & Layout Discipline
- **Desktop Shell:** 248px collapsible left sidebar (76px icon rail when collapsed) + 64px top bar on `#eaf0f5` / `#f4f7fa` canvas with crisp `#ffffff` cards and `1px solid #dbe3ea` borders.
- **Typography:** Use `Space Grotesk Variable` for page titles, KPI numbers, and section headers; `Nunito Variable` for body copy, controls, and labels. Keep tabular numerals (`tabular-nums`) on all counters and timers.
- **Restraint Over Decoration:** No rainbow gradients, no neon glows, no floating random emojis as primary icons (always use `lucide-react` with consistent `1.75` stroke width).
- **Real Data Density:** Never render empty placeholder boxes or fake "chart coming soon" rectangles. Build clean, real SVG/CSS progress bars, heatmaps, and status badges driven directly from `labStore.ts`.

## 2. Mobile-First Teacher Ergonomics (390px)
- Teachers walk around the lab holding a phone in one hand.
- Primary actions (**Freeze All**, **Unlock**, **Hint**, **End Period**) must sit in a thumb-friendly bottom dock or top sticky bar with minimum `44px` tap targets.
- Seat heatmap must fit cleanly in 5 columns on mobile (`PC-01`..`PC-25`) without horizontal scroll, and tapping a seat opens a clean bottom sheet.

## 3. Interaction Polish
- Every button must perform a real state mutation or navigation (zero dead buttons).
- Provide crisp empty states, confirmation dialogs for destructive actions (delete school / end period), and smooth 150–200ms transitions.
- Use `public/brand/logo.webp` cleanly in the sidebar/login header and BRIX (`src/brix/Orb.tsx`) sparingly where helpful.
