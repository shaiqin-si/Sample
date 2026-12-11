/** Mission 8: Refine the Model. Same two steps as the sample:
 *  1. What Went Wrong: click the 4 phrases in model v1's test report that explain its mistakes (3 notes do not matter), then decide:
 *     deploy now or refine first.
 *  2. Refine and Retrain: drop fix cards on the model in a sensible order. Problem 1: add the 2023-24 data, remove its 2 impossible rows,
 *     train again (v1.5). Problem 2: switch on the 2 unused clues, train again (v2). Every version is the real Score Predictor
 *     (src/learn/rules.ts), trained and tested in the browser: the rules, accuracies and the student it still gets wrong come from that code. */
import { BrainCircuit, Check, CircleX, Database, FileWarning, Lightbulb, RotateCcw, Wrench } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { flash, shake, shuffle } from "../../core/fx";
import { SFX } from "../../core/sound";
import { useLater } from "../../core/useLater";
import { BAD2023, CLEAN18, D2023, NEW10, NEW_IDS, TRAIN10 } from "../../learn/data";
import { accuracy, predict, ruleText, train, type Clue } from "../../learn/rules";
import { Drag } from "../../ui/Drag";
import { How, Img, Rich } from "../../ui/bits";
import { zoneKeys } from "../../ui/zone";
import type { Step, StepCtx } from "../types";
import css from "./m8.module.css";

const wrong = (ctx: StepCtx, el: Element | null | undefined, html: string) => { if (el) { shake(el); flash(el, "bad"); } ctx.mistake(); ctx.say(html, "think"); };
const pct = (clues: Clue[], rows = TRAIN10) => accuracy(train(rows, clues), NEW10) * 10;

/* ---------- Step 1: What Went Wrong ---------- */
const GOOD: Record<string, string> = {
  few: "10 students is too little data to learn from.",
  two: "The model ignores 2 useful clues!",
  part: "Taking part in class matters, but the model never checked it.",
  marks: "Test marks matter too, but the model never checked them.",
};
const BAD: Record<string, string> = {
  paper: "The colour of the paper cannot change what the model learned.",
  day: "The day or the weather has nothing to do with the model's mistakes.",
  juice: "Aarav's juice did not change the model's predictions!",
};

