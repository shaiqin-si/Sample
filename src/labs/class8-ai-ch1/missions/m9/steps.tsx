/** Mission 9: Deploy the Model. Same two steps as the sample:
 *  1. Graduation Day: drag the 3 true proof cards into the launch pad (2 are not proof), press Deploy. Then use the school app: drag each
 *     new student's useful details into the input box and press Predict. Model v2 is the real Score Predictor (src/learn/rules.ts),
 *     trained on the 18 clean students with all 4 clues; its accuracy on the proof card and both predictions come from that code.
 *  2. AI at Work Today: fill a 4 x 3 table (input, prediction, how it helps) for 4 real-life AI apps. 3 chips are tricks. */
import { BrainCircuit, FileCheck2, GraduationCap, Lightbulb, Lock, Rocket, Star } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { flash, shake, shuffle } from "../../core/fx";
import { SFX } from "../../core/sound";
import { useLater } from "../../core/useLater";
import { CLEAN18, NEW10 } from "../../learn/data";
import { accuracy, predict, train, type Row } from "../../learn/rules";
import { Drag } from "../../ui/Drag";
import { How, Img } from "../../ui/bits";
import { zoneKeys } from "../../ui/zone";
import type { Step, StepCtx } from "../types";
import css from "./m9.module.css";

const wrong = (ctx: StepCtx, el: Element | null | undefined, html: string) => { if (el) { shake(el); flash(el, "bad"); } ctx.mistake(); ctx.say(html, "think"); };

/* ---------- Step 1: Graduation Day ---------- */
type Proof = { k: string; t: string; why?: string };
const SLOT: Record<string, string> = { trained: "Trained", tested: "Tested", refined: "Refined" };
type Chip = { f: "att" | "study" | "test" | "part" | "x"; t: string; why?: string };
const STU: { id: string; name: string; img: string; row: Row; chips: Chip[] }[] = [
  { id: "K", name: "New student K (Class 8B)", img: "p-stuk", row: { att: 85, study: 3, test: 82, part: 1 }, chips: [
    { f: "att", t: "Attendance: 85%" }, { f: "study", t: "Study: 3 hours a day" }, { f: "test", t: "Test marks: 82" }, { f: "part", t: "Takes part: Yes" },
    { f: "x", t: "Photo", why: "The model never learned from photos. It only needs the 4 clues it was trained on." },
    { f: "x", t: "Home address", why: "A home address does not help predict marks, and it is private data. Keep it out!" },
    { f: "x", t: "Favourite colour", why: "Favourite colour is irrelevant. The model only uses its 4 clues." }] },
  { id: "L", name: "New student L (Class 8B)", img: "p-stul", row: { att: 68, study: 1, test: 59, part: 0 }, chips: [
    { f: "att", t: "Attendance: 68%" }, { f: "study", t: "Study: 1 hour a day" }, { f: "test", t: "Test marks: 59" }, { f: "part", t: "Takes part: No" },
    { f: "x", t: "Roll number", why: "A roll number is just an ID. It tells the model nothing about marks." },
    { f: "x", t: "Height", why: "Height has nothing to do with exam marks." }] },
];
const FIELDS: [Chip["f"], string][] = [["att", "Attendance"], ["study", "Study hours"], ["test", "Test marks"], ["part", "Takes part"]];
const HELP = { A: "Keep it up! A challenge worksheet", B: "Extra practice class and a study plan, so the teacher can help early" };

