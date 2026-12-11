/** Mission 10: Watch and Update. Same three steps as the sample:
 *  1. Monitor It: work out each term's accuracy from the monitoring log (drag 4 bars, Check), then click the term where it first fell.
 *  2. Why the Drop?: click the 3 phrases in Anjali Ma'am's notes that explain the fall (3 phrases are distractors).
 *  3. Update Bench: drag the 4 right maintenance tools onto the model (2 are tricks; retraining needs new data first) and watch the line.
 *  The term-by-term numbers are a story log (as in the sample): the lab does not claim a model produced them. */
import { BrainCircuit, Bug, Check, Clock, Database, Gauge, MonitorCheck, RefreshCcw, TriangleAlert, Wrench } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { flash, shake, shuffle } from "../../core/fx";
import { SFX } from "../../core/sound";
import { DragBar } from "../../ui/DragBar";
import { Drag } from "../../ui/Drag";
import { How, Img, Rich } from "../../ui/bits";
import { zoneKeys } from "../../ui/zone";
import type { Step, StepCtx } from "../types";
import css from "./m10.module.css";

const wrong = (ctx: StepCtx, el: Element | null | undefined, html: string) => { if (el) { shake(el); flash(el, "bad"); } ctx.mistake(); ctx.say(html, "think"); };

/* ---------- Step 1: Monitor It ---------- */
/** [term, correct predictions of 40]; accuracy = correct / 40 x 100 */
const TERMS: [string, number][] = [["Term 1", 36], ["Term 2", 36], ["Term 3", 28], ["Term 4", 22]];
const pct = (c: number) => Math.round((c * 100) / 40);

function Monitor({ ctx }: { ctx: StepCtx }) {
  // bars move in 5% steps: value v (0-20) means v x 5 %
  const [vals, setVals] = useState<number[]>(() => TERMS.map(() => 0));
  const [ok, setOk] = useState<boolean[]>(() => TERMS.map(() => false));
  const [phase, setPhase] = useState<"bars" | "pick" | "done">("bars");
  const barRefs = useRef<(HTMLDivElement | null)[]>([]);
  useEffect(() => { ctx.say("The Score Predictor has been working in the school software for 4 terms. <b>Monitoring</b> means checking its performance all the time. Work out each term's accuracy and drag the bars.", "hello"); }, []);

  const check = () => {
    SFX.click();
    const nk = TERMS.map(([, c], i) => ok[i] || vals[i]! * 5 === pct(c));
    setOk(nk);
    const bad = nk.map((x, i) => (x ? -1 : i)).filter((i) => i >= 0);
    if (bad.length) {
      bad.forEach((i) => shake(barRefs.current[i]));
      const [t, c] = TERMS[bad[0]!]!;
      wrong(ctx, null, `${bad.length === 1 ? "One bar is" : `${bad.length} bars are`} not right yet. ${t}: ${c} of 40 correct. Divide ${c} by 40, then multiply by 100.`);
      return;
    }
    setPhase("pick"); flash(barRefs.current[0]?.parentElement, "good");
    ctx.setTask("Click the term where the accuracy FIRST went down.");
    ctx.setHint("Look for the first bar that is lower than the one before it.");
    ctx.say("All 4 bars are right. Now click the <b>term</b> where the accuracy <b>first went down</b>.", "think");
  };
  const pick = (i: number) => {
    if (phase !== "pick") return;
    const el = barRefs.current[i];
    if (i !== 2) { wrong(ctx, el, i < 2 ? `${TERMS[i]![0]} was still <b>90%</b>. Nothing had gone wrong yet.` : "Term 4 is very low, but the fall started <b>earlier</b>. Find the first term where it went down."); return; }
    setPhase("done"); SFX.click();
    ctx.done("Caught it! From <b>Term 3</b> the accuracy started falling. The app still works, but its predictions are getting worse. Without monitoring, nobody would have noticed!");
  };
  const allSet = vals.every((v) => v > 0);

  return (
    <div className={css.mon}>
      <div className={css.log}>
        <h3><MonitorCheck size={26} /> Monitoring log</h3>
        <small>Score Predictor · 40 predictions each term</small>
        <div className={css.lt}>
          <span className={css.lh}>Term</span><span className={css.lh}>Correct predictions</span>
          {TERMS.map(([t, c]) => <div key={t} className={css.rowFrag}><span>{t}</span><span><b>{c}</b> of 40</span></div>)}
        </div>
        {phase === "done" && (
          <div className={css.checks}>
            <div className={`${css.c} fade-up`}><span>Is the system working correctly?</span><b className={css.y}>Yes: it predicts every term</b></div>
            <div className={`${css.c} fade-up`}><span>Is it giving correct predictions?</span><b className={css.n}>Fewer and fewer since Term 3</b></div>
            <div className={`${css.c} fade-up`}><span>Accuracy: same or decreased?</span><b className={css.n}>Decreased: 90% to 55%</b></div>
          </div>
        )}
      </div>
      <div className={css.bars}>
        {TERMS.map(([t], i) => (
          <div key={t} className={`${css.bc} ${ok[i] ? css.bcOk : ""} ${phase === "done" && i === 2 ? css.bcDrop : ""}`} ref={(el) => { barRefs.current[i] = el; }}>
            <b className={css.bv}>{vals[i]! * 5}%{ok[i] && <Check size={16} strokeWidth={3} />}</b>
            <div className={css.bt}>
              <DragBar value={vals[i]!} max={20} grid={[0, 4, 8, 12, 16, 20]} fmt={(g) => `${g * 5}%`} locked={ok[i]}
                color={phase === "done" && i === 2 ? "#e0525e" : ok[i] ? "var(--ok)" : "#0f9f9f"}
                label={`Accuracy for ${t}`} onChange={(v) => setVals((x) => x.map((y, j) => (j === i ? v : y)))} />
            </div>
            <button type="button" className={`${css.term} ${phase === "pick" ? css.termOn : ""}`} disabled={phase !== "pick"} onClick={() => pick(i)}>{t}</button>
          </div>
        ))}
      </div>
      <div className={css.side}>
        <h3>Accuracy</h3>
        <div className={css.form}>Accuracy =<b>correct ÷ total × 100</b></div>
        <p className={css.ex}><Rich html="Example: 30 of 40 right = 30 ÷ 40 × 100 = <b>75%</b>" /></p>
        <button type="button" className="btn btn-go btn-lg" disabled={!allSet || phase !== "bars"} onClick={check}><Check size={20} /> Check</button>
        <How html={phase === "pick" ? "Click a term name under its bar." : "Drag each bar up or down (or use the arrow keys on it). Each line is 20%; each step is 5%."} />
      </div>
    </div>
  );
}

