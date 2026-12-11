# Oathwell Academy: design guide

This describes the current UI as built in December 2026. It covers what users see, not how the code works.
Screens are in `screens/` (open in a browser) and `screenshots/` (PNG at 1366×768 and 1920×1080).

## 1. The product in one paragraph

Oathwell Academy is a set of hands-on AI labs for Class 6 students in India, based on the CBSE curriculum.
Students build, run and fix things in a lab, and earn up to 3 stars per chapter. **BRIX**, a round talking
orb, is the guide. Teachers see who needs help, and principals see school-wide progress. It's a showcase
project, built to look like a modern, credible EdTech product (think Brilliant.org or a sleek tech lab).

## 2. Users and portals

| Portal | Who | Main job | Menu |
|---|---|---|---|
| Student | Class 6 student (age 11–12) | Play chapter labs, earn stars and medals | Dashboard, Labs & Missions, Syllabus, Achievements, Meet BRIX, Help |
| Teacher | Class teacher (Class 6A) | See who is stuck, open or lock chapters, see exact solutions | Dashboard, My Classes, Curriculum & Labs, Solutions, Syllabus, Live Monitor, Meet BRIX |
| Principal | School head | School overview, topic coverage, printable lab report | Overview, Staff & Classes, Topic Coverage, Lab Reports, Syllabus, Meet BRIX |
| Super Admin | Platform owner | School name, logo and colour, demo data, backup, archived v1 labs | Dashboard, School settings, Demo data, Backup & restore, Activity testing, Meet BRIX |

## 3. User flow

```text
Login (pick role tab: Student / Teacher / Principal / Super Admin, then dev / 1234)
  │  wrong password → red error line, BRIX looks confused
  ▼
Portal dashboard ──menu──► other pages of that portal
  │   └── top bar "Switch portal" tabs jump to any other portal (demo only)
  │
  ├─ Student: Dashboard → "Start chapter" → Lab (full-screen workspace) → "Student Dashboard" button back
  │           "Ask BRIX" / Help → drawer from the right with ready-made questions
  │
  └─ Log out (bottom of the menu) → back to Login. There's no separate logout page.
```

- The login is a demo gate (`dev` / `1234`), not real security. Real logins come later.
- All 14 Class 6 chapters show on the student pages. Chapters that aren't built yet are grey, say
  "Not built yet" and can't be opened. Only AI Chapter 1 (Smart Gallery) is playable in this app.

## 4. Layout

| Part | Size and behaviour |
|---|---|
| Side menu | 248 px open, 76 px "rail" (icons only). Toggle with the panel button or Ctrl + B; the choice is remembered. |
| Menu contents | Logo + school name (2 lines), "X PORTAL" label, nav links, then Help / Log out / profile card at the bottom |
| Active menu item | Brand-50 background, brand-700 text, 4 px brand bar on the left edge |
| Top bar | 64 px high (52 px in a lab). Left: "CLASS 6 · STUDENT" kicker + page title. Right: portal switcher tabs, Sound on/off, a summary chip (stars, or class status) |
| Content | Cards on a light grey-blue page (`--page`). The student dashboard uses a 12-column grid (main card 8 columns, side card 4, above 1180 px). Teacher, principal and admin pages use a wide main column + a narrower side column (BRIX, alerts) |
| Lab screen | The menu becomes a rail. The top bar shows "0 of 3 parts done" + a progress bar + a "Student Dashboard" button. The lab is one full-width card: step bar (Teach → Test → Fix, locked steps show a lock), 3 star pills (Solved, Fixed, Stretched), docked BRIX with "Ask BRIX", a one-line goal, then the activity area. No side panel beside a lab. |
| Drawer | Slides in from the right over a dimmed page (Ask BRIX, Help) |