function Report({ ctx }: { ctx: StepCtx }) {
  const v1 = useMemo(() => pct(["att", "study"]), []);
  const [got, setGot] = useState<string[]>([]);
  const [no, setNo] = useState<string[]>([]);
  const [phase, setPhase] = useState<"find" | "decide" | "done">("find");
  const dec = useRef<HTMLDivElement>(null);
  useEffect(() => { ctx.say(`Model v1 got only ${v1}%. Why? Read its test report. Click the <b>4 phrases</b> that explain the mistakes. Careful: some notes do not matter at all.`, "think"); }, []);

  const click = (id: string, el: HTMLElement) => {
    if (phase !== "find" || got.includes(id) || no.includes(id)) return;
    if (GOOD[id]) {
      const g = [...got, id]; setGot(g); SFX.click(); flash(el, "good");
      if (g.length < 4) ctx.say(`${GOOD[id]} <b>${g.length} of 4</b> found.`, "happy");
      else {
        setPhase("decide");
        ctx.setTask("Decide: should the club deploy model v1 now, or refine it first?");
        ctx.setHint("Compare model v1's score with the club's target.");
        ctx.say("Two causes: <b>too little data</b>, and <b>settings</b> that ignore 2 useful clues. Now decide: deploy model v1 now, or refine it first?", "think");
      }
    } else { setNo((n) => [...n, id]); wrong(ctx, el, BAD[id] ?? "That does not explain it. Read again."); }
  };
  const W = ({ id, children }: { id: string; children: string }) => (
    <button type="button" className={`${css.w} ${got.includes(id) ? css.wGot : ""} ${no.includes(id) ? css.wNo : ""}`} onClick={(e) => click(id, e.currentTarget)}
      disabled={phase !== "find" && !got.includes(id)}>{children}</button>
  );

  return (
    <div className={css.rep}>
      <div className={css.paper}>
        <div className={css.rh}>
          <FileWarning size={34} />
          <div><h3>Model v1: test report</h3><small>Test on 10 new students</small></div>
          <span className={css.big}>{v1}%</span>
        </div>
        <div className={css.kunal}><span className={css.face}><Img name="p-kunal" alt="" /></span><span>Kunal Bhaiya checked the logs.</span></div>
        <p><b>Training:</b> I learned from <W id="few">just 10 past students</W>. That is not much data.</p>
        <p><b>Settings:</b> my settings let me look at <W id="two">only 2 of the 4 clues</W>: attendance and study hours.</p>
        <p><b>Mistakes:</b> I said "Above 75%" for D and E. But D <W id="part">did not take part in class</W>, and E had <W id="marks">low test marks</W>. I never looked at those clues.</p>
        <p><b>Other notes:</b> the test sheet was printed on <W id="paper">blue paper</W>. It was <W id="day">a sunny Monday</W>. Aarav <W id="juice">drank mango juice</W> during the test.</p>
        <How html="Click a phrase in the report to mark it." />
      </div>
      <div className={css.dec} ref={dec}>
        <h3>Club target</h3>
        <div className={css.tg}><span>Model v1</span><b>{v1}%</b></div>
        <div className={`${css.tg} ${css.tgT}`}><span>Target</span><b>80%</b></div>
        <p className={css.found}>Clues found: {got.length} of 4</p>
        {phase !== "find" && (
          <div className={`${css.btns} fade-up`}>
            <p className={css.q}>So what should we do?</p>
            <button type="button" className="btn" disabled={phase === "done"}
              onClick={() => wrong(ctx, dec.current, `${v1}% is below our 80% target. Teachers would get about <b>${10 - v1 / 10} wrong answers in every 10</b> students. Not yet!`)}>Deploy it now</button>
            <button type="button" className="btn btn-go" disabled={phase === "done"}
              onClick={() => { setPhase("done"); SFX.click(); ctx.done("Right! <b>Model refinement</b> means improving a model when its results are not good enough. Let us fix both problems."); }}>Refine it first</button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- Step 2: Refine and Retrain ---------- */
type Fix = { k: string; t: string; why?: string };
const FIXES: Fix[] = [
  { k: "add", t: "Add more data" }, { k: "rem", t: "Remove incorrect data" }, { k: "set", t: "Change model settings" },
  { k: "human", t: "Make it think like a human", why: "A model does not think like a human. It improves when we change its <b>data</b>, <b>settings</b> or <b>training</b>." },
  { k: "feel", t: "Give it feelings", why: "Models have no feelings! Feelings cannot improve predictions." },
  { k: "angry", t: "Make it angry", why: "Getting angry does not help a model. Better data and settings do." },
  { k: "self", t: "Test it on its training data", why: "That would give a fake 100%, not a better model. Testing must use <b>new</b> data." },
  { k: "del", t: "Delete all the data", why: "Without data, the model cannot learn anything at all!" },
];
const CLUES: [Clue, string][] = [["att", "Attendance"], ["study", "Study hours"], ["test", "Test marks"], ["part", "Takes part in class"]];

function Loop({ ctx }: { ctx: StepCtx }) {
  const [fixes] = useState(() => [...shuffle(FIXES.map((_, i) => i)), -1]); // -1 = Train again, always last
  const [used, setUsed] = useState<number[]>([]);
  const [round, setRound] = useState<1 | 2>(1);
  const [added, setAdded] = useState(false);
  const [removed, setRemoved] = useState<number[]>([]);
  const [mode, setMode] = useState<"" | "remove" | "settings">("");
  const [clues, setClues] = useState<Clue[]>(["att", "study"]);
  const [busy, setBusy] = useState("");
  const [ver, setVer] = useState("Model v1");
  const v1 = useMemo(() => train(TRAIN10, ["att", "study"]), []);
  const [acc, setAcc] = useState(() => accuracy(v1, NEW10) * 10);
  const [rule, setRule] = useState(() => ruleText(v1));
  const [hist, setHist] = useState<{ l: string; v: number }[]>(() => [{ l: "v1", v: accuracy(v1, NEW10) * 10 }]);
  const [fixed, setFixed] = useState<[boolean, boolean]>([false, false]);
  const [won, setWon] = useState(false);
  const model = useRef<HTMLDivElement>(null);
  const S = useRef({ round, added, removed, mode, clues, busy });
  S.current = { round, added, removed, mode, clues, busy };
  const { wait } = useLater();
  useEffect(() => { ctx.say("Two problems to fix. <b>Problem 1:</b> the model learned from only 10 students. Drag the fix cards onto the model, in a sensible order.", "hello"); }, []);

  const retrain = async () => {
    const r = S.current.round;
    setBusy("Training..."); SFX.click();
    await wait(900); setBusy("Testing on 10 new students..."); await wait(800);
    // the real Score Predictor: train on the 18 clean students with the clues switched on, test on the 10 new students
    const m = train(CLEAN18, S.current.clues), a = accuracy(m, NEW10) * 10;
    setBusy(""); setAcc(a); setRule(ruleText(m));
    if (r === 1) {
      setVer("Model v1.5"); setHist((h) => [...h, { l: "v1.5", v: a }]); setFixed([true, false]); setRound(2);
      ctx.setTask("Fix problem 2: the model still uses only 2 of the 4 clues.");
      ctx.setHint("Which fix card changes <b>what the model is allowed to look at</b>?");
      ctx.say(`Model v1.5 learned: ${ruleText(m)}. Still <b>${a}%</b>! The new data shows test marks and taking part matter, but the model still <b>cannot look</b> at them. Fix problem 2.`, "think");
    } else {
      const miss = NEW10.map((s, i) => (predict(m, s) !== s.y ? NEW_IDS[i] : "")).filter(Boolean);
      setVer("Model v2"); setHist((h) => [...h, { l: "v2", v: a }]); setFixed([true, true]); setWon(true);
      ctx.done(`<b>${a}%</b>! Model v2 beats the 80% target. More data plus better settings, then training again: that is <b>refinement</b>.${miss.length ? ` Student ${miss.join(" and ")} is still a surprise. No model is perfect!` : ""}`);
    }
  };

  const use = (i: number) => (z: HTMLElement) => {
    if (z.dataset.k !== "model") return false;
    const s = S.current;
    if (s.busy) return false;
    if (s.mode) { ctx.say(s.mode === "remove" ? "First finish removing the incorrect rows: click the rows with impossible values." : "First switch on the clues in the settings panel.", "think"); return false; }
    const f = i < 0 ? { k: "train", t: "Train again" } as Fix : FIXES[i]!;
    if (f.why) { wrong(ctx, z, f.why); return false; }
    if (f.k === "add") {
      if (s.round !== 1) { wrong(ctx, z, "We already added the 2023–24 data. Problem 2 is about the model's <b>settings</b>."); return false; }
      setAdded(true); setUsed((u) => [...u, i]); SFX.click();
      ctx.setTask("More data is in. Look at it carefully before training!");
      ctx.say("10 more students from the 2023–24 records! But look closely at the new rows before training. Is every value possible?", "think");
      return true;
    }
    if (f.k === "rem") {
      if (!s.added) { wrong(ctx, z, "There is no incorrect data yet: we cleaned these 10 rows in Mission 5. Fix problem 1 first."); return false; }
      setMode("remove"); setUsed((u) => [...u, i]); SFX.click();
      ctx.setTask("Click the 2 rows of new data that have impossible values.");
      ctx.setHint("Look for a value that cannot happen: more than 100% attendance, or more than 100 marks.");
      ctx.say("Good thinking! Click the <b>2 rows</b> in the new data that have impossible values.", "happy");
      return true;
    }
    if (f.k === "set") {
      if (s.round === 1) { wrong(ctx, z, "First fix <b>problem 1</b>: the model learned from too few students."); return false; }
      setMode("settings"); setUsed((u) => [...u, i]); SFX.click();
      ctx.setTask("Switch on the 2 clues the model is not using yet.");
      ctx.setHint("Click the 2 switches that are <b>off</b>.");
      ctx.say("Here are the model's settings. Switch on the <b>2 clues</b> it has been ignoring.", "happy");
      return true;
    }
    // Train again
    if (s.round === 1 && !s.added) { wrong(ctx, z, "Training again on the same 10 students teaches the same thing. Fix <b>problem 1</b> first."); return false; }
    if (s.round === 1 && s.removed.length < 2) { wrong(ctx, z, "Wait! Some new rows have impossible values. <b>Garbage in, garbage out</b>: remove the incorrect data first."); return false; }
    if (s.round === 2 && s.clues.length < 4) { wrong(ctx, z, `Training again with the same settings gives the same ${acc}%. Fix <b>problem 2</b> first.`); return false; }
    void retrain();
    return true;
  };

  const rowClick = (i: number, el: HTMLElement) => {
    if (mode !== "remove" || removed.includes(i)) return;
    const r = D2023[i]!;
    if (!BAD2023.includes(i)) { wrong(ctx, el, `Row 2023-${i + 1} looks fine: ${r.att}% attendance and ${r.test} marks are possible values.`); return; }
    const rm = [...removed, i]; setRemoved(rm); SFX.click();
    if (rm.length < 2) ctx.say(`Removed! ${r.att! > 100 ? `${r.att}% attendance` : `${r.test} marks`} is impossible. One more wrong row to find.`, "happy");
    else {
      setMode("");
      ctx.setTask("Now drag Train again onto the model.");
      ctx.setHint("Drag <b>Train again</b> onto the model.");
      ctx.say("Both impossible rows are gone. The training data is clean again. Now <b>train again</b>!", "wow");
    }
  };
  const flip = (c: Clue) => {
    if (mode !== "settings") return;
    if (clues.includes(c)) { ctx.say("Keep this clue switched on: it is useful. Switch on the clues that are <b>off</b>.", "think"); return; }
    const nc = [...clues, c]; setClues(nc); SFX.click();
    if (nc.length === 4) {
      setMode("");
      ctx.setTask("Settings saved. Drag Train again onto the model.");
      ctx.setHint("Drag <b>Train again</b> onto the model.");
      ctx.say("All 4 clues are switched on. Settings saved! Now <b>train again</b>.", "happy");
    }
  };
  const n = added ? 20 - removed.length : 10;

  return (
    <div className={css.loop}>
      <div ref={model} className={`${css.model} ${busy ? css.busy : ""} ${won ? css.win : ""}`} data-dz="" data-k="model" {...(won ? { "data-dz-off": "" } : {})} {...zoneKeys}
        aria-label="The model: drop fix cards here">
        <div className={css.mh}><BrainCircuit size={40} /><div><h3>{busy || ver}</h3><small>Drop fix cards here</small></div></div>
        <div className={`${css.lamp} ${fixed[0] ? css.lampOk : css.lampOn}`}>{fixed[0] ? <Check size={18} strokeWidth={3} /> : <CircleX size={18} />}{fixed[0] ? "Problem 1 fixed: 18 students" : "Problem 1: learned from only 10 students"}</div>
        <div className={`${css.lamp} ${fixed[1] ? css.lampOk : round === 2 ? css.lampOn : ""}`}>{fixed[1] ? <Check size={18} strokeWidth={3} /> : <CircleX size={18} />}{fixed[1] ? "Problem 2 fixed: all 4 clues" : "Problem 2: uses only 2 of 4 clues"}</div>
        <div className={css.gauge}>
          <div className={css.gb}><i style={{ width: `${acc}%` }} className={acc >= 80 ? css.gOk : ""} /><em style={{ left: "80%" }} /></div>
          <div className={css.gl}><b>{acc}%</b><span>target 80%</span></div>
        </div>
        <p className={css.rule}><small>Its rule</small><Rich html={`${rule} = Above 75%`} /></p>
        <div className={css.hist}>{hist.map((h) => <span key={h.l} className={`fade-up ${h.v >= 80 ? css.hOk : ""}`}>{h.l}: {h.v}%</span>)}</div>
      </div>

      <div className={`${css.data} ${mode === "remove" ? css.pick : ""}`}>
        <h3><Database size={22} /> Training data <span>{n} students</span></h3>
        {mode === "settings" || round === 2 ? <>
          <p className={css.dl}>10 from Mission 5 + 8 correct rows from 2023–24 (2 impossible rows removed)</p>
          <div className={`${css.set} fade-up`}>
            <b>Model settings: clues the model may use</b>
            {CLUES.map(([c, name]) => (
              <button key={c} type="button" role="switch" aria-checked={clues.includes(c)} className={`${css.sw} ${clues.includes(c) ? css.swOn : ""}`} onClick={() => flip(c)}
                disabled={mode !== "settings" && !clues.includes(c)}><i />{name}</button>
            ))}
          </div>
        </> : added ? <>
          <p className={css.dl}>10 students from 2023–24 records + 10 from Mission 5</p>
          <div className={css.nt}>
            {["#", "Attend.", "Study", "Test", "Part", "Result"].map((h) => <div key={h} className={css.th}>{h}</div>)}
            {D2023.map((r, i) => {
              const gone = removed.includes(i);
              return (
                <div key={i} className={`${css.rowFrag}`}>
                  {[`2023-${i + 1}`, `${r.att}%`, `${r.study} h`, `${r.test}`, r.part ? "Yes" : "No", r.y ? "Above" : "Below"].map((v, j) => (
                    <div key={j} className={`${css.td} ${gone ? css.gone : ""} ${mode === "remove" && !gone ? css.clickable : ""}`} onClick={(e) => rowClick(i, e.currentTarget)}
                      {...(j === 0 ? { role: "button", tabIndex: mode === "remove" && !gone ? 0 : -1, "aria-label": `Row 2023-${i + 1}`,
                        onKeyDown: (e: KeyboardEvent<HTMLDivElement>) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); rowClick(i, e.currentTarget); } } } : {})}>{v}</div>
                  ))}
                </div>
              );
            })}
          </div>
        </> : <>
          <p className={css.dl}>10 past students from Mission 5 (clean)</p>
          <div className={css.few}>{Array.from({ length: 10 }, (_, i) => <span key={i}>{i + 1}</span>)}</div>
          <p className={css.note}><Lightbulb size={16} /> Only 10 students: the model has very few examples to learn from.</p>
        </>}
      </div>

      <div className={css.fixes}>
        <h3>Fix cards</h3>
        <div className={css.fl}>
          {fixes.filter((i) => !used.includes(i)).map((i) => {
            const f = i < 0 ? null : FIXES[i]!;
            return (
              <Drag key={i} className={`${css.fix} ${i < 0 ? css.tr : ""}`} locked={!!busy || won} onDrop={use(i)} label={`Fix card: ${f ? f.t : "Train again"}`}>
                {i < 0 ? <RotateCcw size={20} /> : <Wrench size={18} />}<span>{f ? f.t : "Train again"}</span>
              </Drag>
            );
          })}
        </div>
        <How html="Drag a fix card onto the model, or click it, then click the model." />
      </div>
    </div>
  );
}

export const M8_STEPS: Step[] = [
  { title: "What Went Wrong", task: "Click the 4 phrases in the report that explain the model's mistakes.", View: Report,
    term: ["Model refinement", "Improving the model when it does not give good enough results."],
    hint: "Look for phrases about the data the model learned from and the clues it was allowed to use. Paper, weather and juice do not matter." },
  { title: "Refine and Retrain", task: "Fix problem 1: drag the right fix cards onto the model, in a sensible order.", View: Loop,
    term: ["Refinement loop", "Add data, remove wrong data, change settings, train again, test again, until the model performs well."],
    hint: "Problem 1 needs more data first. Check new data before training. Problem 2 is about the model's settings." },
];