/* ---------- Step 2: Why the Drop? ---------- */
const GOOD: Record<string, [string, string]> = {
  pattern: ["The exam pattern changed", "A new exam pattern changes how marks are earned."],
  newq: ["New types of questions came in", "New types of questions were never in the training data."],
  study: ["The study pattern changed", "New study habits change the link between study hours and marks."],
};
const BAD: Record<string, string> = {
  paint: "Green corridors cannot change exam marks.",
  bus: "A new bus route does not change how students score.",
  chairs: "New library chairs have nothing to do with the model's predictions.",
};

function Why({ ctx }: { ctx: StepCtx }) {
  const [got, setGot] = useState<string[]>([]);
  const [no, setNo] = useState<string[]>([]);
  useEffect(() => { ctx.say("Why did the accuracy fall? Read Anjali Ma'am's notes. Click the <b>3 phrases</b> that explain it. Some news has nothing to do with marks!", "think"); }, []);

  const click = (id: string, el: HTMLElement) => {
    if (got.length === 3 || got.includes(id) || no.includes(id)) return;
    if (GOOD[id]) {
      const g = [...got, id]; setGot(g); SFX.click(); flash(el, "good");
      if (g.length < 3) ctx.say(`${GOOD[id][1]} <b>${g.length} of 3</b> found.`, "happy");
      else ctx.done("The world changed: a new <b>exam pattern</b>, <b>new types of questions</b> and a new <b>study pattern</b>. The patterns the model learned no longer fit. It needs <b>maintenance</b>.");
    } else { setNo((n) => [...n, id]); wrong(ctx, el, BAD[id] ?? "That does not explain the drop. Read again."); }
  };
  const W = ({ id, children }: { id: string; children: ReactNode }) => (
    <button type="button" className={`${css.w} ${got.includes(id) ? css.wGot : ""} ${no.includes(id) ? css.wNo : ""}`} onClick={(e) => click(id, e.currentTarget)}
      disabled={got.length === 3 && !got.includes(id)}>{children}</button>
  );

  return (
    <div className={css.why}>
      <div className={css.note}>
        <div className={css.nh}><span className={css.face}><Img name="p-anjali" alt="" /></span><div><h3>Anjali Ma'am's notes</h3><small>Term 3 staff meeting</small></div></div>
        <p>This year, <W id="pattern">the board changed the exam pattern</W>. Question papers now have <W id="newq">new types of questions</W>, like case-based ones.</p>
        <p>Many students have also <W id="study">changed how they study</W>: more online videos and fewer tuition classes.</p>
        <p>Other news: <W id="paint">the corridors were painted green</W>, <W id="bus">the school bus route changed</W>, and <W id="chairs">the library got new chairs</W>.</p>
        <How html="Click a phrase in the notes to mark it." />
      </div>
      <div className={css.rs}>
        <h3><TriangleAlert size={22} /> Why did accuracy drop?</h3>
        <ol>
          {[0, 1, 2].map((i) => <li key={i} className={got[i] ? css.liOk : ""}>{got[i] ? <b className="fade-up">{GOOD[got[i]]![0]}</b> : "?"}</li>)}
        </ol>
        <p className={css.found}>Reasons found: {got.length} of 3</p>
      </div>
    </div>
  );
}

