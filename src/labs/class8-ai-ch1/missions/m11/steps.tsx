/** Mission 11: Exam Challenge. Every exercise of the chapter, same three steps as the sample:
 *  1. Fill the Notes: Exercise A, then Exercise B. Drag words into blanks; some words are tricks.
 *  2. Build the Answers: Exercise C1-C3, then C4-C5. Build each answer from 2 chips; 2 chips per round are tricks.
 *  3. Think and Apply: D1 (fake news detector table, 3 trick chips), then D2 (delivery orders: stamp each check Passes or Fails,
 *     then the final status). The D2 pattern is read from the 4 past orders in the exercise; no model is claimed. */
import { BookOpen, Check, Newspaper, Stamp, Truck, X } from "lucide-react";
import { Fragment, useEffect, useState } from "react";
import { flash, shake, shuffle } from "../../core/fx";
import { SFX } from "../../core/sound";
import { useLater } from "../../core/useLater";
import { Drag, unpick } from "../../ui/Drag";
import { How, Img, Rich } from "../../ui/bits";
import { zoneKeys } from "../../ui/zone";
import type { Step, StepCtx } from "../types";
import css from "./m11.module.css";

const wrong = (ctx: StepCtx, el: Element | null | undefined, html: string) => { if (el) { shake(el); flash(el, "bad"); } ctx.mistake(); ctx.say(html, "think"); };
const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");

/* ---------- Step 1: Fill the Notes ---------- */
type Blank = { pre: string; a: string; post: string; h: string };
const SETS: { tag: string; task: string; S: Blank[]; tricks: string[] }[] = [
  { tag: "A", task: "Exercise A: drag the right words into the blanks. Some words are tricks!", S: [
    { pre: "AI learns from", a: "data", post: ".", h: "Not magic, luck or guessing! What does AI study to find patterns?" },
    { pre: "In spam detection, the AI problem is to", a: "identify spam emails", post: ".", h: "A spam detector must spot which emails are spam, not get rid of every email." },
    { pre: "The first stage of an AI project cycle is", a: "defining the problem", post: ".", h: "Remember the lifecycle ring. What is stage 1?" },
    { pre: "A model correctly predicts 8 out of 10 spam emails. Its accuracy is", a: "80%", post: ".", h: "Accuracy = 8 ÷ 10 × 100." },
    { pre: "An AI model improves because", a: "new data is added", post: ".", h: "Models have no feelings. What did we add in Mission 8 to improve the model?" }],
    tricks: ["magic", "delete all emails", "model deployment", "20%", "it has feelings"] },
  { tag: "B", task: "Exercise B: fill in the blanks. Some words are tricks!", S: [
    { pre: "AI learns by finding", a: "patterns", post: "in data.", h: "Remember Nani's busy Mondays and the dots on the chart." },
    { pre: "An AI project follows a step-by-step", a: "lifecycle", post: ".", h: "The six stages that go round and round are called the AI project ...?" },
    { pre: "Spam emails often contain suspicious", a: "links", post: ".", h: "A spam detector checks the words and ... in every new email." },
    { pre: "After testing, if the accuracy is low, we", a: "improve", post: "the system.", h: "Low accuracy means it is not ready to deploy. Refinement means we ... it." },
    { pre: "AI cannot work without", a: "data", post: ".", h: "What does every AI learn from?" }],
    tricks: ["guessing", "deploy", "photos"] },
];