function Grad({ ctx }: { ctx: StepCtx }) {
  // model v2: the real Score Predictor, trained on the 18 clean students with all 4 clues
  const v2 = useMemo(() => train(CLEAN18, ["att", "study", "test", "part"]), []);
  const acc = accuracy(v2, NEW10) * 10;
  const [proofs] = useState<Proof[]>(() => shuffle([
    { k: "trained", t: `Trained on ${CLEAN18.length} clean past students` },
    { k: "tested", t: `Tested on 10 new students: ${acc}% accuracy` },
    { k: "refined", t: "Refined: more data, wrong rows removed, all 4 clues" },
    { k: "x1", t: "Tested on its own training data: 100%", why: "That is not a fair test: the model had already seen those answers. This proves nothing." },
    { k: "x2", t: "Model v1: 70% on new students", why: "70% is below the 80% target. That old version needed refining. Find proof about model v2." },
  ]));
  const [placed, setPlaced] = useState<Record<string, number>>({});
  const [deployed, setDeployed] = useState(false);
  const [app, setApp] = useState(false);
  const [s, setS] = useState(0);
  const [order, setOrder] = useState<number[]>(() => shuffle(STU[0]!.chips.map((_, i) => i)));
  const [inputs, setInputs] = useState<number[]>([]);
  const [out, setOut] = useState<{ y: boolean; help: string } | null>(null);
  const pad = useRef<HTMLDivElement>(null);
  const { later } = useLater();
  useEffect(() => { ctx.say("Before a model goes to work, it must prove it is ready. Drag the 3 <b>true proof cards</b> into the launch pad. Two cards are not real proof!", "hello"); }, []);

  const putProof = (i: number) => (z: HTMLElement) => {
    const k = z.dataset.slot;
    if (!k) return false;
    const P = proofs[i]!;
    if (P.why) { wrong(ctx, z, P.why); return false; }
    if (P.k !== k) { wrong(ctx, z, `This card proves the model was <b>${SLOT[P.k]!.toLowerCase()}</b>. Which slot needs that proof?`); return false; }
    const np = { ...placed, [k]: i }; setPlaced(np); SFX.click(); flash(z, "good");
    const n = Object.keys(np).length;
    if (n < 3) ctx.say(`Proof accepted: <b>${SLOT[P.k]}</b>. ${3 - n} more.`, "happy");
    else { ctx.setTask("Press Deploy to put the model to work in the school software."); ctx.setHint("Press the <b>Deploy</b> button."); ctx.say("Trained, tested and refined: model v2 is ready! Press <b>Deploy</b>.", "wow"); }
    return true;
  };
  const deploy = () => {
    setDeployed(true); SFX.click();
    ctx.say("It is <b>graduation day</b> for the AI! It has learned, passed its tests, and now it gets a job: <b>deployment</b> means putting the model to work in the real world.", "wow");
    later(() => {
      setApp(true);
      ctx.setTask(`Use the app: drag ${STU[0]!.name.split(" (")[0]}'s useful details into the input box.`);
      ctx.setHint("The model only needs the 4 clues it learned from: attendance, study hours, test marks and taking part.");
      ctx.say("The model is live in the school software! Be Anjali Ma'am: drag the student's details the model needs into the <b>input</b> box. Some details are useless or private!", "happy");
    }, 2200);
  };
  const st = STU[s]!;
  const putChip = (ci: number) => (z: HTMLElement) => {
    if (z.dataset.k !== "in") return false;
    const c = st.chips[ci]!;
    if (c.f === "x") { wrong(ctx, z, c.why!); return false; }
    const ni = [...inputs, ci]; setInputs(ni); SFX.click(); flash(z, "good");
    if (ni.length === 4) { ctx.setTask("Press Predict."); ctx.setHint("Press <b>Predict</b>."); ctx.say("All 4 inputs are in. Press <b>Predict</b>!", "happy"); }
    else ctx.say(`Input added. ${4 - ni.length} more.`, "happy");
    return true;
  };
  const predictNow = () => {
    SFX.click();
    const y = predict(v2, st.row);
    setOut({ y, help: `${HELP[y ? "A" : "B"]} for ${st.id}.` });
    if (s + 1 < STU.length) {
      ctx.say("The model took the <b>input</b>, made a <b>prediction</b>, and suggested how to <b>help</b>. Let us try one more student.", "happy");
      later(() => {
        setS(s + 1); setInputs([]); setOut(null); setOrder(shuffle(STU[s + 1]!.chips.map((_, i) => i)));
        ctx.setTask(`Use the app: drag ${STU[s + 1]!.name.split(" (")[0]}'s useful details into the input box.`);
      }, 2600);
    } else ctx.done("The model is now helping teachers for real: <b>input</b> in, <b>prediction</b> out, and a way to <b>help</b> the student early. That is what a deployed model does.");
  };
  const ready = Object.keys(placed).length === 3;

  return (
    <div className={css.grad}>
      <div className={css.pool}>
        {!app ? <>
          <h3>Proof cards</h3>
          {proofs.map((p, i) => (Object.values(placed).includes(i) ? null :
            <Drag key={p.k} className={`${css.pc} fade-up`} onDrop={putProof(i)} label={`Proof: ${p.t}`}><FileCheck2 size={20} /><span>{p.t}</span></Drag>))}
          <How html="Drag a proof card into its slot, or click it, then click the slot." />
        </> : <>
          <div className={css.who}><span className={css.face}><Img name={st.img} alt="" /></span><div><h3>{st.name}</h3><small>Anjali Ma'am's record card</small></div></div>
          <p className={css.sp}>Drag the details the model needs into the app.</p>
          <div className={css.chips}>
            {order.filter((ci) => !inputs.includes(ci)).map((ci) => (
              <Drag key={`${s}-${ci}`} className={`${css.chip} fade-up`} locked={!!out} onDrop={putChip(ci)} label={`Detail: ${st.chips[ci]!.t}`}>{st.chips[ci]!.t}</Drag>
            ))}
          </div>
          <How html="Drag a detail into the input box, or click it, then click the box." />
        </>}
      </div>

      <div ref={pad} className={`${css.pad} ${deployed ? css.grad2 : ""}`}>
        <div className={css.ph}><BrainCircuit size={44} /><div><h3>Model v2</h3><small>{deployed ? "Deployed!" : "Ready for graduation?"}</small></div>
          <span className={`${css.cap} ${deployed ? css.capOn : ""}`}><GraduationCap size={40} /></span></div>
        {Object.keys(SLOT).map((k) => {
          const got = placed[k];
          return (
            <div key={k} className={`${css.sl} ${got !== undefined ? css.slOk : ""}`} data-dz="" data-slot={k} {...(got !== undefined ? { "data-dz-off": "" } : {})} {...zoneKeys} aria-label={`Slot: ${SLOT[k]}`}>
              <b>{SLOT[k]}</b>
              <div className={css.sin}>{got !== undefined && <span className="fade-up">{proofs[got]!.t}</span>}</div>
            </div>
          );
        })}
        <button type="button" className={`btn btn-go btn-lg ${ready && !deployed ? "btn-pulse" : ""}`} disabled={!ready || deployed} onClick={deploy}><Rocket size={20} /> Deploy</button>
      </div>

      <div className={css.app}>
        <div className={css.bar}><i /><i /><i /><span>Green Valley School software</span></div>
        <div className={css.ab}>
          {!app ? <p className={css.wait}><Lock size={36} /><span>Waiting for a deployed model...</span></p> : <>
            <h3><BrainCircuit size={24} /> Score Predictor</h3>
            <div className={css.in} data-dz="" data-k="in" {...(inputs.length === 4 ? { "data-dz-off": "" } : {})} {...zoneKeys} aria-label="Input data">
              <small>Input data</small>
              {FIELDS.map(([f, name]) => {
                const ci = inputs.find((i) => st.chips[i]!.f === f);
                return <div key={f} className={`${css.f} ${ci !== undefined ? css.fOk : ""}`}><span>{name}</span><b>{ci !== undefined ? st.chips[ci]!.t.split(": ")[1] : ""}</b></div>;
              })}
            </div>
            <button type="button" className={`btn btn-go ${inputs.length === 4 && !out ? "btn-pulse" : ""}`} disabled={inputs.length < 4 || !!out} onClick={predictNow}><BrainCircuit size={18} /> Predict</button>
            {out && (
              <div className={`${css.r} ${out.y ? css.rA : css.rB} fade-up`}>
                <b>Prediction: {out.y ? "Above 75%" : "Below 75%"}</b>
                <span>{out.y ? <Star size={18} /> : <Lightbulb size={18} />} {out.help}</span>
              </div>
            )}
          </>}
        </div>
      </div>
    </div>
  );
}

