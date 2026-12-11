# Architecture

## Entry points and roles

Vite 6.4.5 builds two HTML entries. The React 19 portal starts in `src/main.tsx` and mounts the workspace for the tab's role. The separate lab entry mounts `src/labs/class8-ai-ch1/main.tsx` in a same-origin iframe. Portal Tailwind styles and the lab's global styles load in separate documents. Both entries use the shared BRIX component and local fonts. Reference material lives in `UI UX/` and the app serves its copied assets from `public/`.

The root page offers credential and demo entry. A tab stores its staff or student identity and school in session storage. The browser also remembers the most recently paired desk and school for fresh student tabs. A school's staff domain identifies its roster during sign-in. The workspace observes its school document so pause, deletion and grade changes affect open tabs.

## Documents and synchronization

`src/state/labStore.ts` reads and writes versioned JSON documents in local storage. The school directory is shared. Greenwood retains the original collection paths. Other schools use a school ID in the storage prefix. React subscribes through `useSyncExternalStore`. A write notifies the current tab, broadcasts on `oathwell-live-v1` and triggers a storage event in other windows.

| Collection | Contents |
| --- | --- |
| schools | Name, staff domain, board, enabled grades and tracks, lifecycle status |
| labs / teachers / desks | Pairing code, grade assignments, PC identifiers and latest desk signal |
| rooms | The active Lab-1 period, its teacher, section, controls, poll and 25 seat records |
| periods | Archived period snapshots, duration, covering teacher and handover flag. Seed records carry explicit sample evidence. |
| telemetry | Standalone staff lab events. The principal report reads saved periods. |

Period operations use one cross-tab Web Lock. An IndexedDB read/write transaction serializes operations when Web Locks are unavailable. A mutation rereads the active period under that lock and verifies its ID. End and handover write the archive under the period ID before clearing or replacing the active room. School configuration changes use the same lock. Pausing a school or disabling its active grade or final available track archives the period. Removing a school clears its classroom records and leaves a deletion marker to prevent demo reseeding.

A student desk sends a heartbeat on entry, on reconnection and every 20 seconds while its portal is open and online. The health monitor shows **Online** for a signal up to 60 seconds old, **Offline** for an older signal, and **No signal** before the first heartbeat. These are portal signals, independent of mission performance.

## Activity and print isolation

Classroom activity saves are scoped by period, desk and chapter. Lab checkpoints preserve the current mission step and mistake count. The portal accepts events from its own iframe and checks the payload and origin. Timed polls record an absolute deadline and one vote per desk. The PTM kiosk and testing sandbox run the lab in preview mode with in-memory progress. Restarting or leaving the preview discards its lab state.

The monthly report and onboarding kit render dedicated print trees under the document body. Screen controls disappear during printing. The shared print stylesheet sets A4 portrait with 14 mm margins and inserts a page break before the 25 desk stickers.

## Reporting definitions

- **Reporting month** uses the date recorded on the saved period. Period dates use UTC. Lab hours sum recorded minutes and display one decimal place. Active grades count distinct grades with a saved period.
- **Syllabus pace** counts distinct practised chapter IDs within a grade and reporting month, divided by that grade's demo catalogue size. Section comparison applies the same calculation to each section. Opening access alone does not establish scored mastery.
- **Average mastery** divides earned stars by three times the number of scored mission results across saved desk snapshots. Replays within a desk's period use its recorded best score. A dash means there are no scored missions.
- **Weekly utilization** sums saved minutes by grade and date for the selected Monday–Saturday week. The week selector operates independently of the reporting month.
- **Coverage history** includes substitute names and periods archived during a handover. The ROI report summarizes those records and indicates when a month includes seeded demo data.

The browser store is suitable for a local demonstration. Clearing site data resets it. The next launch provisions the initial Greenwood demo again.
