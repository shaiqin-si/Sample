/** Mission 3: AI or Automation. Same three steps as the sample:
 *  1. Fixed-Rule Wash: start the fixed program, it washes 3 vehicles (real photos change to "after"), then click the 4 problems on the photos.
 *  2. AI Car Wash: drag the 3 useful checks into the AI camera, then see what an AI car wash decides for each vehicle.
 *     This is the chapter's real-world example: it is shown as an example, not as an AI made by this lab.
 *  3. Do We Need AI?: pick a stamp, then stamp 9 photo cards: Automation is enough, or Needs AI. */
import { Camera, Check, Cog, Cpu, Droplets, Play, ScanSearch, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { flash, shake, shuffle } from "../../core/fx";
import { SFX } from "../../core/sound";
import { useLater } from "../../core/useLater";
import { Drag, unpick } from "../../ui/Drag";
import { How, Img, Rich } from "../../ui/bits";
import { zoneKeys } from "../../ui/zone";
import type { Step, StepCtx } from "../types";
import css from "./m3.module.css";

const wrong = (ctx: StepCtx, el: Element | null | undefined, html: string) => { shake(el); flash(el, "bad"); ctx.mistake(); ctx.say(html, "think"); };

/* ---------- Step 1: Fixed-Rule Wash ---------- */
const PROGRAM = ["The car enters the bay", "Sensor detects vehicle position", "Car moves forward on the conveyor", "Water sprays for a fixed time", "Soap is applied for a fixed time",
  "Brushes rotate at a set speed", "Rinse cycle runs", "Dryer turns on", "System stops when the car exits"];
type Spot = { s: string; name: string; x: number; y: number; w: number; h: number; prob?: string };
const VEH: { k: string; name: string; dirt: string; ratio: [number, number]; img: [string, string]; spots: Spot[] }[] = [
  { k: "car", name: "Anjali Ma'am's car", dirt: "a little dusty", ratio: [512, 244], img: ["prop-v-car-dirty", "prop-v-car-clean"], spots: [
    { s: "car-body", name: "Car body", x: 4, y: 2, w: 92, h: 58 },
    { s: "car-wheel", name: "Car wheels", x: 4, y: 60, w: 92, h: 40 },
  ] },
  { k: "van", name: "Raju Uncle's van", dirt: "sticky mud", ratio: [512, 270], img: ["prop-v-van-dirty", "prop-v-van-fixed"], spots: [
    { s: "van-body", name: "Van upper body", x: 2, y: 2, w: 96, h: 56 },
    { s: "van-mud", name: "Van wheels", x: 2, y: 58, w: 96, h: 42, prob: "Sticky mud is still on the van's wheels. It needed a <b>stronger, longer</b> scrub." },
  ] },
  { k: "bus", name: "The school bus", dirt: "very muddy", ratio: [512, 176], img: ["prop-v-bus-dirty", "prop-v-bus-fixed"], spots: [
    { s: "bus-roof", name: "Bus roof", x: 1, y: 0, w: 98, h: 17, prob: "Mud is still on the bus roof. A big bus needs <b>more</b> washing time." },
    { s: "bus-front", name: "Front half of the bus", x: 1, y: 17, w: 60, h: 83 },
    { s: "bus-back", name: "Back of the bus", x: 61, y: 17, w: 38, h: 83, prob: "Mud is still on the back of the bus. The fixed program did not wash longer for a bigger, dirtier vehicle." },
  ] },
];
const WASTE = "The car was only a little dusty, but it still got <b>120 litres of water</b> and a full cup of soap. Wasted!";

function Fixed({ ctx }: { ctx: StepCtx }) {
  const [phase, setPhase] = useState(0); // 0 ready, 1 washing, 2 inspect, 3 done
  const [lit, setLit] = useState(-1);
  const [cur, setCur] = useState(-1);
  const [washed, setWashed] = useState(0);
  const [got, setGot] = useState<string[]>([]);
  const { wait } = useLater();
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    ctx.say("The school has an <b>automatic car wash</b> next to the bus parking. It runs a <b>fixed program</b>. Press <b>Start the wash</b> and watch the steps light up for each vehicle.", "hello");
    return () => { alive.current = false; };
  }, []);

  const start = async () => {
    SFX.click(); setPhase(1);
    for (let v = 0; v < 3; v++) {
      setCur(v);
      for (let s = 0; s < 9; s++) { setLit(s); await wait(170); if (!alive.current) return; }
      setLit(-1); setCur(-1); setWashed(v + 1); SFX.click();
      await wait(250);
    }
    setPhase(2);
    ctx.setTask("Find the 4 problems: click every place where the fixed wash went wrong.");
    ctx.setHint("Look for leftover brown mud on the photos, and for water and soap used on a car that was only a little dusty.");
    ctx.say("Done! But look closely. Did every vehicle get what it needed? Click the <b>4 problems</b>: leftover mud, or water and soap that was wasted.", "think");
  };
  const hit = (s: string, prob: string | undefined, el: HTMLElement) => {
    if (phase !== 2 || got.includes(s)) return;
    if (!prob) { wrong(ctx, el.closest(`.${css.veh}`), "This part came out <b>clean</b>. Look for leftover brown mud, or water and soap that was wasted."); return; }
    SFX.click(); flash(el, "bad");
    const g = [...got, s];
    setGot(g);
    if (g.length < 4) ctx.say(`${prob} (${g.length} of 4)`, "think");
    else { setPhase(3); ctx.done("The machine did the <b>same thing</b> for every vehicle, big or small, dusty or muddy. It never thinks \"this one is really dirty\". No learning, no adapting, no deciding: that is <b>automation</b>, not AI."); }
  };

  return (
    <div className={css.fw}>
      <div className={css.prog}>
        <h3><Cog size={22} /> Car wash program</h3>
        <small>Fixed rules: the same for every vehicle</small>
        <ol>{PROGRAM.map((p, i) => <li key={p} className={lit === i ? css.lit : ""}><b>{i + 1}</b>{p}</li>)}</ol>
      </div>
      <div className={css.bay}>
        <div className={css.bar}>
          <button type="button" className={`btn btn-go ${phase === 0 ? "btn-pulse" : ""}`} disabled={phase !== 0} onClick={start}><Play size={18} /> Start the wash</button>
          <span><Rich html="Every vehicle gets: <b>10 minutes</b>, <b>120 litres</b> of water, <b>1 full cup</b> of soap." /></span>
        </div>
        <div className={css.vs}>
          {VEH.map((v, i) => {
            const after = washed > i;
            return (
              <div key={v.k} className={`${css.veh} ${cur === i ? css.washing : ""}`}>
                <div className={css.vn}><b>{v.name}</b><span>{after ? "After the fixed wash" : `Before: ${v.dirt}`}</span></div>
                <div className={css.varea}>
                  <div className={css.vbox} style={{ aspectRatio: `${v.ratio[0]} / ${v.ratio[1]}`, ["--r" as string]: v.ratio[0] / v.ratio[1] }}>
                    <Img name={after ? v.img[1] : v.img[0]} alt={v.name} fit="contain" />
                    {cur === i && <span className={css.spray} aria-hidden="true"><Droplets size={30} /></span>}
                    {phase >= 2 && v.spots.map((sp) => (
                      <button key={sp.s} type="button" className={`${css.spot} ${got.includes(sp.s) ? css.spotBad : ""}`} style={{ left: `${sp.x}%`, top: `${sp.y}%`, width: `${sp.w}%`, height: `${sp.h}%` }}
                        onClick={(e) => hit(sp.s, sp.prob, e.currentTarget)} aria-label={sp.name} />
                    ))}
                  </div>
                </div>
                {v.k === "car" && phase >= 2 && (
                  <button type="button" className={`${css.waste} ${got.includes("waste") ? css.wasteBad : ""}`} onClick={(e) => hit("waste", WASTE, e.currentTarget)} aria-label="Water and soap used on the car">
                    <Droplets size={16} /> Used: 120 L water + full soap
                  </button>
                )}
                <div className={css.res}>
                  {v.spots.filter((sp) => got.includes(sp.s)).map((sp) => <span key={sp.s} className={`${css.tagBad} fade-up`}><X size={14} strokeWidth={3} /> Mud left</span>)}
                  {v.k === "car" && got.includes("waste") && <span className={`${css.tagBad} fade-up`}><X size={14} strokeWidth={3} /> Water wasted</span>}
                </div>
              </div>
            );
          })}
        </div>
        <How html={phase < 2 ? "Press Start the wash." : "Click each problem on the photos: leftover mud, or wasted water and soap."} />
      </div>
    </div>
  );
}

