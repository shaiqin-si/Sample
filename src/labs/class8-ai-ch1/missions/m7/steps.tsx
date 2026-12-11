/** Mission 7: Test the Model. Same three steps as the sample:
 *  1. A Fair Test: 14 data cards; only the 10 NEW students go into the test tray (4 are copies of training rows).
 *  2. Run the Test: cover the real results, press TEST. Model v1 is the real Score Predictor (src/learn/rules.ts) trained on the
 *     10 past students with 2 clues; its predictions and its score come from that code. Then click the rows it got wrong.
 *  3. Accuracy Meter: drag 5 bars to their accuracy (correct ÷ total × 100), then Check. */
import { BrainCircuit, Check, ClipboardList, Lock, Mail, Target, Users, Bird, TriangleAlert } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { flash, shake, shuffle } from "../../core/fx";
import { SFX } from "../../core/sound";
import { useLater } from "../../core/useLater";
import { NEW10, NEW_IDS, TRAIN10 } from "../../learn/data";
import { accuracy, predict, ruleText, train, type Row } from "../../learn/rules";
import { Drag } from "../../ui/Drag";
import { DragBar } from "../../ui/DragBar";
import { How, Img, Rich } from "../../ui/bits";
import { zoneKeys } from "../../ui/zone";
import type { Step, StepCtx } from "../types";
import css from "./m7.module.css";

const wrong = (ctx: StepCtx, el: Element | null | undefined, html: string) => { if (el) { shake(el); flash(el, "bad"); } ctx.mistake(); ctx.say(html, "think"); };
const res = (y: boolean) => (y ? "Above 75%" : "Below 75%");
const line = (r: Row) => `${r.att}% · ${r.study} h · ${r.test} · ${r.part ? "Yes" : "No"}`;
/** Model v1: the real Score Predictor, trained on the 10 past students with 2 clues (attendance, study hours). */
const modelV1 = () => train(TRAIN10, ["att", "study"]);

/* ---------- Step 1: A Fair Test ---------- */
type Card = { id: string; r: Row; isNew: boolean; s?: number };
function Fair({ ctx }: { ctx: StepCtx }) {
  const [cards] = useState<Card[]>(() => shuffle([
    ...NEW10.map((r, i) => ({ id: NEW_IDS[i]!, r, isNew: true })),
    ...[2, 5, 8, 9].map((i) => ({ id: `copy${i}`, r: TRAIN10[i]!, isNew: false, s: i + 1 })),
  ]));
  const [inTray, setInTray] = useState<string[]>([]);
  const trainRef = useRef<HTMLDivElement>(null);
  const n = useRef(0);
  useEffect(() => { ctx.say("Aarav tested the model on the <b>same 10 students</b> it learned from and got 100%. But it already knew those answers! Build a fair test: drag only <b>new</b> student data into the tray.", "think"); }, []);

  const drop = (c: Card) => (z: HTMLElement) => {
    if (z.dataset.k !== "tray") return false;
    if (!c.isNew) {
      flash(trainRef.current?.querySelector(`[data-s="${c.s}"]`), "bad");
      wrong(ctx, z, `This data is exactly the same as <b>Student ${c.s}</b> in the training table. The model has already seen its answer, so it would not be a fair test.`);
      return false;
    }
    setInTray((t) => [...t, c.id]); SFX.click(); flash(z, "good");
    if (++n.current < 10) ctx.say(`New data! It becomes <b>Student ${c.id}</b> in our test set. (${n.current} of 10)`, "happy");
    else ctx.done("Your <b>test dataset</b> has 10 new students the model has <b>never seen</b>. Like testing a friend with 5 <b>new</b> bird pictures, not the 10 from the book. Now it is a fair test!");
    return true;
  };

  return (
    <div className={css.fair}>
      <div className={css.card} ref={trainRef}>
        <div className={css.ch}><ClipboardList size={22} /><div><h3>Training data</h3><small>The model learned from these 10 students</small></div></div>
        <div className={css.tt}>
          {["Student", "Attend.", "Study", "Test", "Takes part"].map((h) => <div key={h} className={css.th}>{h}</div>)}
          {TRAIN10.map((r, i) => (
            <div key={i} className={css.rowFrag}>
              <div className={`${css.td} ${css.tdS}`} data-s={i + 1}>{i + 1}</div><div className={css.td}>{r.att}%</div><div className={css.td}>{r.study} h</div>
              <div className={css.td}>{r.test}</div><div className={css.td}>{r.part ? "Yes" : "No"}</div>
            </div>
          ))}
        </div>
        <div className={css.aarav}><span className={css.face}><Img name="p-aarav" alt="" /></span><p>Aarav tested on these same students: <b>100%</b>. Not a fair test!</p></div>
      </div>
      <div className={css.right}>
        <div className={css.pileH}><b>Student data cards</b><span>Attendance · Study hours · Test marks · Takes part</span></div>
        <div className={css.pile}>
          {cards.filter((c) => !inTray.includes(c.id)).map((c) => (
            <Drag key={c.id} className={`${css.dc} fade-up`} onDrop={drop(c)} label={`Data: ${line(c.r)}`}>{line(c.r)}</Drag>
          ))}
        </div>
        <div className={css.tray} data-dz="" data-k="tray" {...zoneKeys} aria-label="Test tray: new data only">
          <div className={css.trayH}><Target size={22} /><b>Test tray: new data only</b><span>{inTray.length} of 10</span></div>
          <div className={css.tin}>{inTray.map((id) => <span key={id} className="fade-up"><Check size={13} strokeWidth={3} /> Student <b>{id}</b></span>)}</div>
        </div>
        <How html="Drag a card into the tray, or click it, then click the tray. Compare with the training table first!" />
      </div>
    </div>
  );
}

