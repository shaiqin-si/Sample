/** Mission 2: The AI Project. Same two steps as the sample:
 *  1. Science Fair vs AI: drag 9 chips into a 3 x 3 table (goal / how / what you get) for a science fair project, a spam detector and a
 *     song recommender. 3 trick chips belong nowhere.
 *  2. Build the Lifecycle: drag the 6 stage cards into the ring in order, run the cycle (it loops back), then sort Zoya's 6 diary events
 *     onto the stages. */
import { BookOpen, Check, RefreshCcw, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { flash, shake, shuffle } from "../../core/fx";
import { SFX } from "../../core/sound";
import { useLater } from "../../core/useLater";
import { Drag, hasPicked } from "../../ui/Drag";
import { useDeck } from "../../ui/useDeck";
import { How, Img, Rich } from "../../ui/bits";
import { zoneKeys } from "../../ui/zone";
import type { Step, StepCtx } from "../types";
import css from "./m2.module.css";

const wrong = (ctx: StepCtx, el: Element | null | undefined, html: string) => { shake(el); flash(el, "bad"); ctx.mistake(); ctx.say(html, "think"); };

/* ---------- Step 1: Science Fair vs AI ---------- */
const COLS = [{ k: "sci", n: "Science fair project", img: "h-sci" }, { k: "spam", n: "AI project: spam detector", img: "h-spam" }, { k: "song", n: "AI project: song recommender", img: "h-song" }];
const ROWS = [{ k: "goal", n: "The goal", d: "the goal" }, { k: "how", n: "How it finds the answer", d: "how it finds the answer" }, { k: "get", n: "What you get", d: "what you get at the end" }];
type Chip = { id: number; c?: string; r?: string; t: string; why?: string };
const CH: Chip[] = [
  { c: "sci", r: "goal", t: "Will a plant grow better with sunlight?" },
  { c: "sci", r: "how", t: "Do an experiment with two plants" },
  { c: "sci", r: "get", t: "A conclusion about sunlight" },
  { c: "spam", r: "goal", t: "Identify spam emails" },
  { c: "spam", r: "how", t: "Learn patterns from past emails marked spam or not spam" },
  { c: "spam", r: "get", t: "A decision for each new email: spam or not spam" },
  { c: "song", r: "goal", t: "Recommend songs a listener may like" },
  { c: "song", r: "how", t: "Learn patterns from songs the listener played before" },
  { c: "song", r: "get", t: "A list of suggested songs" },
  { t: "Use AI just because it is cool", why: "That is not a clear goal. Every project needs a <b>specific goal</b>, like \"identify spam emails\"." },
  { t: "Guess and hope for the best", why: "Projects do not guess. A science project does an experiment; an AI project <b>learns from past data</b>." },
  { t: "Ask a magic box", why: "AI is not magic! An AI project is a <b>defined, step-by-step process</b> that learns from data." },
].map((c, id) => ({ ...c, id }));

function Table({ ctx }: { ctx: StepCtx }) {
  const [order] = useState(() => shuffle(CH));
  const [placed, setPlaced] = useState<Record<string, Chip>>({});
  useEffect(() => { ctx.say("Aarav did a science fair project last year. Is an AI project like that? Fill the table to compare. Careful: <b>3 chips</b> do not belong anywhere!", "hello"); }, []);
  const left = 9 - Object.keys(placed).length;

  const drop = (ch: Chip) => (z: HTMLElement) => {
    const c = z.dataset.c, r = z.dataset.r;
    if (!c || !r) return false;
    if (ch.why) { wrong(ctx, z, ch.why); return false; }
    if (ch.c !== c || ch.r !== r) {
      const col = COLS.find((x) => x.k === ch.c)!.n.replace("AI project: ", "the ").replace("Science fair project", "the science fair project");
      wrong(ctx, z, `"${ch.t}" is <b>${ROWS.find((x) => x.k === ch.r)!.d}</b> of <b>${col}</b>.`);
      return false;
    }
    SFX.click(); flash(z, "good");
    const p = { ...placed, [`${c}-${r}`]: ch };
    setPlaced(p);
    const n = 9 - Object.keys(p).length;
    if (n) ctx.say(`Correct! ${n} boxes left.`, "happy");
    else ctx.done("Both kinds of project start with a <b>clear, specific goal</b>. But an AI project does not experiment: it <b>learns from past data</b>, finds patterns, and then predicts or decides.");
    return true;
  };

  return (
    <div className={css.tw}>
      <div className={css.tab}>
        <div className={css.corner} />
        {COLS.map((c) => (
          <div key={c.k} className={css.chd}><span className={css.chPic}><Img name={c.img} alt="" /></span><span>{c.n}</span></div>
        ))}
        {ROWS.map((r) => (
          <div key={r.k} className={css.rowFrag}>
            <div className={css.rh}>{r.n}</div>
            {COLS.map((c) => {
              const got = placed[`${c.k}-${r.k}`];
              return (
                <div key={c.k} className={`${css.cell} ${got ? css.cellOk : ""}`} data-dz="" data-c={c.k} data-r={r.k} {...(got ? { "data-dz-off": "" } : {})} {...zoneKeys}
                  aria-label={`${r.n}, ${c.n}`}>
                  {got && <span className="fade-up"><Check size={15} strokeWidth={3} /> {got.t}</span>}
                </div>
              );
            })}
          </div>
        ))}
      </div>
      {left > 0 ? (
        <div className={css.pool}>
          {order.map((ch) => Object.values(placed).includes(ch) ? <span key={ch.id} className={css.gone} /> : (
            <Drag key={ch.id} className={css.chip} onDrop={drop(ch)} label={`Chip: ${ch.t}`}>{ch.t}</Drag>
          ))}
        </div>
      ) : (
        <div className={`${css.def} fade-up`}>
          <BookOpen size={30} />
          <p><Rich html="<b>An AI project</b> is a step-by-step process that solves a real-world problem by <b>learning from past data</b>: it is <b>trained</b> on old data, finds <b>patterns</b>, then makes <b>predictions or decisions</b>." /></p>
        </div>
      )}
      <How html="Drag a chip into a box of the table, or click the chip, then click the box." />
    </div>
  );
}

/* ---------- Step 2: Build the Lifecycle ---------- */
const STG = [
  { name: "Define the Problem", tag: "Identify goals", c: "#e8870e", why: "<b>Defining the problem</b> is the very first and most important stage. Everything else depends on it." },
  { name: "Data Collection & Preparation", tag: "Collect & clean data", c: "#22a06b", why: "We need data before any model can learn, but only <b>after</b> we know what the problem is." },
  { name: "Model Development & Training", tag: "Build & train AI model", c: "#3b6fd8", why: "A model can only be trained <b>after</b> the data has been collected and cleaned." },
  { name: "Model Evaluation & Refinement", tag: "Test & assess performance", c: "#7c5cdb", why: "We can only test a model <b>after</b> it has been trained." },
  { name: "Model Deployment", tag: "Deploy in real world", c: "#e0525e", why: "A model goes to work only <b>after</b> it is trained, tested and improved." },
  { name: "Monitoring & Maintenance", tag: "Track performance", c: "#0f9f9f", why: "Monitoring happens <b>after</b> the model is already working in the real world." },
];
/** Slot centres on the ring, in % of the ring box (clockwise from the top). */
const POS = [-90, -30, 30, 90, 150, 210].map((a) => [50 + 33 * Math.cos((a * Math.PI) / 180), 50 + 37 * Math.sin((a * Math.PI) / 180)] as const);
const EV = [
  { bin: "0", img: "d-ask", text: "Ma'am asks: do we really need AI to predict exam results, or will simple rules do?", h: "Ma'am is asking whether we even need AI. That question comes <b>before</b> anything else." },
  { bin: "1", img: "d-gather", text: "We gather past students' marks and attendance, then clean the mistakes.", h: "Gathering and cleaning information: which stage looks after the <b>data</b>?" },
  { bin: "2", img: "d-learn", text: "The model studies the past students and finds patterns.", h: "Here the model is <b>learning</b> patterns. Which stage builds and teaches the model?" },
  { bin: "3", img: "d-check", text: "We check the model on new students and count its right answers.", h: "Checking on <b>new</b> students and counting right answers means <b>testing</b> the model." },
  { bin: "4", img: "d-software", text: "The model is added to the school software for teachers to use.", h: "Now the model starts <b>working for real</b> teachers. Which stage puts it to work?" },
  { bin: "5", img: "d-term", text: "Every term, we check if the model is still accurate.", h: "Checking again and again <b>after</b> it is in use: which stage keeps watch?" },
];

function Ring({ ctx }: { ctx: StepCtx }) {
  const [cards] = useState(() => shuffle([0, 1, 2, 3, 4, 5]));
  const [filled, setFilled] = useState<number[]>([]);
  const [phase, setPhase] = useState(0); // 0 build, 1 ready to run, 2 running, 3 diary, 4 done
  const [lit, setLit] = useState(-1);
  const [loop, setLoop] = useState(false);
  const [evs, setEvs] = useState<Record<string, number>>({});
  const { later, wait } = useLater();
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    ctx.say("The AI project lifecycle has <b>6 stages</b>. Drag each stage card into its slot, in order: slot 1 is the first stage. If you are wrong, I will tell you why.", "hello");
    return () => { alive.current = false; };
  }, []);

  const deck = useDeck(EV, {
    later, mistake: ctx.mistake,
    onRight: (c) => { setEvs((e) => ({ ...e, [c.bin]: (e[c.bin] ?? 0) + 1 })); ctx.say(`Right! That happens in <b>${STG[+c.bin]!.name}</b>.`, "happy"); },
    onWrong: (c) => ctx.say(`Not that stage. ${c.h}`, "think"),
    onDone: () => { setPhase(4); ctx.done("You mapped the whole AI Club project onto the lifecycle! In the next missions you will play every one of these stages."); },
  });

  const dropStage = (i: number) => (z: HTMLElement) => {
    const s = z.dataset.bin === undefined ? NaN : Number(z.dataset.bin);
    if (Number.isNaN(s)) return false;
    if (i !== s) { wrong(ctx, z, `Not slot ${s + 1}. ${STG[i]!.why}`); return false; }
    SFX.click(); flash(z, "good");
    const f = [...filled, i];
    setFilled(f);
    if (f.length < 6) ctx.say(`Yes! Stage ${i + 1}: <b>${STG[i]!.name}</b>. Its job: ${STG[i]!.tag.toLowerCase()}.`, "happy");
    else {
      setPhase(1);
      ctx.setTask("Press Run the cycle. Watch where the arrow goes after stage 6.");
      ctx.setHint("Press <b>Run the cycle</b> in the middle of the ring.");
      ctx.say("All 6 stages are in order! Now press <b>Run the cycle</b>. Watch what happens after stage 6.", "wow");
    }
    return true;
  };

  const run = async () => {
    SFX.click(); setPhase(2);
    for (let lap = 0; lap < 2; lap++) {
      for (let k = 0; k < 6; k++) { setLit(k); await wait(320); if (!alive.current) return; }
      setLit(-1); setLoop(true); SFX.click(); await wait(520); setLoop(false);
    }
    setLoop(true); setPhase(3);
    ctx.setTask("Drag each diary event onto the lifecycle stage it belongs to.");
    ctx.setHint("Read the diary card, then ask: is this <b>before</b> the data, about the <b>data</b>, <b>learning</b>, <b>checking</b>, <b>going to work</b> or <b>keeping watch</b>?");
    ctx.say("Round and round! After monitoring, the cycle <b>loops back</b> to improve again. That is why it is called <b>iterative</b>. Now sort Zoya's diary: which stage is each event?", "wow");
  };

  const diary = phase >= 3;
  return (
    <div className={css.rw}>
      <div className={css.ring}>
        <svg className={css.rsvg} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <ellipse cx="50" cy="50" rx="33" ry="37" fill="none" vectorEffect="non-scaling-stroke" />
        </svg>
        <div className={`${css.loop} ${loop ? css.loopOn : ""}`} aria-hidden="true"><RefreshCcw size={18} /> loop</div>
        <div className={css.center}>
          <b>AI Project Lifecycle</b>
          {phase < 3 ? (
            <button type="button" className={`btn btn-go ${phase === 1 ? "btn-pulse" : ""}`} disabled={phase !== 1} onClick={run}><Play size={18} /> Run the cycle</button>
          ) : <span className={css.iter}><RefreshCcw size={16} /> Iterative: it goes round again</span>}
        </div>
        {POS.map(([x, y], i) => {
          const on = filled.includes(i), s = STG[i]!;
          const dzOff = (!diary && on) || phase === 1 || phase === 2 || phase === 4;
          return (
            <div key={i} className={`${css.slot} ${on ? css.fill : ""} ${lit === i ? css.lit : ""}`} style={{ left: `${x}%`, top: `${y}%`, ...(on ? { ["--c" as string]: s.c } : {}) }}
              data-dz="" data-bin={i} {...(dzOff ? { "data-dz-off": "" } : {})} {...zoneKeys}
              onClick={(e) => { if (diary && deck.card && !hasPicked()) deck.drop(e.currentTarget); }}
              aria-label={on ? `Stage ${i + 1}: ${s.name}` : `Slot ${i + 1}`}>
              <span className={css.sn}>{i + 1}</span>
              {on ? <span className={css.stx}><b>{s.name}</b><small>{s.tag}</small></span> : <span className={css.stx}><small>Stage {i + 1}</small></span>}
              {evs[i] ? <span className={css.ev}><Check size={13} strokeWidth={3} /></span> : null}
            </div>
          );
        })}
      </div>

      <div className={css.side}>
        {!diary ? <>
          <h3>Stage cards</h3>
          <div className={css.cards}>
            {cards.map((i) => filled.includes(i) ? <span key={i} className={css.gone} /> : (
              <Drag key={i} className={css.card} style={{ ["--c" as string]: STG[i]!.c }} onDrop={dropStage(i)} label={`Stage card: ${STG[i]!.name}`}>{STG[i]!.name}</Drag>
            ))}
          </div>
          <How html={phase === 0 ? "Drag a card into a slot, or click the card, then click the slot." : "Press Run the cycle."} />
        </> : <>
          <h3>Zoya's project diary</h3>
          <p className={css.proj}><Rich html="Our AI Club project: <b>Will a Class 8 student score above 75%?</b>" /></p>
          <div className={css.dstack}>
            {deck.card ? (
              <Drag key={deck.index} className={`${css.dcard} pop-in`} onDrop={deck.drop} label={`Diary: ${deck.card.text}`}>
                <span className={css.dpic}><Img name={deck.card.img} alt="" /></span>
                <p>{deck.card.text}</p>
              </Drag>
            ) : <div className={css.dDone}><Check size={20} strokeWidth={3} /> Diary sorted!</div>}
          </div>
          <div className={css.cnt}>{Math.min(deck.index + 1, deck.total)} of {deck.total}</div>
          <How html="Drag the diary card onto a stage, or click it, then click the stage." />
        </>}
      </div>
    </div>
  );
}

export const M2_STEPS: Step[] = [
  { title: "Science Fair vs AI", task: "Drag each chip into the right box of the table. Three chips are tricks!", View: Table,
    term: ["AI project", "A step-by-step process that solves a real problem by learning from past data."],
    hint: "Read the column (which project) and the row (goal, how, or what you get). A chip with no clear goal or no data is a trick." },
  { title: "Build the Lifecycle", task: "Drag the 6 stage cards into the cycle, in order, starting at slot 1.", View: Ring,
    term: ["AI project lifecycle", "The 6 stages of building, testing and improving an AI system. It goes round again: it is iterative."],
    hint: "First you must know the problem. Then the data, then training, testing, going to work, and keeping watch." },
];