function Blanks({ ctx }: { ctx: StepCtx }) {
  const [set, setSet] = useState(0);
  const [filled, setFilled] = useState<number[]>([]);
  const [words, setWords] = useState(() => shuffle([...SETS[0]!.S.map((s) => s.a), ...SETS[0]!.tricks]));
  const { later } = useLater();
  useEffect(() => { ctx.say("Final challenge! Every exercise of the chapter is here. Start with <b>Exercise A</b>: drag the right word into each blank. The tricks come from the wrong options!", "happy"); }, []);
  const D = SETS[set]!;

  const drop = (w: string) => (z: HTMLElement) => {
    const i = z.dataset.i;
    if (i === undefined) return false;
    const s = D.S[+i]!;
    if (w !== s.a) { wrong(ctx, z.closest(`.${css.s}`), `Not "${esc(w)}" here. Hint: ${s.h}`); return false; }
    const nf = [...filled, +i]; setFilled(nf); SFX.click(); flash(z, "good");
    if (nf.length < 5) ctx.say(`Correct! ${nf.length} of 5 done.`, "happy");
    else if (set === 0) {
      ctx.say("Exercise A is complete! Now <b>Exercise B</b>.", "wow");
      later(() => { setSet(1); setFilled([]); setWords(shuffle([...SETS[1]!.S.map((s) => s.a), ...SETS[1]!.tricks])); ctx.setTask(SETS[1]!.task); }, 1500);
    } else ctx.done("Exercises A and B are complete! You remembered the key words of the whole chapter.");
    return true;
  };
  // a word can be in the bank twice only across sets; within a set each answer is used once
  const used = filled.map((i) => D.S[i]!.a);
  const bank = words.filter((w) => !used.includes(w));

  return (
    <div className={css.bl}>
      <div className={css.ss}>
        <h3>Exercise {D.tag}</h3>
        {D.S.map((s, i) => (
          <div key={`${set}-${i}`} className={`${css.s} fade-up`}>
            <span className={css.n}>{D.tag}{i + 1}</span>
            <p>{s.pre}{" "}
              <span className={`${css.blank} ${filled.includes(i) ? css.blankOk : ""}`} data-dz="" data-i={i} {...(filled.includes(i) ? { "data-dz-off": "" } : {})} {...zoneKeys}
                aria-label={`Blank ${D.tag}${i + 1}`}>{filled.includes(i) ? s.a : " "}</span>{" "}{s.post}</p>
          </div>
        ))}
      </div>
      <div className={css.bank}>
        <h3><BookOpen size={22} /> Word bank</h3>
        <div className={css.bw}>
          {bank.map((w) => <Drag key={`${set}-${w}`} className={`${css.w} fade-up`} onDrop={drop(w)} label={`Word: ${w}`}>{w}</Drag>)}
        </div>
        <How html="Drag a word into a blank, or click it, then click the blank." />
      </div>
    </div>
  );
}

/* ---------- Step 2: Build the Answers ---------- */
type Q = { k: string; q: string; a: string[]; ex?: string[] };
type ChipC = { q?: string; ex?: boolean; t: string; why?: string };
const PH: { Q: Q[]; tricks: [string, string][]; task: string }[] = [
  { task: "Questions C1 to C3: build each answer from 2 chips. Two chips are tricks.", Q: [
    { k: "c1", q: "C1. How does AI learn?", a: ["It studies large amounts of data", "It finds patterns and improves with new data"] },
    { k: "c2", q: "C2. Why is defining the problem important?", a: ["It gives the project a clear goal", "It shows if AI is really needed, or if simple automation is enough"] },
    { k: "c3", q: "C3. What happens in the testing stage?", a: ["The model is checked on new data it has never seen", "We count how many predictions are correct"] }],
    tricks: [["AI learns by magic", "AI is not magic. It learns from data."], ["Testing means training again on the same data", "Testing uses <b>new</b> data the model has never seen, not the training data."]] },
  { task: "Questions C4 and C5: build each answer from 2 chips. Two chips are tricks.", Q: [
    { k: "c4", q: "C4. What is meant by accuracy in AI?", a: ["Accuracy shows how many predictions are correct", "Correct ÷ total × 100, e.g. 8 of 10 = 80%"] },
    { k: "c5", q: "C5. Give one real-life example of an AI project.", ex: ["Spam detection in email apps", "Face unlock in smartphones"], a: ["It learns from past data to make predictions"] }],
    tricks: [["Accuracy means how fast the model runs", "Accuracy is about how many predictions are <b>correct</b>, not speed."], ["A car wash timer that does the same thing for every car", "A timer follows fixed rules. That is <b>automation</b>, not AI."]] },
];
const chipsOf = (p: number): ChipC[] => {
  const P = PH[p]!, out: ChipC[] = [];
  P.Q.forEach((q) => { (q.ex ?? []).forEach((t) => out.push({ q: q.k, ex: true, t })); q.a.forEach((t) => out.push({ q: q.k, t })); });
  P.tricks.forEach(([t, why]) => out.push({ t, why }));
  return out;
};

