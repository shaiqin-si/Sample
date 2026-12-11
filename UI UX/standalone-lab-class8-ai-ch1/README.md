# Reference lab: Class 8, AI Chapter 1 (AI Lifecycle Lab)

This is the **current, finished lab** of Oathwell Academy. Use it as the activity in the product: whenever a
student opens a chapter lab, this is what opens. It is the true lab look. The `student-lab-frame` screen in
this design pack is older (Class 6 days) and is replaced by this.

## What it is
- A standalone React 19 + Vite 6 + TypeScript + CSS Modules app. No backend.
- 11 missions, 3 stars each (33 in total), on a mission map (the "Lifecycle Ring"), plus Brain Notes.
- BRIX, the round orb, guides from the left panel. Click sounds only, no voice.
- Desktop only, 1366×768 to 1920×1080.

## Run it
```
npm install
npm run dev
```
Then open the address Vite prints. Keep Vite at version 6 (this laptop blocks Vite 8).

## Rules for using it in the portal
- **Do not rebuild or change the activities** (`src/missions/`, `src/learn/`). They are tested; only wrap them.
- The lab has its own small frame (side icons, top bar, star count). In the product, the portal's frame
  takes that job: keep the lab's map, missions and BRIX panel, and drop any part the portal already shows.
- Other chapters follow the same pattern but have their own number of missions (usually 10 or 11).
- Progress today is saved in the browser under this lab's own key (`src/storage/`). The portal needs one
  shared progress rule: each lab reports mission id, stars, mistakes and done, so Teacher and Principal pages
  can read it.
- `BUILD_LOG.md` lists every design choice made while building this lab ("My choices").

Not included: `node_modules`, the build output and the raw source pictures (the finished pictures are in
`public/images/`).
