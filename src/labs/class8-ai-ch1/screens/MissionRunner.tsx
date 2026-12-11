/** Plays one mission inside the activity panel: header (back, step title, task, step pills) and the step's activity.
 *  Mistakes are counted for the whole mission and turned into stars at the end (sample rules). */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { report } from "../../../labBridge";
import type { Go } from "../App";
import { hideNext, say, setHint, setTerm, showNext } from "../core/guide";
import { classroomMode } from "../core/gate";
import { completeMission, getProgress, saveCheckpoint } from "../core/store";
import { missionById } from "../missions";
import type { StepCtx } from "../missions/types";
import { unpick } from "../ui/Drag";
import { Back, Pills, Title } from "../ui/Head";
import { Work } from "../ui/Lab";

export function MissionRunner({ id, go }: { id: string; go: Go }) {
  const m = missionById(id)!;
  const [checkpoint] = useState(() => classroomMode ? getProgress().checkpoints?.[id] : undefined);
  const [at, setAt] = useState({ step: checkpoint && m.steps[checkpoint.step] ? checkpoint.step : 0, run: 0 });
  const [task, setTask] = useState<string | null>(null);
  const mistakes = useRef(checkpoint?.mistakes ?? 0);
  const shared = useRef<Record<string, unknown>>({});
  const step = m.steps[at.step]!;
  const last = at.step === m.steps.length - 1;

  useEffect(() => { setTerm(step.term ?? null); setHint(step.hint ?? step.task); }, [step]);

  useEffect(() => {
    saveCheckpoint(id, at.step, mistakes.current);
    report({ type: "OATHWELL_PROGRESS", missionId: id, ...(classroomMode ? { attemptMistakes: mistakes.current } : {}), step: at.step + 1, pct: Math.round(100 * at.step / m.steps.length) });
  }, [at.step, id, m.steps.length]);

  const goStep = useCallback((i: number) => { hideNext(); unpick(); setTask(null); setAt((a) => ({ step: i, run: a.run + 1 })); }, []);
  const finish = useCallback(() => {
    report({ type: "OATHWELL_PROGRESS", missionId: m.id, step: m.steps.length, pct: 100 });
    const n = completeMission(m.id, mistakes.current);
    go({ kind: "done", id: m.id, stars: n, mistakes: mistakes.current });
  }, [go, m]);

  const ctx = useMemo<StepCtx>(() => ({
    say,
    mistake: () => {
      mistakes.current += 1;
      saveCheckpoint(id, at.step, mistakes.current);
      report({ type: "OATHWELL_MISTAKE", missionId: id, step: at.step + 1, mistakes: mistakes.current });
    },
    done: (html) => {
      if (html) say(html, "wow");
      showNext(last
        ? { title: m.steps.length > 1 ? `All ${m.steps.length} steps done!` : "Mission goal reached!", text: "Finish the mission to see your stars.", label: "Finish mission", fn: finish }
        : { title: `Step ${at.step + 1} done!`, text: `Next: <b>${m.steps[at.step + 1]!.title}</b>`, label: "Next step", fn: () => goStep(at.step + 1) });
    },
    goto: goStep,
    setTask,
    setHint,
    state: shared.current,
  }), [at.step, id, last, finish, goStep, m.steps]);

  const View = step.View!;
  const head = (
    <>
      <Back onClick={() => go({ kind: "map" })} />
      <Title h={step.title} task={task ?? step.task} />
      {m.steps.length > 1 && <Pills steps={m.steps.map((s) => s.title)} at={at.step} />}
    </>
  );
  return (
    <Work head={head}>
      <View key={at.run} ctx={ctx} />
    </Work>
  );
}