function Short({ ctx }: { ctx: StepCtx }) {
  const [ph, setPh] = useState(0);
  const [chips, setChips] = useState(() => chipsOf(0));
  const [order, setOrder] = useState(() => shuffle(chipsOf(0).map((_, i) => i)));
  const [slot, setSlot] = useState<Record<string, number>>({});
  const { later } = useLater();
  useEffect(() => { ctx.say("<b>Exercise C</b>: short answers. Build each answer from 2 chips. Read the chips carefully: two of them are wrong ideas!", "happy"); }, []);
  const P = PH[ph]!;
  const need = P.Q.length * 2;

  const drop = (i: number) => (z: HTMLElement) => {
    const id = z.dataset.slot, q = z.dataset.q;
    if (!id || !q) return false;
    const c = chips[i]!;
    if (c.why) { wrong(ctx, z, c.why); return false; }
    if (c.q !== q) { wrong(ctx, z, `This chip answers a different question: <b>${P.Q.find((x) => x.k === c.q)!.q}</b>`); return false; }
    if (z.dataset.ex === "1" && !c.ex) { wrong(ctx, z, "The first box needs an <b>example</b> of an AI project. This chip is the reason it is AI."); return false; }
    if (z.dataset.ex === "0" && c.ex) { wrong(ctx, z, "This is an example. The second box needs the <b>reason</b> it is an AI project."); return false; }
    const ns = { ...slot, [id]: i }; setSlot(ns); SFX.click(); flash(z, "good");
    const left = need - Object.keys(ns).length;
    if (left) ctx.say(`Good! ${left} ${left === 1 ? "box" : "boxes"} left.`, "happy");
    else if (ph === 0) {
      ctx.say("C1 to C3 answered! Now <b>C4 and C5</b>.", "wow");
      later(() => { setPh(1); setSlot({}); const c = chipsOf(1); setChips(c); setOrder(shuffle(c.map((_, j) => j))); ctx.setTask(PH[1]!.task); }, 1500);
    } else ctx.done("All 5 short answers are built. Read them once more: they are your exam answers!");
    return true;
  };
  const used = Object.values(slot);
  const fin = Object.keys(slot).length === need;
  const slotEl = (id: string, q: Q, ex?: "1" | "0", cap?: string) => {
    const got = slot[id];
    return (
      <div key={id} className={`${css.sl} ${got !== undefined ? css.slOk : ""}`} data-dz="" data-slot={id} data-q={q.k} {...(ex ? { "data-ex": ex } : {})}
        {...(got !== undefined ? { "data-dz-off": "" } : {})} {...zoneKeys} aria-label={`${q.q.split(".")[0]} ${cap ?? `box ${id.slice(-1)}`}`}>
        {cap && <small>{cap}</small>}
        {got !== undefined ? <span className="fade-up"><Rich html={chips[got]!.t} /></span> : null}
      </div>
    );
  };

  return (
    <div className={css.sh}>
      <div className={css.qs}>
        {P.Q.map((q) => (
          <div key={q.k} className={`${css.q} fade-up`}>
            <div className={css.qt}>{q.q}</div>
            <div className={css.qa}>
              {q.ex ? [slotEl(`${q.k}-1`, q, "1", "Example"), slotEl(`${q.k}-2`, q, "0", "Why it is AI")] : [slotEl(`${q.k}-1`, q), slotEl(`${q.k}-2`, q)]}
            </div>
          </div>
        ))}
      </div>
      <div className={css.cp}>
        <h3>Answer chips</h3>
        <div className={css.cl}>
          {order.filter((i) => !used.includes(i)).map((i) => (
            <Drag key={`${ph}-${i}`} className={`${css.c} fade-up`} locked={fin} onDrop={drop(i)} label={`Chip: ${chips[i]!.t}`}>{chips[i]!.t}</Drag>
          ))}
        </div>
        <How html="Drag a chip into an answer box, or click it, then click the box." />
      </div>
    </div>
  );
}

