# Activity integration guide

The working reference activity is Class 8 AI Chapter 1. An activity is a same-origin Vite HTML entry rendered by a portal iframe. Its job is to render gameplay, persist its own classroom checkpoints and send small learning events to its host.

## Connect an activity

1. Place activity code under `src/labs/` and register its HTML entry in Vite's Rollup inputs. Keep activity styles inside that entry. Resolve local assets from the built application's public paths.
2. Render it through the host pattern in `src/portal/ActivityFrame.tsx`. The current catalogue maps all unlocked chapters to `/lab.html`. Pass a distinct workspace for the period, desk and chapter. Use the existing shared BRIX component for expressions and costumes.
3. For `mode=classroom`, accept the host's mission gate, use scoped checkpoints, and keep teacher-only mission controls hidden. For `mode=preview`, keep activity state in memory. The testing host can display events without writing to school collections.
4. Use `src/labBridge.ts` for event types, validation and reporting. On the host, accept messages only when both `event.origin === location.origin` and `event.source === iframe.contentWindow`. Inside the activity, apply gate commands only from the same-origin parent. Send to the exact origin.

## Bridge contract

| Direction | Type | Fields and meaning |
| --- | --- | --- |
| Activity → host | `OATHWELL_PROGRESS` | `missionId` is m1–m11. `step` starts at 1. Integer `pct` is 0–100 within the mission. Optional `attemptMistakes` restores the attempt baseline on resume. |
| Activity → host | `OATHWELL_MISTAKE` | `missionId`, `step`, and positive integer `mistakes`. Send the running attempt count so a repeated notification can be deduplicated. |
| Activity → host | `OATHWELL_COMPLETE` | `missionId` and `stars` of 1, 2 or 3. Send on mission completion. |
| Host → activity | `OATHWELL_GATE` | Integer `maxAllowedMission` between 1 and 11. The teacher controls use 3, 6 or 11. |

```ts
import { report } from '../../labBridge'

report({ type: 'OATHWELL_PROGRESS', missionId: 'm2', step: 1, pct: 0 })
report({ type: 'OATHWELL_MISTAKE', missionId: 'm2', step: 1, mistakes: 1 })
report({ type: 'OATHWELL_COMPLETE', missionId: 'm2', stars: 3 })
```

The host sends the gate on iframe load and after each limit change. Enforce it when selecting a mission and while a mission is already open. A newly restricted mission returns to the map. A standalone run can play directly at `/lab.html`.

## Verify the integration

Run the root type check and production build. Launch the activity from a paired desk, advance a step, make a mistake and finish a mission. Inspect the desk from the teacher portal. Test lowering the gate while a later mission is running and resuming a saved step after reload. Repeat from the admin sandbox and confirm that school periods, desk records and classroom checkpoints remain unchanged. New mission counts or event formats require corresponding changes to the shared bridge validators and host completion logic.