/* ---------- Step 2: AI at Work Today ---------- */
const ROWS = [
  { k: "spam", n: "Spam detection in email apps", img: "h-spam" },
  { k: "shop", n: "Recommendations in shopping apps", img: "t-shop" },
  { k: "voice", n: "Voice assistant", img: "t-voice" },
  { k: "face", n: "Face unlock in smartphones", img: "f-faceunlock" },
];
const COLS = [
  { k: "in", n: "Input (what goes in)", d: "the <b>input</b>: what goes into the model" },
  { k: "pred", n: "Prediction", d: "the <b>prediction</b>: what the model works out" },
  { k: "help", n: "How it helps", d: "how it <b>helps</b> the user" },
];
const CHIPS: { r: string; c: string; t: string; why?: string }[] = [
  { r: "spam", c: "in", t: "The words and links in a new email" }, { r: "spam", c: "pred", t: "Spam or not spam" }, { r: "spam", c: "help", t: "Keeps suspicious links out of your inbox" },
  { r: "shop", c: "in", t: "Items you viewed and bought before" }, { r: "shop", c: "pred", t: "Products you may like" }, { r: "shop", c: "help", t: "Helps you find things quickly" },
  { r: "voice", c: "in", t: "Your voice" }, { r: "voice", c: "pred", t: "What you asked for, like a 6 PM reminder" }, { r: "voice", c: "help", t: "Does the task hands-free" },
  { r: "face", c: "in", t: "A camera picture of a face" }, { r: "face", c: "pred", t: "Is this the phone's owner?" }, { r: "face", c: "help", t: "Opens the phone only for its owner" },
  { r: "x", c: "", t: "The colour of your phone", why: "Phone colour tells the AI nothing about emails, shopping, voices or faces." },
  { r: "x", c: "", t: "Random guesses", why: "A deployed model predicts from what it <b>learned</b>, not by guessing." },
  { r: "x", c: "", t: "Shows the same thing to everyone", why: "That is not personal help. These AI apps <b>adapt</b> to each user." },
];