/* ---------- Step 2: AI Car Wash ---------- */
const IN = [
  { k: "size", t: "Car size", ok: true },
  { k: "level", t: "Dirt level", ok: true },
  { k: "type", t: "Type of dirt", ok: true },
  { k: "colour", t: "Car colour", why: "A red car and a white car get dirty the same way. <b>Colour</b> does not change how much washing is needed." },
  { k: "plate", t: "Number plate", why: "The number plate tells us whose car it is, not <b>how dirty</b> it is." },
  { k: "driver", t: "Driver's name", why: "The driver's name does not change the washing. The camera must look at the <b>car itself</b>." },
  { k: "song", t: "Song on the radio", why: "Music does not make a car cleaner! The camera must check things that change <b>how much washing</b> a car needs." },
];
const DEC = [
  { v: "Anjali Ma'am's car", img: ["prop-v-car-dirty", "prop-v-car-clean"], sees: "small, light dust", spray: "3 min", soap: "a little", brush: "gentle", water: "40 L" },
  { v: "Raju Uncle's van", img: ["prop-v-van-dirty", "prop-v-van-clean"], sees: "medium, sticky mud", spray: "8 min", soap: "more", brush: "strong", water: "110 L" },
  { v: "The school bus", img: ["prop-v-bus-dirty", "prop-v-bus-clean"], sees: "big, heavy mud", spray: "12 min", soap: "lots", brush: "strong", water: "200 L" },
];

