# Oathwell Academy

Oathwell Academy runs shared-computer AI and computational thinking lessons for Classes 3–8. The Greenwood Public School demo starts with one CBSE lab, 25 desks, six grade teachers and saved periods. Each student desk supports a group of two or three learners. Every enabled chapter launches the Class 8 AI Project Lifecycle lab with BRIX, 11 missions and 33 possible stars.

| Workspace | What to try |
| --- | --- |
| Student PC · `/student` | Pair a desk, follow the active class, open a chapter, ask BRIX for a hint and raise a hand. |
| Teacher · `/teacher` | Start a period, inspect all 25 desks, gate missions, run a pulse check and save the class record. |
| Principal · `/principal` | Compare section coverage, review weekly lab minutes and substitute periods, print the monthly ROI report or open the PTM kiosk. |
| Super Admin · `/admin` | Provision schools, manage curriculum access, rotate pairing codes, check desk signals, print onboarding kits and test the lab in isolation. |

## Demo access

Open the root page and select **Demo access** for one-click entry, or select a role and enter its credentials. New schools receive their own staff login domain, pairing code and lab records. The super admin can print each school's current credentials.

| Role | Login or pairing code | Password or desk |
| --- | --- | --- |
| Super Admin | `admin@oathwell.edu` | `Admin@123` |
| Principal | `principal@greenwood.edu` | `Principal@123` |
| Class 3 teacher | `class3.lab@greenwood.edu` | `Lab@123` |
| Class 4 teacher | `class4.lab@greenwood.edu` | `Lab@123` |
| Class 5 teacher | `class5.lab@greenwood.edu` | `Lab@123` |
| Class 6 teacher | `class6.lab@greenwood.edu` | `Lab@123` |
| Class 7 teacher | `class7.lab@greenwood.edu` | `Lab@123` |
| Class 8 teacher | `class8.lab@greenwood.edu` | `Lab@123` |
| Shared student PC | `SCH-402` initially | `PC-01` through `PC-25` |

## Run locally

Use Node.js 22 or 24 and npm at the repository root.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. To verify and serve the production build, run the following commands.

```sh
npx tsc --noEmit && npm run build
npm run preview
```

## Two-window live demo

1. Open two windows on the same URL in the same browser profile. In the first window use Demo access to enter as the Class 8 teacher.
2. In the second window open `/student`, enter the current pairing code and select `PC-01`. The paired desk waits for a period.
3. In the teacher window select section A and **Start period**. The student window opens the Class 8A classroom. Open AI Chapter 1 and start a mission.
4. Raise a hand at the student desk. Inspect the red PC-01 tile in the teacher window, clear the alert, then freeze and resume the class. Send a quick hint or a 15-second poll.
5. Choose **End period → End & save period**. The desk returns to waiting. Open the principal workspace to review the saved minutes and chapter evidence. The monthly report and the admin onboarding kit use the browser's **Save as PDF** print destination.

## Vercel deployment

Import this repository into Vercel, set the root directory to the repository root and choose **Vite**. The build command is `npm run build` and the output directory is `dist`. Use the committed npm lockfile. The app requires no environment variables or database keys. The Vercel configuration routes the four role paths to the gateway and serves `lab.html`, fonts, scripts and images as static assets. After deployment, check a direct role URL, reload it, then launch an activity.

The demo uses browser-local accounts and storage. Cross-window updates require the same origin and browser profile. Separate devices and separate deployments have independent data. Production identity verification and cross-device delivery would require a shared backend.

## Workflow guides

- [Architecture and reporting definitions](docs/workflow/ARCHITECTURE.md)
- [Classroom, leadership and school administration workflows](docs/workflow/CLASSROOM_WORKFLOW.md)
- [Activity integration and bridge contract](docs/workflow/ACTIVITY_PLUGIN_SDK.md)