function Table({ ctx }: { ctx: StepCtx }) {
  const [order] = useState(() => shuffle(CHIPS.map((_, i) => i)));
  const [cell, setCell] = useState<Record<string, number>>({});
  const left = useRef(12);
  useEffect(() => { ctx.say("Deployed AI is all around us. For each app, drag in what goes <b>in</b>, what it <b>predicts</b>, and how it <b>helps</b>. Three chips are tricks!", "hello"); }, []);

  const drop = (i: number) => (z: HTMLElement) => {
    const r = z.dataset.r, c = z.dataset.c;
    if (!r || !c) return false;
    const ch = CHIPS[i]!;
    if (ch.r === "x") { wrong(ctx, z, ch.why!); return false; }
    if (ch.r !== r) { wrong(ctx, z, `This chip belongs to <b>${ROWS.find((x) => x.k === ch.r)!.n.toLowerCase()}</b>.`); return false; }
    if (ch.c !== c) { wrong(ctx, z, `Right app, wrong column. This chip is ${COLS.find((x) => x.k === ch.c)!.d}.`); return false; }
    setCell((x) => ({ ...x, [`${r}.${c}`]: i })); SFX.click(); flash(z, "good");
    if (--left.current) ctx.say(`Correct! ${left.current} boxes left.`, "happy");
    else ctx.done("Every deployed AI works the same way: it <b>takes input</b>, <b>makes a prediction</b> and <b>helps users</b>. Spam detectors check the words and <b>suspicious links</b> in each new email.");
    return true;
  };
  const used = Object.values(cell);

  return (
    <div className={css.tw}>
      <div className={css.tab}>
        <div className={css.c0} />
        {COLS.map((c) => <div key={c.k} className={css.hd}>{c.n}</div>)}
        {ROWS.map((r) => (
          <div key={r.k} className={css.rowFrag}>
            <div className={css.rh}><span className={css.rp}><Img name={r.img} alt="" /></span><span>{r.n}</span></div>
            {COLS.map((c) => {
              const got = cell[`${r.k}.${c.k}`];
              return (
                <div key={c.k} className={`${css.cell} ${got !== undefined ? css.cellOk : ""}`} data-dz="" data-r={r.k} data-c={c.k} {...(got !== undefined ? { "data-dz-off": "" } : {})}
                  {...zoneKeys} aria-label={`${r.n}, ${c.n}`}>{got !== undefined && <span className="fade-up">{CHIPS[got]!.t}</span>}</div>
              );
            })}
          </div>
        ))}
      </div>
      <div className={css.cp}>
        <h3>Chips</h3>
        <div className={css.cl}>
          {order.filter((i) => !used.includes(i)).map((i) => <Drag key={i} className={`${css.tc} fade-up`} onDrop={drop(i)} label={`Chip: ${CHIPS[i]!.t}`}>{CHIPS[i]!.t}</Drag>)}
        </div>
        <How html="Drag a chip into a box, or click it, then click the box." />
      </div>
    </div>
  );
}

export const M9_STEPS: Step[] = [
  { title: "Graduation Day", task: "Unlock the Deploy button: drag the 3 true proof cards into the launch pad.", View: Grad,
    term: ["Model deployment", "Putting a trained, tested and refined model to work in the real world."],
    hint: "Real proof is about model v2 and a fair test on new students. Training-data tests and old versions are not proof." },
  { title: "AI at Work Today", task: "Fill the table: what goes in, what the AI predicts, how it helps. 3 chips are tricks.", View: Table,
    term: ["Input, prediction, help", "A deployed model takes input data, makes a prediction and helps users."],
    hint: "Input is what the app reads. Prediction is what it works out. How it helps is what the user gets." },
];