/* ---------- Step 3: Update Bench ---------- */
type Tool = { k: string; t: string; why?: string };
const TOOLS: Tool[] = [
  { k: "data", t: "Add new data" }, { k: "retrain", t: "Retrain the model" }, { k: "fix", t: "Fix the errors" }, { k: "perf", t: "Improve performance" },
  { k: "x1", t: "Switch off the checks", why: "Then nobody would notice when it goes wrong again! Monitoring must <b>continue</b>." },
  { k: "x2", t: "Retrain on last year's data only", why: "Last year's data has the <b>old</b> exam pattern. The model must learn from the <b>new</b> data." },
];
const ST: Record<string, { icon: ReactNode; before: string; after: string; say: string }> = {
  data: { icon: <Database size={20} />, before: "Data: <b>2025 data only</b>", after: "Data: <b>+ Term 3 and 4 results (new pattern)</b>",
    say: "New data added: results from the <b>new exam pattern</b>. Now the model can learn the new patterns." },
  retrain: { icon: <RefreshCcw size={20} />, before: "Training: <b>old patterns</b>", after: "Training: <b>retrained on new data</b>",
    say: "Retrained! The accuracy line jumps back up to <b>90%</b>. Without maintenance it would have kept falling." },
  fix: { icon: <Bug size={20} />, before: "Bug: <b>crashes when attendance is 100%</b>", after: "Bug: <b>fixed</b>",
    say: "Error fixed: the app no longer crashes when attendance is 100%." },
  perf: { icon: <Clock size={20} />, before: "Speed: <b>20 seconds per prediction</b>", after: "Speed: <b>1 second per prediction</b>",
    say: "Performance improved: predictions now take 1 second instead of 20. Efficient!" },
};
const px = (i: number) => 60 + i * 90, py = (v: number) => 270 - v * 2.4;
const line = (vs: number[]) => vs.map((v, i) => `${px(i)},${py(v)}`).join(" ");

