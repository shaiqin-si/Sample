---
name: print-layouts
description: Clean A4 print and PDF export formatting rules for Principal Monthly ROI reports and Super Admin School Onboarding Kits.
---

# Print Layouts — Executive PDF & Onboarding Kit Rules

## 1. Dedicated `@media print` Stylesheet
- Hide all navigation bars, sidebars, action buttons, and toast overlays via `.no-print { display: none !important; }` inside `@media print`.
- Force crisp white backgrounds, dark `#1e2b3a` ink, and `print-color-adjust: exact; -webkit-print-color-adjust: exact;` so teal headers and progress bars print cleanly.
- Set `@page { size: A4 portrait; margin: 14mm; }` and prevent awkward card splits with `break-inside: avoid; page-break-inside: avoid;`.

## 2. Two Printable Deliverables
1. **Principal Monthly AI Lab ROI Report:**
   - School header with Oathwell Academy logo, month/year, KPI summary strip (Total Lab Hours, Active Grades, Avg Mastery %, Periods Logged), Grade 3–8 syllabus table, and Substitute Audit summary.
2. **Super Admin School Onboarding Kit:**
   - Page 1: Principal credentials, 6 Grade Teacher role credentials (`class3.lab`–`class8.lab`), and large bold 6-digit Lab Pairing Code (`SCH-402`) with 3-step setup instructions.
   - Page 2: Clean dashed-border cut-out grid of 25 desk pairing stickers (`PC-01` to `PC-25`) showing School Name + Pairing Code + Desk ID.