/* ---------- Step 2: Run the Test ---------- */
function Run({ ctx }: { ctx: StepCtx }) {
  const model = useMemo(modelV1, []);
  const says = useMemo(() => NEW10.map((r) => predict(model, r)), [model]);
  const [covered, setCovered] = useState(false);
  const [shown, setShown] = useState(-1); // predictions revealed so far; 10 = all, answers uncovered
  const [running, setRunning] = useState(false);
  const [marked, setMarked] = useState<number[]>([]);
  const [fin, setFin] = useState(false);
  const { later, wait } = useLater();
  const bad = NEW10.map((r, i) => says[i] !== r.y).map((b, i) => (b ? i : -1)).filter((i) => i >= 0);
  useEffect(() => { ctx.say("Here are the 10 new students and their real exam results. A fair test must hide the answers from the model. Drag the <b>Answer cover</b> over the Real result column.", "hello"); }, []);

  const cover = (z: HTMLElement) => {
    if (z.dataset.k !== "col") return false;
    setCovered(true); SFX.click();
    ctx.setTask("Press TEST. The model predicts each new student without seeing the answers.");
    ctx.setHint("Press the <b>TEST</b> button.");
    ctx.say("The real results are hidden, so the model cannot peek. Press <b>TEST</b>!", "happy");
    return true;
  };
  const test = async () => {
    setRunning(true); SFX.click();
    for (let i = 0; i < 10; i++) { setShown(i); await wait(260); }
    setShown(10); setRunning(false);
    ctx.setTask("Compare the two columns. Click every row where the model was WRONG.");
    ctx.setHint("Look for rows where <b>Model says</b> and <b>Real result</b> are different.");
    ctx.say("Now the answers are uncovered. Compare <b>Model says</b> with <b>Real result</b>. Click every row where the model got it <b>wrong</b>.", "think");
  };
  const pick = (i: number, el: HTMLElement) => {
    if (shown < 10 || fin || marked.includes(i)) return;
    const r = NEW10[i]!, v = says[i]!, id = NEW_IDS[i]!;
    if (v === r.y) { wrong(ctx, el, `Student ${id}: the model said <b>${res(v)}</b> and the real result is <b>${res(!!r.y)}</b>. That prediction is correct.`); return; }
    const m = [...marked, i]; setMarked(m); SFX.click();
    if (m.length < bad.length) ctx.say(`Yes! The model said ${res(v)}, but Student ${id} really scored ${res(!!r.y).toLowerCase()}. (${m.length} of ${bad.length})`, "happy");
    else {
      setFin(true);
      const right = accuracy(model, NEW10);
      later(() => ctx.done(`The model got <b>${right} of 10</b> new students right and ${10 - right} wrong. Testing on new, unseen data shows how well the model really works. Next: turn this into an <b>accuracy</b> score.`), 300);
    }
  };

  const cols = "minmax(0, .9fr) repeat(4, minmax(0, 1fr)) minmax(0, 1.25fr)";
  return (
    <div className={css.run}>
      <div className={css.tw}>
        <div className={css.rt} style={{ gridTemplateColumns: cols }}>
          {["Student", "Attendance", "Study hours", "Test marks", "Takes part", "Model says"].map((h) => <div key={h} className={css.th}>{h}</div>)}
          {NEW10.map((r, i) => {
            const st = marked.includes(i) ? css.rowBad : fin ? css.rowOk : "";
            const go = (e: MouseEvent<HTMLElement>) => pick(i, e.currentTarget);
            return (
              <div key={i} className={css.rowFrag}>
                <div className={`${css.td} ${css.tdS} ${st} ${shown === 10 && !fin ? css.clickable : ""}`} onClick={go} role={shown === 10 ? "button" : undefined} tabIndex={shown === 10 && !fin ? 0 : -1}
                  onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(i, e.currentTarget); } }} aria-label={`Row ${NEW_IDS[i]}`}>
                  <b>{NEW_IDS[i]}</b>{i < 2 && <small className={css.bk}>book's S{i + 4}</small>}
                </div>
                <div className={`${css.td} ${st}`} onClick={go}>{r.att}%</div><div className={`${css.td} ${st}`} onClick={go}>{r.study}</div>
                <div className={`${css.td} ${st}`} onClick={go}>{r.test}</div><div className={`${css.td} ${st}`} onClick={go}>{r.part ? "Yes" : "No"}</div>
                <div className={`${css.td} ${st}`} onClick={go}>{shown >= i && <span className={`${css.pill} ${says[i] ? css.pA : css.pB} fade-up`}>{res(says[i]!)}</span>}</div>
              </div>
            );
          })}
        </div>
        <div className={css.col} data-dz="" data-k="col" {...(covered ? { "data-dz-off": "" } : {})} {...zoneKeys} aria-label="Real result column">
          <div className={`${css.th} ${css.thR}`}>Real result</div>
          {NEW10.map((r, i) => {
            const st = marked.includes(i) ? css.rowBad : fin ? css.rowOk : "";
            return <div key={i} className={`${css.td} ${st}`} onClick={(e) => pick(i, e.currentTarget)}><span className={`${css.pill} ${r.y ? css.pA : css.pB}`}>{res(!!r.y)}</span></div>;
          })}
          {covered && shown < 10 && <div className={`${css.coverOn} fade-up`}><Lock size={26} /><b>Answers hidden</b></div>}
        </div>
      </div>
      <div className={css.side}>
        <h3>Model v1</h3>
        <div className={css.rule}><BrainCircuit size={28} /><span><Rich html={`${ruleText(model)} = Above 75%`} /><small>Learned from the 10 past students, using 2 clues</small></span></div>
        {!covered && <Drag className={css.cover} onDrop={cover} label="Answer cover"><Lock size={22} /> Answer cover</Drag>}
        <button type="button" className={`btn btn-go btn-lg ${covered && shown < 0 ? "btn-pulse" : ""}`} disabled={!covered || running || shown >= 0} onClick={test}><Target size={20} /> TEST</button>
        {fin && <div className={`${css.score} fade-up`}><b>{accuracy(model, NEW10)}</b> of 10 correct</div>}
        <How html={!covered ? "Drag the Answer cover onto the Real result column, or click it, then click the column." : "Then click the rows where the model was wrong."} />
      </div>
    </div>
  );
}