function Bench({ ctx }: { ctx: StepCtx }) {
  const [order] = useState(() => shuffle(TOOLS.map((_, i) => i)));
  const [done, setDone] = useState<string[]>([]);
  useEffect(() => { ctx.say("Time for <b>maintenance</b>! Drag the right update tools onto the Score Predictor. Two tools would make things worse.", "happy"); }, []);

  const drop = (i: number) => (z: HTMLElement) => {
    if (z.dataset.k !== "bench") return false;
    const t = TOOLS[i]!;
    if (t.why) { wrong(ctx, z, t.why); return false; }
    if (t.k === "retrain" && !done.includes("data")) { wrong(ctx, z, "Retraining on the same old data teaches the same old patterns. <b>Add the new data</b> first."); return false; }
    const nd = [...done, t.k]; setDone(nd); SFX.click(); flash(z, "good");
    if (nd.length < 4) ctx.say(ST[t.k]!.say, t.k === "retrain" ? "wow" : "happy");
    else ctx.done("The model is accurate and efficient again! <b>Maintenance</b>: add new data, retrain, fix errors, improve performance. And <b>monitoring</b> goes on, round and round the lifecycle.");
    return true;
  };
  const fixed = done.includes("retrain");
  const all = done.length === 4;

  return (
    <div className={css.bench}>
      <div className={`${css.bz} ${all ? css.bzWin : ""}`} data-dz="" data-k="bench" {...(all ? { "data-dz-off": "" } : {})} {...zoneKeys} aria-label="Score Predictor: drop update tools here">
        <div className={css.bh}><BrainCircuit size={42} /><div><h3>Score Predictor</h3><small>{all ? "Updated and back at work" : "Drop update tools here"}</small></div></div>
        {Object.keys(ST).map((k) => (
          <div key={k} className={`${css.st} ${done.includes(k) ? `${css.stOk} fade-up` : ""}`}>
            {done.includes(k) && k === "fix" ? <Check size={20} /> : ST[k]!.icon}<Rich html={done.includes(k) ? ST[k]!.after : ST[k]!.before} />
          </div>
        ))}
      </div>
      <div className={css.chart}>
        <h3><Gauge size={22} /> Accuracy, term by term</h3>
        <svg viewBox="0 0 440 310" className={css.svg} role="img" aria-label={`Accuracy over 5 terms. Term 5: ${fixed ? "90% after maintenance" : "45% if nothing is done"}.`}>
          {[0, 25, 50, 75, 100].map((v) => <g key={v}><path d={`M40 ${py(v)}H430`} stroke="#e3e8ee" strokeWidth="1.5" /><text x="34" y={py(v) + 5} textAnchor="end" className={css.ax}>{v}%</text></g>)}
          {[1, 2, 3, 4, 5].map((i) => <text key={i} x={px(i - 1)} y="298" textAnchor="middle" className={css.ax}>T{i}</text>)}
          <polyline points={line([90, 90, 70, 55, 45])} fill="none" stroke="#b6bfca" strokeWidth="4" strokeDasharray="8 7" />
          <text x={px(4) - 4} y={py(45) + 22} textAnchor="end" className={css.gl}>no maintenance</text>
          <polyline points={line(fixed ? [90, 90, 70, 55, 90] : [90, 90, 70, 55])} fill="none" stroke="#0f9f9f" strokeWidth="5" strokeLinejoin="round" className={css.pl} />
          {[90, 90, 70, 55].map((v, i) => <circle key={i} cx={px(i)} cy={py(v)} r="7" fill="#0f9f9f" stroke="#fff" strokeWidth="2.5" />)}
          {fixed && <g className="fade-up"><circle cx={px(4)} cy={py(90)} r="9" fill="var(--ok)" stroke="#fff" strokeWidth="3" /><text x={px(4)} y={py(90) - 16} textAnchor="middle" className={css.v}>90%</text></g>}
        </svg>
        <p className={css.cap}><Rich html={fixed ? "Term 5 after maintenance: <b>36 of 40 = 90%</b>" : "Term 5 will be <b>45%</b> if nothing is done."} /></p>
      </div>
      <div className={css.tools}>
        <h3>Update tools</h3>
        {order.filter((i) => !done.includes(TOOLS[i]!.k)).map((i) => (
          <Drag key={i} className={`${css.tool} fade-up`} onDrop={drop(i)} label={`Tool: ${TOOLS[i]!.t}`}><Wrench size={20} /><span>{TOOLS[i]!.t}</span></Drag>
        ))}
        <How html="Drag a tool onto the Score Predictor, or click it, then click the Score Predictor." />
      </div>
    </div>
  );
}

export const M10_STEPS: Step[] = [
  { title: "Monitor It", task: "Work out each term's accuracy from the log. Drag each bar, then press Check.", View: Monitor,
    term: ["Monitoring", "Checking a deployed model's performance again and again."],
    hint: "Divide the correct predictions by 40, then multiply by 100. 36 of 40 = 90%." },
  { title: "Why the Drop?", task: "Click the 3 phrases in Anjali Ma'am's note that explain the drop.", View: Why,
    term: ["Why accuracy drops", "The world changes: new exam pattern, new types of questions, new study habits."],
    hint: "Look for changes to exams, questions and the way students study. Buildings and buses do not change marks." },
  { title: "Update Bench", task: "Drag the 4 right update tools onto the model. Watch the accuracy line.", View: Bench,
    term: ["Maintenance", "Updating a model to keep it accurate and efficient: new data, retraining, fixing errors, better performance."],
    hint: "The model needs the new data before it can be retrained. Never switch off the checks." },
];