/* ---------- Step 3: Think and Apply ---------- */
const ROWS = [
  { k: "def", n: "Define the problem", d: "deciding what the AI must do" },
  { k: "col", n: "Collect data", d: "gathering the data the AI learns from" },
  { k: "test", n: "Test AI tools", d: "checking how well the AI works" },
  { k: "imp", n: "Reflect and improve", d: "making the AI better" },
];
const D1: { r?: string; t: string; why?: string }[] = [
  { r: "def", t: "Decide the goal: check whether a news post is real or fake" },
  { r: "col", t: "Gather many news posts already marked real or fake, from trusted websites" },
  { r: "test", t: "Check the AI on new posts it has never seen, and find its accuracy" },
  { r: "imp", t: "If accuracy is low, add more data, remove wrong data and train again" },
  { t: "Share every post quickly", why: "Sharing posts quickly is how fake news spreads! It is not a stage of building the AI." },
  { t: "Train it on just 5 posts", why: "5 posts is far too little data. AI needs lots of examples." },
  { t: "Test it on the same posts used for training", why: "That is not a fair test. Testing must use <b>new</b>, unseen posts." },
];
const OLD = [["01", "5 km", "Clear", "Low", "Experienced", "On Time"], ["02", "20 km", "Rainy", "High", "New", "Late"], ["03", "10 km", "Clear", "Low", "Experienced", "On Time"], ["04", "15 km", "Rainy", "High", "New", "Late"]];
const NEW = [
  { o: "05", v: ["8 km", "Clear", "Low", "Experienced"], pass: [true, true, true, true], res: "On Time" },
  { o: "06", v: ["18 km", "Rainy", "High", "New"], pass: [false, false, false, false], res: "Late" },
];
const CN = ["Distance", "Weather", "Traffic", "Partner"];
const RULE = ["10 km or less", "Clear", "Low", "Experienced"];