**Screen sizes:** designed from 1366×768 up to 1920×1080. Breakpoints: 1450 px (star labels hide in
labs), 1180 px (dashboard grid stacks, a top-bar chip hides), 1080 px (two-column cards stack),
900 px (the menu becomes an overlay drawer), 640 px (single column).

## 5. Colour

Brand colour is themeable per school (Super Admin > School settings). **Teal is the default.**

| Token | Teal (default) | Use |
|---|---|---|
| `--brand-50` | `#e9f8f5` | Active menu item, soft buttons, tints |
| `--brand-100` | `#cdeee7` | Input focus ring, hover on soft buttons |
| `--brand-200` | `#9fdccf` | Soft button border |
| `--brand-400` | `#3fbfa6` | Input focus border |
| `--brand-500` | `#1fa98e` | Primary buttons, chips, current step, progress |
| `--brand-600` | `#168a75` | Primary hover, focus outline |
| `--brand-700` | `#146e5f` | Links, active menu text |
| `--brand-deep` | `#0b4a41` | Dark end of the login gradient |

Other school themes: **Blue** (`#2b7dd0`), **Maroon** (`#b03a52`), **Purple** (`#7549c9`), each with the same 7 shades.

| Neutral / status | Value | Use |
|---|---|---|
| `--ink` | `#1e2b3a` | Main text |
| `--soft-ink` | `#3b4a5a` | Secondary text, menu text |
| `--muted` | `#5b6b7c` | Labels, kickers, hints |
| `--line` | `#dbe3ea` | Borders, dividers |
| `--page` | `#eaf0f5` | Page background |
| `--panel` | `#f6f9fb` | Inner panels, tab tracks, inactive pills |
| `--ok` | `#22a06b` | Completed / success |
| `--warn` | `#e8a317` | Working / in progress, "current" chapter |
| `--bad` | `#d64545` | Needs help / errors |
| Not started | slate grey | 4th segment in progress bars |

Status colours always come with a word ("Completed", "Needs help"), never colour alone.

## 6. Type

- **Font:** Nunito Variable (self-hosted), fallback Segoe UI / system-ui. Rounded, friendly, still professional.
- **Body:** 16 px, line height 1.5, weight 400–600.
- **Weights:** headings and buttons are heavy (800–900). That's a core part of the look.
- **Kicker:** 11.5 px, weight 900, uppercase, letter spacing .08–.1em, muted colour (for example "YOUR NEXT CHAPTER", "CLASS 6 · STUDENT").
- **Card titles:** uppercase, weight 900 (for example "MY PROGRESS", "CLASS OVERVIEW").
- **Page title (top bar):** about 20 px, weight 900.

## 7. Components

| Component | Look |
|---|---|
| Card | White, 1 px `--line` border, 16 px radius, soft 2-layer shadow |
| Button | 42 px high (small 36, big 48), 12 px radius, weight 800, white with a line border. **Primary**: brand-500 fill, white text. **Soft / hint**: brand-50 fill, brand-700 text. Pressed = scale .97 |
| Input | 48 px high, 12 px radius, 1.5 px border; focus = brand-400 border + brand-100 ring |
| Segmented tabs | Panel-coloured track with 4 px padding; the selected tab is a white pill (login roles, portal switcher, Part 1 / Part 2) |
| Chip | Pill, brand-500 fill, white text (for example "0 of 3 stars") |
| Status pill | Small rounded pill with a tinted background: Completed (green), Working (amber), Needs help (red, with a warning icon), Not started (grey) |
| Stacked progress bar | One bar split into Completed / Working / Needs help / Not started, with a legend under it |
| Chapter tile | Grid-paper background; card with chapter number, title, big line icon, a "Start" button. Current = amber border and a "CURRENT" tag. Not built = dashed, grey, "NOT BUILT" tag and a "Not built yet" lock button |
| Medal | Round metal badge with a line icon; locked = grey with a small lock; Platinum = one star, Gold = whole chapter |
| Avatar | Initials in a coloured circle (for example "TS" for Test student) |
| Table | Light header row, avatar + name, status pill, action button on the right (Assist / View) |
| Icons | Lucide line icons, 15–22 px |
| Login | Split screen: left = teal gradient with faint rounded squares, the promise line, a big BRIX orb; right = the form on the page grey |