/* ---------- Step 3: Accuracy Meter ---------- */
const ITEMS: { label: string; target: number; hint: string; icon: ReactNode }[] = [
  { label: "Bird quiz: 4 of 5 new pictures right", target: 8, hint: "4 of 5 right: divide 4 by 5, then multiply by 100.", icon: <Bird size={20} /> },
  { label: "Students A and B: 2 of 2 right", target: 10, hint: "2 of 2 right: divide 2 by 2, then multiply by 100.", icon: <Users size={20} /> },
  { label: "Our model v1: 7 of 10 right", target: 7, hint: "7 of 10 right: divide 7 by 10, then multiply by 100.", icon: <BrainCircuit size={20} /> },
  { label: "A weak model: 2 of 10 right", target: 2, hint: "2 of 10 right: divide 2 by 10, then multiply by 100.", icon: <TriangleAlert size={20} /> },
  { label: "A spam model: 8 of 10 spam emails right", target: 8, hint: "8 of 10 spam emails right: divide 8 by 10, then multiply by 100.", icon: <Mail size={20} /> },
];

function Acc({ ctx }: { ctx: StepCtx }) {
  const [vals, setVals] = useState<number[]>(() => ITEMS.map(() => 0));
  const [ok, setOk] = useState<boolean[]>(() => ITEMS.map(() => false));
  const [fin, setFin] = useState(false);
  const barRefs = useRef<(HTMLDivElement | null)[]>([]);
  // model v1's real score on the test set (7 of 10), so the "our model" bar matches what the student saw in Run the Test
  const v1 = useMemo(() => accuracy(modelV1(), NEW10), []);
  const items = ITEMS.map((it, i) => (i === 2 ? { ...it, label: `Our model v1: ${v1} of 10 right`, target: v1, hint: `${v1} of 10 right: divide ${v1} by 10, then multiply by 100.` } : it));
  useEffect(() => { ctx.say("<b>Accuracy</b> shows how many predictions are correct: correct ÷ total × 100. Drag each bar up to its accuracy, then press <b>Check</b>.", "hello"); }, []);

  const check = () => {
    SFX.click();
    const nk = items.map((it, i) => ok[i] || vals[i] === it.target);
    setOk(nk);
    const bad = nk.map((x, i) => (x ? -1 : i)).filter((i) => i >= 0);
    if (bad.length) {
      bad.forEach((i) => shake(barRefs.current[i]));
      wrong(ctx, null, `${bad.length === 1 ? "One bar is" : `${bad.length} bars are`} not right yet. ${items[bad[0]!]!.hint}`);
      return;
    }
    setFin(true);
    ctx.done(`Every bar is right! A model with <b>20%</b> needs refinement badly. Our model v1 got <b>${v1 * 10}%</b>, but Anjali Ma'am wants at least <b>80%</b> before teachers use it. Next mission: refine it!`);
  };
  const allSet = vals.every((v) => v > 0);

  return (
    <div className={css.acc}>
      <div className={css.bars}>
        {items.map((it, i) => (
          <div key={i} className={`${css.bc} ${ok[i] ? css.bcOk : ""}`} ref={(el) => { barRefs.current[i] = el; }}>
            <b className={css.bv}>{vals[i]! * 10}%{ok[i] && <Check size={16} strokeWidth={3} />}</b>
            <div className={css.bt}>
              <DragBar value={vals[i]!} max={10} grid={[0, 2, 4, 6, 8, 10]} fmt={(g) => `${g * 10}%`} locked={ok[i]} color={ok[i] ? "var(--ok)" : "#3b6fd8"}
                label={`Accuracy for: ${it.label}`} onChange={(v) => setVals((x) => x.map((y, j) => (j === i ? v : y)))} />
            </div>
            <div className={css.bl}><span className={css.bi}>{it.icon}</span><span>{it.label}</span></div>
          </div>
        ))}
      </div>
      <div className={css.side}>
        <h3>Accuracy</h3>
        <div className={css.form}>Accuracy =<b>correct ÷ total × 100</b></div>
        <p className={css.ex}><Rich html="Example: 3 of 4 right = 3 ÷ 4 × 100 = <b>75%</b>" /></p>
        <button type="button" className="btn btn-go btn-lg" disabled={!allSet || fin} onClick={check}><Check size={20} /> Check</button>
        {fin && <p className={`${css.tg} fade-up`}><Rich html={`Club target: <b>80%</b>. Model v1: <b>${v1 * 10}%</b>. Not good enough yet!`} /></p>}
        <How html="Drag each bar up or down (or use the arrow keys on it). Each line is 10%." />
      </div>
    </div>
  );
}

export const M7_STEPS: Step[] = [
  { title: "A Fair Test", task: "Drag only NEW student data into the test tray. Compare with the training table!", View: Fair,
    term: ["Test dataset", "Data that was not used during training. It shows how the model works on new, unseen data."],
    hint: "Check each card against the training table. If the same numbers are already there, it is not new." },
  { title: "Run the Test", task: "Hide the real results with the cover, then press TEST.", View: Run,
    term: ["Testing", "Checking the model's predictions on new data against the real answers."],
    hint: "Drag the Answer cover onto the Real result column." },
  { title: "Accuracy Meter", task: "Drag each bar to its accuracy. Then press Check.", View: Acc,
    term: ["Accuracy", "Correct predictions ÷ total predictions × 100."],
    hint: "Divide the number right by the total, then multiply by 100. 4 of 5 = 80%." },
];