function Apply({ ctx }: { ctx: StepCtx }) {
  const [part, setPart] = useState<1 | 2>(1);
  const [order] = useState(() => shuffle(D1.map((_, i) => i)));
  const [row, setRow] = useState<Record<string, number>>({});
  const [ck, setCk] = useState<Record<string, boolean>>({});
  const [fs, setFs] = useState<Record<number, string>>({});
  const { later } = useLater();
  useEffect(() => { ctx.say("<b>Exercise D</b>: think and apply! The AI Club wants to build a <b>fake news detector</b>. Fill each stage of the table. Three chips are bad ideas.", "happy"); }, []);

  const dropD1 = (i: number) => (z: HTMLElement) => {
    const r = z.dataset.r;
    if (!r) return false;
    const c = D1[i]!;
    if (c.why) { wrong(ctx, z, c.why); return false; }
    if (c.r !== r) { wrong(ctx, z, `This chip is about ${ROWS.find((x) => x.k === c.r)!.d}. Which stage does that?`); return false; }
    const nr = { ...row, [r]: i }; setRow(nr); SFX.click(); flash(z, "good");
    const left = 4 - Object.keys(nr).length;
    if (left) ctx.say(`Correct! ${left} ${left === 1 ? "row" : "rows"} left.`, "happy");
    else {
      ctx.say("D1 done! <b>Test AI tools</b> is the evaluation stage, and <b>Reflect and improve</b> is refinement and maintenance. Last question: <b>D2</b>.", "wow");
      later(() => {
        setPart(2);
        ctx.setTask("Exercise D2: stamp each check Passes or Fails, then the final status.");
        ctx.setHint("Compare each value with the pattern. An order is On Time only if it passes all 4 checks.");
        ctx.say("Last question, <b>D2</b>! Use the pattern from the past orders. For orders 05 and 06, stamp each check <b>Passes</b> or <b>Fails</b>, then stamp the <b>final status</b>.", "happy");
      }, 1800);
    }
    return true;
  };
  const stamp = (s: "pass" | "fail" | "On Time" | "Late") => (z: HTMLElement) => {
    const o = z.dataset.o;
    if (o === undefined) return false;
    const n = NEW[+o]!;
    if (z.dataset.j !== undefined) {
      const j = +z.dataset.j;
      if (s !== "pass" && s !== "fail") { wrong(ctx, z, "This box is one check. Stamp it <b>Passes</b> or <b>Fails</b>."); return false; }
      if ((s === "pass") !== n.pass[j]) { wrong(ctx, z, `Order ${n.o}: ${CN[j]!.toLowerCase()} is <b>${n.v[j]}</b>. The pattern needs <b>${RULE[j]}</b>. Does it pass?`); return false; }
      setCk((x) => ({ ...x, [`${o}.${j}`]: n.pass[j]! }));
    } else if (z.dataset.fs !== undefined) {
      if (s === "pass" || s === "fail") { wrong(ctx, z, "This box needs the final status: <b>On Time</b> or <b>Late</b>."); return false; }
      if (s !== n.res) { wrong(ctx, z, `An order is On Time only if it passes <b>all 4</b> checks. Look at order ${n.o}'s checks again.`); return false; }
      setFs((x) => ({ ...x, [+o]: s }));
    } else return false;
    SFX.click(); flash(z, "good");
    const left = 10 - (Object.keys(ck).length + Object.keys(fs).length + 1);
    if (left) ctx.say(`Right! ${left} ${left === 1 ? "box" : "boxes"} left.`, "happy");
    else { unpick(); ctx.done("Order 05 passes all 4 checks, so it will be <b>On Time</b>. Order 06 fails them all, so it will be <b>Late</b>. You finished every exercise of the chapter!"); }
    return true;
  };
  const used = Object.values(row);
  const all = Object.keys(ck).length + Object.keys(fs).length === 10;

  if (part === 1) return (
    <div className={css.d1}>
      <div className={css.dl}>
        <div className={css.ctxRow}><span className={css.ph}><Img name="h-news" alt="A news feed on a phone" /></span>
          <p><Newspaper size={20} /><span><b>D1.</b> The AI Club wants an AI system to <b>detect fake news</b> on the school's online notice board. Fill the table.</span></p></div>
        <div className={css.dt}>
          <div className={css.dh}>Stage</div><div className={css.dh}>Your answer</div>
          {ROWS.map((r) => {
            const got = row[r.k];
            return (
              <Fragment key={r.k}>
                <div className={css.dr}>{r.n}</div>
                <div className={`${css.dc} ${got !== undefined ? css.dcOk : ""}`} data-dz="" data-r={r.k} {...(got !== undefined ? { "data-dz-off": "" } : {})} {...zoneKeys}
                  aria-label={`Your answer: ${r.n}`}>{got !== undefined && <span className="fade-up">{D1[got]!.t}</span>}</div>
              </Fragment>
            );
          })}
        </div>
      </div>
      <div className={css.cp}>
        <h3>Chips</h3>
        <div className={css.cl}>
          {order.filter((i) => !used.includes(i)).map((i) => <Drag key={i} className={`${css.c} fade-up`} onDrop={dropD1(i)} label={`Chip: ${D1[i]!.t}`}>{D1[i]!.t}</Drag>)}
        </div>
        <How html="Drag a chip into a row, or click it, then click the row." />
      </div>
    </div>
  );

  return (
    <div className={`${css.d2} fade-up`}>
      <div className={css.dl}>
        <div className={css.ctxRow}><span className={css.ph}><Img name="h-delivery" alt="A delivery partner with a parcel" /></span>
          <p><Truck size={20} /><span><b>D2.</b> Kunal Bhaiya's online shopping company predicts if a delivery will be <b>on time</b> or <b>late</b>.</span></p></div>
        <div className={css.ot}>
          {["Order", "Distance", "Weather", "Traffic", "Partner", "Status"].map((h) => <div key={h} className={css.oh}>{h}</div>)}
          {OLD.map((r) => r.map((v, j) => <div key={`${r[0]}-${j}`} className={`${css.oc} ${j === 5 ? (v === "Late" ? css.late : css.ontime) : ""}`}>{j === 0 ? <b>{v}</b> : v}</div>))}
        </div>
        <div className={css.rule}><b>Pattern in the past orders: On Time only if ALL 4 are true</b>
          <span>Distance 10 km or less · Weather Clear · Traffic Low · Partner Experienced</span>
          <small>Order 03 is exactly 10 km and was on time, so the pattern means "10 km or less".</small></div>
      </div>
      <div className={css.dr2}>
        <div className={css.nt}>
          <div className={css.nh}>Order</div>{CN.map((c) => <div key={c} className={css.nh}>{c}</div>)}<div className={css.nh}>Final status</div>
          {NEW.map((n, o) => (
            <Fragment key={n.o}>
              <div className={css.no}><b>{n.o}</b></div>
              {n.v.map((v, j) => {
                const got = ck[`${o}.${j}`];
                return (
                  <div key={j} className={`${css.ck} ${got === true ? css.pass : got === false ? css.fail : ""}`} data-dz="" data-o={o} data-j={j}
                    {...(got !== undefined ? { "data-dz-off": "" } : {})} {...zoneKeys} aria-label={`Order ${n.o}, ${CN[j]} check`}>
                    <span>{v}</span>{got !== undefined && <em className="fade-up">{got ? <Check size={18} strokeWidth={3} /> : <X size={18} strokeWidth={3} />}</em>}
                  </div>
                );
              })}
              <div className={`${css.fs} ${fs[o] ? (fs[o] === "Late" ? css.late : css.ontime) : ""}`} data-dz="" data-o={o} data-fs=""
                {...(fs[o] ? { "data-dz-off": "" } : {})} {...zoneKeys} aria-label={`Order ${n.o}, final status`}>{fs[o] && <span className="fade-up">{fs[o]}</span>}</div>
            </Fragment>
          ))}
        </div>
        <div className={css.stamps}>
          <Drag sticky locked={all} className={`${css.st} ${css.stY}`} onDrop={stamp("pass")} label="Stamp: Passes"><Check size={20} strokeWidth={3} /> Passes</Drag>
          <Drag sticky locked={all} className={`${css.st} ${css.stN}`} onDrop={stamp("fail")} label="Stamp: Fails"><X size={20} strokeWidth={3} /> Fails</Drag>
          <Drag sticky locked={all} className={`${css.st} ${css.stOn}`} onDrop={stamp("On Time")} label="Stamp: On Time"><Stamp size={20} /> On Time</Drag>
          <Drag sticky locked={all} className={`${css.st} ${css.stLa}`} onDrop={stamp("Late")} label="Stamp: Late"><Stamp size={20} /> Late</Drag>
        </div>
        <How html="Click a stamp, then click each box it belongs in. The stamp stays in your hand until you pick another." />
      </div>
    </div>
  );
}

export const M11_STEPS: Step[] = [
  { title: "Fill the Notes", task: "Exercise A: drag the right words into the blanks. Some words are tricks!", View: Blanks,
    term: ["Exam tip", "Each blank has one right word. The tricks are the wrong options from the exam."],
    hint: "Read the whole sentence, then try the word that makes it true." },
  { title: "Build the Answers", task: "Questions C1 to C3: build each answer from 2 chips. Two chips are tricks.", View: Short,
    term: ["Short answer", "Two clear points make a full short answer."],
    hint: "Each question needs 2 chips that belong to it. Magic, speed and fixed-rule timers are wrong ideas." },
  { title: "Think and Apply", task: "Exercise D1: fill the fake news detector table. Three chips are tricks.", View: Apply,
    term: ["Apply the lifecycle", "Any AI project follows the same stages: define, collect data, test, improve."],
    hint: "Match each chip to what that stage does. Sharing posts fast, tiny data and testing on training data are bad ideas." },
];