## 8. BRIX (the orb)

- A round, glossy, near-black orb with a coloured glowing rim and simple glowing eyes and mouth. It floats
  above a soft halo "platform". **No other robot or character ever replaces BRIX.**
- **29 expressions:** idle, curious, listening, thinking, speaking, pointing, oops, encouraging, excited,
  happy, proud, celebrating, sleepy, alert, idea, laugh, wink, surprised, confused, dizzy, focused, shy,
  working, tick, yawn, hello, comfort, dance, medal. The rim colour changes with the mood (for example
  orange = alert, purple = thinking).
- **9 costumes:** detective, hardhat, grad, beret, cap, headband, goggles, glasses, magnifier.
- **Alive:** BRIX blinks, looks toward the pointer, and reacts (curious while you type a password,
  confused on a wrong one).
- **Speech:** a round speech bubble with a tail and a talking mouth. No white box behind BRIX. Sad faces
  never talk. BRIX's words are always text (no voice anywhere).
- **Where it appears:**
  - Login: a big orb.
  - Dashboards: a card with the orb and a one-line status (teacher: "Aisha is stuck on Test", admin: hardhat).
  - Labs: docked, small, with "Ask BRIX". Its bubble opens only when asked, or when a step is done or missed.
  - Meet BRIX: the full showcase.
- **Personality:** helpful, never gives the full answer, never laughs at a mistake.
- **AI wording:** something is called "AI" only when a real model produces it. The Ask BRIX answers are written by the team.

## 9. Motion and sound

- Clean UI motion only: cards landing, bars filling, stars popping, the menu sliding (about .25 s, ease-out).
  No cartoon scenes. Everything respects `prefers-reduced-motion`.
- Sound: 3 subtle Web Audio sounds: `snap` (a card is set), `chime` (success), `thud` (gentle miss).
  "Sound on / off" is always in the top bar and is remembered. No audio files, no voice, no microphone.

## 10. Accessibility

- Full keyboard use: visible 3 px focus ring, Esc closes drawers, Ctrl + B toggles the menu.
- ARIA labels on menus, tabs, steps and stars; status is never shown by colour alone.
- Buttons are at least 36 px high (most are 42–48 px).

## 11. Fixed rules (please keep these in any suggestion)

1. **Modern, clean, professional EdTech.** Sharp and credible for a Class 6 student.
2. **Zero cultural clichés:** no rangoli, no folksy or traditional Indian themes, no cartoon characters
   or scenes. Indian names and everyday Indian examples are fine.
3. **No cartoon drawings made in code.** Code draws UI only (cards, diagrams, bars). Real photos are used where a lab needs a picture.
4. **BRIX is always the orb** (29 expressions, 9 costumes).
5. **No voice:** no text-to-speech, no microphone, no video.
6. **No "Coming Soon" menu items.** Only pages that work are shown. One exception: the student chapter
   list shows all 14 chapters, with unbuilt ones grey.
7. **Labs:** no multiple-choice quizzes (or disguised ones). 3 steps on one screen (Teach → Test → Fix),
   3 stars (Solved, Fixed, Stretched), no timer, no speed points, no student ranking.
8. **Say "based on the CBSE curriculum"**, never "CBSE approved" or "CBSE certified".
9. Must look right from 1366×768 up to 1920×1080, with mouse and keyboard.

## 12. Known gaps (from the owner's notes)

- The student pages show only 1 playable chapter; the other 13 are "Not built yet".
- Not checked: phones, touch screens, screen readers, keyboard-only use of the dashboards.
- Teacher and principal numbers are sample data (30 sample students + 1 real test student).
