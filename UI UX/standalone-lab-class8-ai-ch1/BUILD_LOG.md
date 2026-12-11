# AI Lifecycle Lab: Class 8 AI Chapter 1, AI Project Lifecycle

A standalone lab, built from the owner's `Class 8 labs/AI CH-1/Sample AI CH-1.html` ("AI Lifecycle Lab"). It has the same 11 missions,
steps and activities as that sample, on the Class 7 base (copied from Class 7 Chapter 4, without its missions, map or pictures):
- the portal frame and the BRIX panel (BRIX replaces the sample's Bit)
- the green Next bar and a "how to play" line on every step
- mistake-based stars, Brain Notes, the click sound only

New for this chapter:
- a new map: the **Lifecycle Ring**
- its own Codex pictures
- real tiny learners for Nani's tiffin guess (M1) and the exam Score Predictor (M5 to M10)

## RESUME HERE (update after every step)
- **Last thing that works:** the shell (hello page, Lifecycle Ring map, Brain Notes) and Missions 1 to 11 (each tested at 3 sizes, committed).
- **Pictures:** all 89 made (88 by Codex; `prop-lightsensor` made by the owner in ChatGPT on 2026-12-11 after Codex skipped it, checked: see-through, square, no text).
- **Exact next action:** none. All built and checked. Waiting for the owner to play it on http://localhost:5188.
- **If the work stopped:** run `git log --oneline -- .` to see the last saved step, then read the plan table below.
  If pictures are missing, run `bash scripts/gen-ordered.sh` (it skips finished ones), then `npm run images`.
  Owner's rule: if Codex fails to make pictures or hits its limit, stop the build and tell the owner "Your image limit has been hit".

## How to run
- `npm run dev` in this folder opens http://localhost:5188. (Class 7 labs use 5184 to 5187.)
- `npm run images` turns the raw Codex PNGs into WebP files in `public/images/`.
- `npm run build` checks the types and builds the lab.
- Storage key: `oathwell.c8-ai-ch1-lifecycle.v1`.

## The map: the Lifecycle Ring
- The chapter is about a lifecycle that goes round, so the map is a ring of 11 mission nodes (round cover photos) on an oval track.
- The ring is split into the chapter's stages, each with a colour and a pill: AI basics (M1, M2), Define (M3), Data (M4, M5), Train (M6),
  Test and refine (M7, M8), Deploy (M9), Monitor (M10) and the Exam (M11). Until Mission 2 is done the pills say only "Stage n"
  (Mission 2 is where the student builds the lifecycle); after that they show the stage names.
- Finished missions light their part of the track and show their stars on a badge; the next mission says NEXT; locked ones show a lock.
- The hub in the middle shows the AI Club's project (the Score Predictor), the stars out of 33 and "n of 11 missions done".
- The chosen mission's card (cover photo, stage, steps, best stars, Start) sits on the right.

## Build plan (one commit per mission)
| # | Mission | Steps | Status |
|---|---|---|---|
| 0 | Shell: hello page, Lifecycle Ring, frame titles, Brain Notes for 11 | - | done |
| 1 | What AI Does | Nani's Tiffin AI, AI All Around, What Makes It Smart | done |
| 2 | The AI Project | Science Fair vs AI, Build the Lifecycle | done |
| 3 | AI or Automation | Fixed-Rule Wash, AI Car Wash, Do We Need AI? | done |
| 4 | Collect Data | Sensor Lab, Find the Source, Build the Dataset | done |
| 5 | Clean the Data | Spot the Mess, Cleaning Bench, Label It | done |
| 6 | Train the Model | Who Is Who, Connect the Dots | done |
| 7 | Test the Model | A Fair Test, Run the Test, Accuracy Meter | done |
| 8 | Refine the Model | What Went Wrong, Refine and Retrain | done |
| 9 | Deploy the Model | Graduation Day, AI at Work Today | done |
| 10 | Watch and Update | Monitor It, Why the Drop?, Update Bench | done |
| 11 | Exam Challenge | Fill the Notes, Build the Answers, Think and Apply | done |

## Owner's rules for this lab
- Follow the sample's missions, steps and activities. Nothing added, removed or renamed (except Bit → BRIX).
- No name screen, no certificate, no voice and no read-aloud. The only sound is the click.
- Stars come from mistakes: 0–1 mistakes = 3 stars, 2–4 = 2 stars, 5 or more = 1 star.
- Real Codex pictures where a picture helps (no cartoons, no robots; only BRIX is a robot). Plain icons only for small UI marks.
- Something is called AI only when a real model or real learner produces it. Fixed scripts are never called AI.
- Every step has a clear "how to play" line. Brain Notes never scroll.
- Test every mission, the map and Brain Notes at 1358x648, 1366x685 and 1920x1080: no panel scrolls, no console errors.
- One local commit per mission. Never push. Desktop only.

## Images
- Job files: `image-jobs/*.txt` (89). Progress: `raw-images/_status.log`. Raw PNGs in `raw-images/` (not committed), WebP in `public/images/`.
- Missing pictures show a striped placeholder, so every mission works without them.
- Reused from the Class 7 base: the logo, Anjali Ma'am (`p-anjali`, `prop-anjali`), Raju Uncle (`p-raju`), Dr. Sana (`p-sana`).
- 2026-12-11: `a-rec` came out as a copy of `a-trans`. Cause: 4 jobs run at once and Codex copied "the newest file" in its shared picture folder.
  Fixed in `image-jobs/_head.md` (copy only the file your own image call returned) and `a-rec` was made again. No other duplicates found (checked by file hash).

## Real learners
- **Nani's tiffin guesser (M1)**, `src/learn/average.ts`: for each day it predicts the average of the last 2 weeks of orders.
  Weeks 1 to 3 are the sample's. Its Thursday guess is really 22 (weeks 2-3), then 25 after Week 4 is fed, then 28 after Week 5,
  exactly the sample's numbers. Station 4's chart is its own prediction from all 5 weeks: 30, 22, 22, 28, 22, 12 (the sample's numbers).
- **Score Predictor (M5 to M10)**, `src/learn/rules.ts`: a rule learner. It tries every "clue at least this much" rule (AND of thresholds)
  and keeps the one that gets the most training rows right; on a tie it keeps the simpler rule, then the higher thresholds.
  A value it cannot read (blank or words) counts as 0, as a careless program would. Checked in Node with the sample's data:
  - v1 (10 past students, attendance and study): "attendance 80% or more AND study 2 hours or more", 10/10 on training, 7/10 on the test.
  - v1.5 (18 clean rows, same 2 clues): "attendance 90% or more", 7/10 on the test (70%).
  - v2 (18 clean rows, 4 clues): "attendance 80%+ AND study 2h+ AND test marks 70+ AND takes part", 9/10 on the test (student G wrong).
  - Garbage in (M5): trained on the raw sheet it learns "shoe size 8 or more" and gets 1 of 4 right (only C); the clean data gets 4 of 4.

## My choices (owner can change)
- Base: copied from the Class 7 Chapter 4 lab's shell, without its missions, pictures or map.
- Map: the Lifecycle Ring (owner's choice A, 2026-12-11).
- Fake AIs in the sample (Nani's tiffin AI, the Score Predictor) become real tiny learners (owner's choice, 2026-12-11). The AI car wash and the
  4-term marks drop (M10) stay story examples and are never called "made by this lab".
- Score Predictor tie-break: when two rules get the same number right, the learner keeps the simpler one. With this, v1.5 learns
  "attendance 90% or more" (the sample's text may also mention study hours; the BRIX line will follow the real rule).
- M5 raw sheet: the sample's shoe sizes are replaced by this lab's own (8, 9, 8, 6, 9, 8, 7, 6, 10, 5, 7) so that the raw data really fools the
  learner ("shoe size 8 or more", 1 of 4 right, as in the sample). The new students' shoe sizes for that test: A 6, B 9, C 8, F 7.
  Everything else in the raw sheet (words for numbers, 195% attendance, 810 marks, the duplicate row, blanks) is the sample's.
- M1 Nani's Tiffin AI: the AI brain is labelled "Tiffin AI, a real tiny learning program", and station 3 shows how it guesses
  ("the average of the last 2 Thursdays: 21 and 28"). Week 4 and Week 5 orders are this lab's (the sample gives only the Thursday jump to 28).
  A small "AI way" box under Nani says what the AI does at each station (the sample shows this only in the AI panel).
- M1 AI All Around: the sample's drawn town is 13 real photos in 5 places (Dr. Sana's clinic, Nani's home, Gangapur Road, Kunal's phone,
  Zoya's laptop), each with a short name label, as the sample labelled some of its drawings.
- M1 What Makes It Smart: the 3 apps are real photos; the 6 data packs keep small UI icons.
- M2 Science Fair vs AI: each table column has a small real photo in its header. Build the Lifecycle: the ring and slots are UI; the diary cards
  have real photos; "Run the cycle" lights each stage with the click sound only (the sample plays tones), and a LOOP pill lights after stage 6.
- M3 Fixed-Rule Wash: the sample's drawn vehicles are real photos (dirty, after the fixed wash). The 4 problems are click areas on the photos
  (van wheels, bus roof, back of the bus) plus a "Used: 120 L water + full soap" pill under the car, since water cannot be seen on a photo.
- M3 AI Car Wash: the decisions table is titled "What an AI car wash decides (the chapter's example)". It is the chapter's story example,
  not an AI made by this lab (owner's choice). The rows show each vehicle's photo turning clean.
- M3 Do We Need AI?: the 9 system cards have real photos; the stamps are UI.
- M4 Sensor Lab: the 5 places are real photos (ice water, tap water, hot chai, window sill, cupboard) and the 2 sensors are real prop photos.
  The sensor screen, signal bar, number pad and data log are UI. The readings are the sample's fixed values (no real sensor is read).
- M4 Find the Source: the 4 source boxes and 8 data cards have real photos (the sample has icons). Build the Dataset: Anjali Ma'am's portrait
  heads the notes; the notes and table are UI.
- M5 Label It, Garbage In, Garbage Out: both models are the real Score Predictor, trained in the browser on the raw sheet (every column,
  blanks and words read as 0) and on the clean rows, then tested on new students A, B, C, F. Each result card shows the rule it learned
  and a real photo (burnt cake, good cake). BRIX says the raw model learned a fake rule (shoe size 8 or more), in place of the sample's
  "it learned from impossible values like 195%", because that is what the real learner does.
- M5 Cleaning Bench: the cleaning log lines are shorter than the sample's so all 8 fit without scrolling at 1358x648.
- M6 Who Is Who: the sample's drawn classroom is a real photo (teacher at the board, open textbook, student at a desk). The student in the photo
  stands for the AI model (the sample drew a model icon on the desk). The question on the board and the "Above 75%!" bubble are UI text.
- M6 Connect the Dots: when the student's lines explain 10 of 10, they snap to the rule the real Score Predictor learns from the same
  10 students (attendance 80% or more AND study 2 hours or more), and the rule card shows that rule and its score. The chart can also be
  used by keyboard (arrows move a pointer, Enter places the dot).
- M7 Run the Test: model v1 is the real Score Predictor trained on the 10 past students with 2 clues. Its rule, its 10 predictions and
  "7 of 10 correct" come from that code; the 3 wrong rows (D, E, G) are the ones it really gets wrong. The "our model v1" bar in
  Accuracy Meter also uses that real score. A Fair Test: Aarav's portrait sits under the training table with his 100% note; the test
  tray lists the students placed (Student A, B...) because the full data line does not fit at 1358x648.
- M7 Accuracy Meter: the bars are the shared DragBar (mouse, touch, arrow keys), 10% per line; icons in place of the sample's drawings.
- M8 Refine and Retrain: each Train again really trains the Score Predictor (18 clean students; 2 clues, then 4) and tests it on the
  10 new students. v1.5's rule (attendance 90% or more), 70%, v2's 4-clue rule, 90% and "Student G is still a surprise" all come from
  that code. The model card also shows the current rule. BRIX's v1.5 line names the real rule and is shorter than the sample's.
- M8 What Went Wrong: Kunal Bhaiya's portrait sits on the report (the sample names him in a subtitle). The 70% comes from the real model v1.
- Mission 9: the "Tested" proof card shows model v2's real score on the 10 new students, and both app predictions (K above 75%, L below)
  come from the real v2. Student K and L are real photo portraits; the 4 app rows (spam, shopping, voice, face unlock) use photos too.
- Mission 9: the 18 clean students (CLEAN18) now live in `src/learn/data.ts`, shared by Missions 8 and 9.
- Mission 10: the 4-term monitoring log (90, 90, 70, 55%) and the jump back to 90% after retraining are a story log, as in the sample.
  The lab never says a model made them. The term names under the bars are buttons, so "click the term where it first fell" works by keyboard too.
- Mission 10: all 6 update tools show the same wrench icon (the sample gave the 2 trick tools a different icon, which gave the answer away).
- Mission 11: the D2 card says "Pattern in the past orders" (the sample said "Learned pattern"): the student reads it from 4 orders, no model learns it.
  D1 and D2 use real photos (a news feed on a phone, a delivery rider).
- Mission 11: the stamps in D2 stay in the hand until another is picked, so a student can stamp all 4 checks of one order in a row.

## Log
- 2026-12-11: base copied (logo and 4 portraits only), port 5188, own storage key. 89 picture jobs written, test picture `cover-m1` made first (good),
  then the batch. Shell built: hello page, Lifecycle Ring map, Brain Notes for 11 missions (2 columns for long notes).
  Map (fresh, half, all done) and Brain Notes tested at 1358x648, 1366x685, 1920x1080: no scroll, no errors.
- 2026-12-11: real learners added and checked in Node against the sample's numbers (see Real learners).
- 2026-12-11: Mission 1, What AI Does: Nani's Tiffin AI (4 stations with the real guesser), AI All Around (9 clues, 13 town photos, 4 not-AI decoys),
  What Makes It Smart (3 app photos, 6 data packs, 3 bad). Tested at 1358x648, 1366x685, 1920x1080: no panel scroll, no console errors,
  1 planned mistake = 3 stars. Screenshots checked.
- 2026-12-11 17:10: picture `prop-lightsensor` FAILED (Codex skipped its image call). Build stopped by the owner's rule.
- 2026-12-11: the owner made `prop-lightsensor` in ChatGPT; checked and added. All 89 pictures converted. Build continued.
- 2026-12-11: Mission 2, The AI Project: Science Fair vs AI (3 x 3 table, 12 chips, 3 tricks) and Build the Lifecycle (6 stage cards into the ring,
  Run the cycle, then 6 diary photos onto the stages). Tested at 1358x648, 1366x685, 1920x1080: no panel scroll, no console errors, 1 mistake = 3 stars.
- 2026-12-11: Mission 3, AI or Automation: Fixed-Rule Wash (9-step program, 3 vehicle photos, 4 problems), AI Car Wash (3 of 7 checks into the camera,
  then the example decisions table), Do We Need AI? (2 stamps, 9 photo cards). Tested at 3 sizes: no panel scroll, no console errors, 1 mistake = 3 stars.
- 2026-12-11: Mission 4, Collect Data: Sensor Lab (5 places, 2 sensors, number pad and keyboard), Find the Source (8 photo cards, 4 sources),
  Build the Dataset (18 notes, 3 useless, PROCESS marks clues and label). Tested at 3 sizes: no panel scroll, no console errors, 1 mistake = 3 stars.
- 2026-12-11: Mission 5, Clean the Data: Spot the Mess (4 brushes, 6 problems), Cleaning Bench (6 tools, cleaning log), Label It
  (10 stamps, then raw vs clean with the real learner: 1 of 4 vs 4 of 4). Tested at 3 sizes: no panel scroll, no console errors, 1 mistake = 3 stars.
- 2026-12-11: the test's overlap check now also catches anything hidden under the green done bar. Missions 1 to 5 re-run with it: all pass.
- 2026-12-11: Mission 6, Train the Model: Who Is Who (classroom photo, 4 slots, 2 trick labels) and Connect the Dots (10 dots, 2 lines,
  real learner's rule). Tested at 3 sizes (mouse drag of a line too), plus keyboard plotting: no panel scroll, no console errors, 1 mistake = 3 stars.
- 2026-12-11: Mission 7, Test the Model: A Fair Test (14 cards, 4 training copies), Run the Test (cover, real model v1, 3 wrong rows),
  Accuracy Meter (5 bars, Check). DragBar got an optional label format. Tested at 3 sizes: no panel scroll, no console errors, 1 mistake = 3 stars.
- 2026-12-11: Mission 8, Refine the Model: What Went Wrong (7 phrases, 4 right, deploy or refine) and Refine and Retrain (9 fix cards,
  2 impossible rows, settings switches, real v1.5 and v2). Tested at 3 sizes: no panel scroll, no console errors, 1 mistake = 3 stars.
- 2026-12-11: Mission 9, Deploy the Model: Graduation Day (5 proof cards, 2 tricks, Deploy, school app with real v2 for students K and L)
  and AI at Work Today (4 x 3 table, 15 chips, 3 tricks). Tested at 3 sizes: no panel scroll, no console errors, 1 mistake = 3 stars.
- 2026-12-11: Mission 10, Watch and Update: Monitor It (4 bars in 5% steps, Check, pick the first drop), Why the Drop? (6 phrases, 3 right)
  and Update Bench (6 tools, 2 tricks, retrain needs new data first, live accuracy line). Fixed a rounding bug (22/40 x 100).
  Tested at 3 sizes: no panel scroll, no console errors, 1 mistake = 3 stars.
- 2026-12-11: Mission 11, Exam Challenge: Fill the Notes (Exercises A and B), Build the Answers (C1 to C5) and Think and Apply
  (D1 fake news table, D2 delivery stamps). Tested at 3 sizes: no panel scroll, no console errors, 1 mistake = 3 stars.
- 2026-12-11: final checks: map, Brain Notes and all 11 missions re-tested at 3 sizes (all pass), `tsc` and `npm run build` pass,
  one Codex review (approved, no findings).