function AIWash({ ctx }: { ctx: StepCtx }) {
  const [cards] = useState(() => shuffle(IN));
  const [slots, setSlots] = useState<string[]>([]);
  const [phase, setPhase] = useState(0); // 0 fill, 1 ready, 2 scanning, 3 done
  const [rows, setRows] = useState(0);
  const { wait } = useLater();
  useEffect(() => { ctx.say("Now let us look at an <b>AI car wash</b>. Its camera scans each vehicle. Drag in the <b>3 things</b> it must check to decide how to wash. Some cards are useless!", "hello"); }, []);

  const drop = (x: (typeof IN)[number]) => (z: HTMLElement) => {
    if (z.dataset.k !== "cam") return false;
    if (!x.ok) { wrong(ctx, z, x.why!); return false; }
    SFX.click(); flash(z, "good");
    const s = [...slots, x.k];
    setSlots(s);
    if (s.length < 3) ctx.say(`Yes! <b>${x.t}</b> changes how much washing is needed. ${3 - s.length} more.`, "happy");
    else {
      setPhase(1);
      ctx.setTask("Press Scan and wash. See what the AI car wash decides for each vehicle.");
      ctx.setHint("Press <b>Scan and wash</b> on the camera card.");
      ctx.say("The camera knows what to look at. Press <b>Scan and wash</b>!", "wow");
    }
    return true;
  };
  const scan = async () => {
    SFX.click(); setPhase(2);
    for (let r = 1; r <= 3; r++) { await wait(450); setRows(r); SFX.click(); }
    await wait(400);
    setPhase(3);
    ctx.done("The AI car wash <b>detects</b> size, dirt level and type of dirt, then <b>decides</b> the spray time, soap and brush speed for each one. It adapts. Fixed rules cannot do that.");
  };

  return (
    <div className={css.aw}>
      <div className={`${css.cam} ${phase === 0 ? "" : css.camFull}`} data-dz="" data-k="cam" {...(phase > 0 ? { "data-dz-off": "" } : {})} {...zoneKeys} aria-label="AI camera: drop a check here">
        <span className={css.camPic}><Img name="s-aicam" alt="An AI camera over a car wash" /></span>
        <div className={css.camH}><Camera size={22} /><div><h3>AI camera</h3><small>What should I check on each vehicle?</small></div></div>
        <div className={css.slots}>
          {[0, 1, 2].map((i) => {
            const x = IN.find((c) => c.k === slots[i]);
            return <div key={i} className={`${css.sl} ${x ? css.slOk : ""}`}>{x ? <><Check size={16} strokeWidth={3} /> {x.t}</> : `Check ${i + 1}`}</div>;
          })}
        </div>
        <button type="button" className={`btn btn-go ${phase === 1 ? "btn-pulse" : ""}`} disabled={phase !== 1} onClick={scan}><ScanSearch size={18} /> Scan and wash</button>
      </div>
      <div className={css.right}>
        {phase < 2 ? <>
          <h3>Things the camera could check</h3>
          <div className={css.ins}>
            {cards.map((x) => slots.includes(x.k) ? <span key={x.k} className={css.gone} /> : (
              <Drag key={x.k} className={css.inc} onDrop={drop(x)} label={`Check: ${x.t}`}>{x.t}</Drag>
            ))}
          </div>
          <How html="Drag a card onto the AI camera, or click the card, then click the camera." />
        </> : <>
          <h3>What an AI car wash decides <small>(the chapter's example)</small></h3>
          <div className={css.dec}>
            <div className={`${css.dr} ${css.dh}`}><span>Vehicle</span><span>Camera sees</span><span>Spray</span><span>Soap</span><span>Brush</span><span>Result</span></div>
            {DEC.map((d, i) => (
              <div key={d.v} className={`${css.dr} ${rows > i ? css.on : ""}`}>
                <span className={css.dv}><span className={css.dimg}><Img name={(rows > i ? d.img[1] : d.img[0])!} alt="" fit="contain" /></span><b>{d.v}</b></span>
                <span>{d.sees}</span><span>{d.spray}</span><span>{d.soap}</span><span>{d.brush}</span>
                <span className={css.ok}>{rows > i ? `Clean, ${d.water}` : "…"}</span>
              </div>
            ))}
          </div>
          <div className={css.cmp}>
            <div><Cog size={20} /><span><b>Fixed rules</b>2 of 3 still muddy, water wasted</span></div>
            <div className={css.cmpAi}><Cpu size={20} /><span><b>AI car wash</b>3 of 3 clean, no waste</span></div>
          </div>
        </>}
      </div>
    </div>
  );
}

/* ---------- Step 3: Do We Need AI? ---------- */
type A = "A" | "I";
const CARDS: { a: A; img: string; t: string; h: string }[] = [
  { a: "A", img: "k-timer", t: "Traffic lights change every 30 seconds, no matter how many cars are waiting.", h: "Read the clue: \"every 30 seconds, no matter how many cars\". A fixed timer that never changes is <b>automation</b>." },
  { a: "I", img: "k-density", t: "Traffic lights give a longer green light to the road with more cars.", h: "It must check traffic density and <b>decide</b> how long to stay green. Fixed rules cannot do that: it <b>needs AI</b>." },
  { a: "A", img: "k-rainspray", t: "The garden sprinkler waters plants at 7 AM every day, even when it rains.", h: "\"At 7 AM every day, even when it rains\" is a <b>fixed rule</b>. A timer is enough: <b>automation</b>." },
  { a: "I", img: "k-soil", t: "The sprinkler checks soil moisture and the weather forecast, then decides to water.", h: "It studies soil moisture and weather and <b>predicts</b> when plants need water (predictive analytics). That <b>needs AI</b>." },
  { a: "A", img: "k-bell", t: "The school bell rings at 8:00 AM every day.", h: "The bell rings at the same time every day. A simple timer does this: <b>automation</b> is enough." },
  { a: "I", img: "k-washcam", t: "Car wash cameras check car size and dirt, then choose the wash time.", h: "The cameras must <b>detect</b> size and dirt, then <b>decide</b> the wash time. That <b>needs AI</b>." },
  { a: "A", img: "k-streetlight", t: "Street lights switch on at 6:30 PM every evening.", h: "Switching on at 6:30 PM every evening is a <b>fixed rule</b>. <b>Automation</b> is enough." },
  { a: "I", img: "k-shopapp", t: "Raju Uncle's shop app suggests items you may need, from what you bought before.", h: "To suggest items, the app must <b>learn</b> from what you bought before. That <b>needs AI</b>." },
  { a: "I", img: "k-project", t: "Our project: predict which students may score above 75%, by learning from past students' data.", h: "Predicting by <b>learning from past data</b> cannot be done with fixed rules. It <b>needs AI</b>." },
];

function Stamps({ ctx }: { ctx: StepCtx }) {
  const [order] = useState(() => shuffle(CARDS.map((_, i) => i)));
  const [done, setDone] = useState<Record<number, A>>({});
  useEffect(() => {
    ctx.say("Stage 1 asks: <b>is AI really needed?</b> Read each system. Stamp it <b>Automation is enough</b> if fixed rules do the job, or <b>Needs AI</b> if it must learn, adapt or decide.", "hello");
    return () => unpick();
  }, []);

  const stamp = (a: A) => (z: HTMLElement) => {
    const i = z.dataset.i === undefined ? NaN : Number(z.dataset.i);
    if (Number.isNaN(i) || done[i]) return false;
    const c = CARDS[i]!;
    if (a !== c.a) { wrong(ctx, z, c.h); return false; }
    SFX.click(); flash(z, "good");
    const d = { ...done, [i]: a };
    setDone(d);
    const n = Object.keys(d).length;
    if (n < CARDS.length) ctx.say(`Right! ${c.h} (${n} of ${CARDS.length})`, "happy");
    else { unpick(); ctx.done("Before building anything, ask: <b>does this problem really need AI?</b> Fixed rules = automation. Learning from data, adapting and deciding = AI. That is how we <b>define the problem</b>."); }
    return true;
  };

  return (
    <div className={css.sw}>
      <div className={css.tools}>
        <h3>Stamps</h3>
        <Drag sticky className={`${css.stamp} ${css.stA}`} onDrop={stamp("A")} label="Stamp: Automation is enough"><Cog size={30} /><span>Automation is enough</span></Drag>
        <Drag sticky className={`${css.stamp} ${css.stI}`} onDrop={stamp("I")} label="Stamp: Needs AI"><Cpu size={30} /><span>Needs AI</span></Drag>
        <How html="Click a stamp, then click each card. Or drag the stamp onto a card." />
      </div>
      <div className={css.cards}>
        {order.map((i) => {
          const c = CARDS[i]!, d = done[i];
          return (
            <div key={i} className={`${css.card} ${d ? (d === "I" ? css.isAi : css.isAuto) : ""}`} data-dz="" data-i={i} {...(d ? { "data-dz-off": "" } : {})} {...zoneKeys}
              aria-label={`System: ${c.t}`}>
              <span className={css.cpic}><Img name={c.img} alt="" /></span>
              <p>{c.t}</p>
              {d && <span className={`${css.mark} fade-up`}>{d === "I" ? <><Cpu size={14} /> Needs AI</> : <><Cog size={14} /> Automation</>}</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export const M3_STEPS: Step[] = [
  { title: "Fixed-Rule Wash", task: "Press Start and watch the fixed program wash 3 vehicles.", View: Fixed,
    term: ["Automation", "A machine follows fixed rules set up ahead of time. It does not learn, adapt or decide."],
    hint: "Press <b>Start the wash</b> and watch the program." },
  { title: "AI Car Wash", task: "Drag the 3 things the AI camera must check into its slots.", View: AIWash,
    term: ["AI-based system", "It detects what is in front of it, then decides what to do for each case. It adapts."],
    hint: "Which things change <b>how much washing</b> a vehicle needs? Its colour, plate, driver or radio do not." },
  { title: "Do We Need AI?", task: "Pick a stamp, then stamp every card: Automation is enough, or Needs AI.", View: Stamps,
    term: ["Define the problem", "Stage 1: decide the goal and whether AI is really needed. Sometimes automation is enough."],
    hint: "Fixed time or fixed rule, whatever happens = <b>Automation</b>. Must check, learn, predict or decide = <b>Needs AI</b>." },
];
