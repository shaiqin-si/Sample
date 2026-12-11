# Oathwell Academy: UI/UX design pack

A copy of every screen of the Oathwell Academy web app, made to share with designers and AI models for
feedback. It shows only how the app looks and flows. There's no backend, and the lab activities are left out.

## What's inside

| Item | What it is |
|---|---|
| `index.html` | **Start here.** Double-click to open. Every screen as a card, in flow order |
| `screens/` | 29 screens as HTML pages. They look exactly like the real app (same fonts, colours, BRIX orb). The menu and portal links move between screens. Buttons and forms don't work |
| `screenshots/1366x768/` | A PNG of every screen at a laptop size |
| `screenshots/1920x1080/` | The same screens on a large monitor |
| `DESIGN_GUIDE.md` | Users, user flow, layout, colours, type, components, BRIX, motion, the fixed design rules |
| `screens.json` | A machine-readable list of the screens (file, title, portal, note) |
| `assets/` | The font (Nunito) and the logo used by the pages |
| `standalone-lab-class8-ai-ch1/` | **The current, real lab** (Class 8 AI Chapter 1). Use it as the activity in the product. Read its README.md |

## The 29 screens

- **Login & logout (2):** login, login with a wrong password. Log out returns to login.
- **Student (9):**
  - Dashboard, Labs & Missions, Syllabus, Achievements and Meet BRIX
  - The Ask BRIX drawer and the menu collapsed
  - The lab frame, with the activity area blanked on purpose
- **Teacher (7):** Dashboard, My Classes, Curriculum & Labs, Solutions, Syllabus, Live Monitor and Meet BRIX.
- **Principal (6):** Overview, Staff & Classes, Topic Coverage, Lab Reports, Syllabus and Meet BRIX.
- **Super Admin (6):** Dashboard, School settings, Demo data, Backup & restore, Activity testing and Meet BRIX.

## Not included

- The lab activities themselves (only the frame around them).
- The other standalone chapter labs (`Class 6 labs/`, `Class 7 labs/`). They follow the same pattern as the included Class 8 lab.
- The BRIX Study Assistant chat prototype (`Brix/`).
- Any backend, storage or login logic.

## How to ask for feedback (copy and paste)

> I'm sharing the UI/UX design pack of Oathwell Academy, a set of AI labs for Class 6 students (based on
> the CBSE curriculum) with BRIX, a round orb, as the guide. Read DESIGN_GUIDE.md first, especially
> "Fixed rules", then look at the screenshots. Give me:
> 1. The 5 biggest UI/UX problems, each with why it matters and a concrete fix.
> 2. What to add and what to remove on each dashboard (Student, Teacher, Principal, Super Admin).
> 3. Quick wins I can do in under an hour.
> Keep every suggestion inside the fixed rules: modern professional EdTech, no cultural clichés, no
> cartoons, BRIX stays the orb, no voice, no multiple-choice quizzes, 1366×768 to 1920×1080.

## Notes

- Snapshot taken on 2026-12-10 from the live app with fresh data. The student has no stars yet. Teacher
  and principal numbers are sample data (30 sample students + 1 test student).
- This folder is a copy. Changing it doesn't change the real app, and it's kept out of git.
