/** AI Lifecycle Lab, Class 8 AI Chapter 1. BRIX hello (full screen) -> the portal frame with the lab:
 *  BRIX panel on the left, the activity on the right (map, missions, done, Brain Notes). Fills any window size. */
import { useCallback, useEffect, useState } from "react";
import { hideNext, setTerm } from "./core/guide";
import { missionLimit, useMissionLimit } from "./core/gate";
import { missionById } from "./missions";
import { unpick } from "./ui/Drag";
import { Frame } from "./ui/Frame";
import { BrixPanel } from "./ui/Lab";
import { Hello } from "./screens/Hello";
import { MapScreen } from "./screens/MapScreen";
import { Notes } from "./screens/Notes";
import { MissionRunner } from "./screens/MissionRunner";
import { DoneScreen } from "./screens/DoneScreen";
import css from "./app.module.css";

export type Screen =
  | { kind: "hello" }
  | { kind: "map"; open?: string; msg?: string; stamped?: string }
  | { kind: "notes" }
  | { kind: "mission"; id: string; run: number }
  | { kind: "done"; id: string; stars: number; mistakes: number };

export type Go = (s: Screen) => void;

export function App() {
  const [screen, setScreen] = useState<Screen>({ kind: "hello" });

  const limit = useMissionLimit();
  const go = useCallback<Go>((s) => {
    hideNext(); setTerm(null); unpick();
    document.querySelectorAll(".confetti, .drag-ghost").forEach((n) => n.remove());
    if ((s.kind === "mission" || s.kind === "done") && missionById(s.id)!.num > missionLimit()) {
      setScreen({ kind: "map" });
    } else setScreen(s);
  }, []);

  useEffect(() => {
    if ((screen.kind === "mission" || screen.kind === "done") && missionById(screen.id)!.num > limit) go({ kind: "map" });
  }, [screen, limit, go]);

  if (screen.kind === "hello") return <Hello go={go} />;

  const m = screen.kind === "mission" || screen.kind === "done" ? missionById(screen.id) : undefined;
  const title = m ? `AI Chapter 1 · Mission ${m.num}: ${m.title}` : screen.kind === "notes" ? "AI Chapter 1 · Brain Notes" : "AI Chapter 1: AI Project Lifecycle";

  return (
    <Frame title={title}>
      <div className={css.lab}>
        <BrixPanel busy={screen.kind === "mission"} mission={m?.id ?? "m1"} />
        {screen.kind === "map" && <MapScreen go={go} open={screen.open} msg={screen.msg} stamped={screen.stamped} />}
        {screen.kind === "notes" && <Notes go={go} />}
        {screen.kind === "mission" && <MissionRunner key={`${screen.id}-${screen.run}`} id={screen.id} go={go} />}
        {screen.kind === "done" && <DoneScreen id={screen.id} stars={screen.stars} mistakes={screen.mistakes} go={go} />}
      </div>
    </Frame>
  );
}
