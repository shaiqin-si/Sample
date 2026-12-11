# SPEC.md — Oathwell Academy Feature & Acceptance Checklist

## Scope Boundaries
- **Target Scope:** Class 3–8 Shared Computer Lab (1 school, 1 physical lab `Lab-1` with `PC-01`–`PC-25`, 2–3 students/PC, 6 Grade Teachers, 1 Principal, 1 Super Admin).
- **Explicitly Excluded:** Projector-only modes, Class 9–12 individual track, heavy video/screen streaming, external DB keys, and newly generated raster images.
- **Active Lab Rule:** Clicking ANY unlocked chapter in Student PC, PTM Kiosk, or Super Admin Sandbox launches the integrated **Class 8 AI Chapter 1 Interactive Lab** (preserving its 11 missions and 94 `.webp` images while upgrading outer visual polish).

## Hardcoded Demo Accounts & Seed Data
- **School:** Greenwood Public School (CBSE) | **Lab:** Lab-1 (`PC-01` to `PC-25`) | **Pairing Code:** `SCH-402`
- **Super Admin:** `admin@oathwell.edu` / `Admin@123`
- **Principal:** `principal@greenwood.edu` / `Principal@123`
- **Teachers (Role-Based Grade Logins):** `class3.lab@greenwood.edu` through `class8.lab@greenwood.edu` / `Lab@123`
- **Student Shared PC:** 6-digit Pairing Code `SCH-402` + Desk `PC-01`..`PC-25` (no student password)
- Login screen MUST provide both credential login inputs AND a sleek 1-click Demo Access drawer displaying all credentials clearly.

## 1. Student Shared PC Portal (`/student`)
- [ ] One-time 6-digit Lab Pairing (`SCH-402` + PC selector) saved permanently in browser.
- [ ] Clean waiting state (with BRIX `idle`/`hello`) when no period is active.
- [ ] Class 3–8 Dashboard auto-bound to the active grade started by the teacher, with live locked/unlocked chapters.
- [ ] Fullscreen integrated Class 8 AI Ch 1 lab launcher.
- [ ] Silent **Raise Hand** button (instant red pulse on Teacher heatmap).
- [ ] Side-docked **BRIX Assistant** (using real expressions) with **3-Tier Hint Ladder** (Visual Nudge -> Everyday Analogy -> Guided Step) and **Bilingual Eng/Hinglish AI Glossary** tooltips.
- [ ] **Offline Auto-Save** status badge.
- [ ] **Fast-Finisher Bonus Sandbox** unlocked on completion + **15-Sec 1-Tap Reflection Card** (zero typing).
- [ ] Instant reaction to Teacher controls: **Eyes on Teacher Freeze Overlay**, **Single PC Lock**, **Step Gatekeeper** enforcement, **Broadcast Quick Hint** toast, and **15-Sec Live Pulse Poll** modal.
- [ ] Subtle collapsible **Demo Sync Controls** pill for presenter testing (simulate 3 mistakes / instant complete).

## 2. Teacher Portal (`/teacher` — Phone-First 390px + Desktop 1366px+)
- [ ] Grade role login + optional **Substitute / Covering Teacher Name** logged in period history.
- [ ] **Start Period / End & Save Period** with 1-tap Lab-1 conflict handover if previous class stayed open.
- [ ] **Live Lab Seat Heatmap (`PC-01`–`PC-25`)**: Green (smooth), Amber (3+ mistakes), Red (Hand Raised), Blue (Done + Sandbox), Navy (Frozen/Locked). Tap any desk to inspect step, **Clear Alert**, or **Lock/Unlock Single PC**.
- [ ] 1-tap **Freeze All Screens** & **Chapter Lock/Unlock**.
- [ ] **Step Gatekeeper** range control (Steps 1–3, Steps 1–6, Full Lab).
- [ ] **Live Misconception Radar** banner auto-triggering when 4+ PCs stall on the same step (with 1-tap Pause).
- [ ] **Broadcast Quick Hint** composer + **15-Sec Live Pulse Check Poll** (with live vote tally).
- [ ] **2-Min Chapter Cheat-Sheet** (3 talking points + pitfalls) + **Unplugged Backup Mode** (30-min zero-computer activity for power/Wi-Fi cuts).

## 3. Principal Portal (`/principal`)
- [ ] **Class 3–8 CBSE Syllabus Pace Tracker** + section comparison (e.g., 6A vs. 6B) updated from saved period logs.
- [ ] **Weekly Lab Timetable Heatmap** (Mon–Sat utilization) + **Substitute Handover Audit Log**.
- [ ] 1-click **Monthly AI Lab ROI Printable PDF** (`window.print()` with clean A4 print styles).
- [ ] **PTM Live Demo Kiosk Mode** (clean parent showcase launching the interactive lab + discreet Exit Kiosk button).

## 4. Super Admin Portal (`/admin`)
- [ ] **School Lifecycle Manager** (add, pause, delete schools + Grade 3–8 & AI/CT track toggles).
- [ ] **6-Digit Lab Pairing Code Generator** (copy/rotate) + **Device Health Monitor** (`PC-01`–`PC-25`).
- [ ] 1-click **Printable School Onboarding Kit** (Principal login, 6 Teacher logins, Pairing Code, cut-out PC desk stickers).
- [ ] **Activity Testing Sandbox** (isolated lab preview that does not affect live school metrics).

## 5. Documentation
- [ ] Executive root `README.md` (overview, demo credentials table, local run, Vercel deploy, 2-window live sync guide).
- [ ] `docs/workflow/ARCHITECTURE.md`, `docs/workflow/CLASSROOM_WORKFLOW.md`, `docs/workflow/ACTIVITY_PLUGIN_SDK.md`.
