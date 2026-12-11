/** Mission 4: Collect Data. Same three steps as the sample:
 *  1. Sensor Lab: drag the temperature sensor into 3 cups, then the light sensor to 2 places; read the screen and type each value into the data log.
 *  2. Find the Source: sort 8 data cards into Sensors, Surveys, Websites, Historical records.
 *  3. Build the Dataset: put Anjali Ma'am's 18 notes into a 3-student table (3 useless notes go to Not needed), then PROCESS marks clues and the label. */
import { Check, Cog, Delete, NotebookPen, Tag, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { flash, shake, shuffle } from "../../core/fx";
import { SFX } from "../../core/sound";
import { useLater } from "../../core/useLater";
import { DeckSort, type SortBin } from "../../ui/DeckSort";
import { Drag } from "../../ui/Drag";
import { How, Img, Rich } from "../../ui/bits";
import { zoneKeys } from "../../ui/zone";
import type { Step, StepCtx } from "../types";
import css from "./m4.module.css";

const wrong = (ctx: StepCtx, el: Element | null | undefined, html: string) => { shake(el); flash(el, "bad"); ctx.mistake(); ctx.say(html, "think"); };

/* ---------- Step 1: Sensor Lab ---------- */
type Place = { k: string; n: string; s: "temp" | "light"; v: number; u: string; sig: string; bar: number };
const PL: Place[] = [
  { k: "ice", n: "Ice water", s: "temp", v: 4, u: "°C", sig: "0.04", bar: 6 },
  { k: "tap", n: "Tap water", s: "temp", v: 27, u: "°C", sig: "0.27", bar: 27 },
  { k: "chai", n: "Hot chai", s: "temp", v: 68, u: "°C", sig: "0.68", bar: 68 },
  { k: "win", n: "By the window", s: "light", v: 800, u: "lux", sig: "4.0", bar: 85 },
  { k: "cup", n: "Inside the cupboard", s: "light", v: 20, u: "lux", sig: "0.1", bar: 4 },
];
const KEYS = ["7", "8", "9", "del", "4", "5", "6", "0", "1", "2", "3", "."];

function Sensor({ ctx }: { ctx: StepCtx }) {
  const [kind, setKind] = useState<"temp" | "light">("temp");
  const [cur, setCur] = useState<Place | null>(null);
  const [typed, setTyped] = useState("");
  const [logged, setLogged] = useState<string[]>([]);
  const padRef = useRef<HTMLDivElement>(null);
  const { later } = useLater();
  useEffect(() => { ctx.say("Zoya is testing a <b>sensor</b> in the AI Club room. Drag the temperature sensor into a cup. Watch the screen, then type the reading into the data log.", "hello"); }, []);

  const place = (z: HTMLElement) => {
    const p = PL.find((x) => x.k === z.dataset.pl);
    if (!p || cur || logged.includes(p.k)) return false;
    SFX.click(); setCur(p); setTyped("");
    ctx.setTask(`Type the reading for "${p.n}" on the number pad, then press OK.`);
    ctx.setHint(`Read the big number on the sensor screen (${p.u}) and type it.`);
    ctx.say(`The sensor turned the ${p.s === "temp" ? "heat" : "light"} into an <b>electrical signal</b> of ${p.sig} V, and the screen shows <b>${p.v} ${p.u}</b>. Type this reading into the data log.`, "happy");
    return true;
  };
  const submit = (t: string) => {
    if (!cur || !t) return;
    if (parseFloat(t) !== cur.v) { wrong(ctx, padRef.current, `${t} is not right. Look at the sensor screen again: it shows <b>${cur.v} ${cur.u}</b>. Type that number.`); setTyped(""); return; }
    SFX.click();
    const l = [...logged, cur.k];
    setLogged(l); setCur(null); setTyped("");
    if (l.length === 3) {
      ctx.say("Hot chai gives a bigger signal than ice water. The sensor measures a <b>physical change</b> and turns it into data. Now try the <b>light sensor</b>.", "wow");
      later(() => { setKind("light"); ctx.setTask("Now put the light sensor by the window and inside the cupboard."); ctx.setHint("Drag the light sensor onto a place, read the screen, type the number."); }, 1500);
    } else if (l.length === 5) ctx.done("Your data log is full! A <b>sensor</b> measures physical changes like heat or light and converts them into an <b>electrical signal</b>. That is one way to collect data.");
    else { ctx.setTask("Put the sensor in the next place and read the screen."); ctx.say("Saved in the data log! Put the sensor somewhere else.", "happy"); }
  };
  const key = (k: string) => {
    if (!cur) return;
    SFX.click();
    if (k === "ok") return submit(typed);
    setTyped((t) => (k === "del" ? t.slice(0, -1) : t.length < 5 && !(k === "." && t.includes(".")) ? t + k : t));
  };
  // keyboard: digits, dot, Backspace, Enter
  const live = useRef({ cur, typed, submit });
  live.current = { cur, typed, submit };
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const { cur: c, typed: t, submit: s } = live.current;
      if (!c || (e.target as HTMLElement)?.closest("input, textarea")) return;
      if (/^[0-9.]$/.test(e.key)) { e.preventDefault(); setTyped((x) => (x.length < 5 && !(e.key === "." && x.includes(".")) ? x + e.key : x)); }
      else if (e.key === "Backspace") { e.preventDefault(); setTyped((x) => x.slice(0, -1)); }
      else if (e.key === "Enter" && !(e.target as HTMLElement)?.closest("button")) { e.preventDefault(); s(t); }
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, []);

  const temp = kind === "temp";
  return (
    <div className={css.sl}>
      <div className={css.bench}>
        <h3>{temp ? "Temperature sensor" : "Light sensor"}</h3>
        <Drag key={kind} className={css.probe} locked={!!cur} onDrop={place} label={temp ? "Temperature sensor" : "Light sensor"}>
          <span className={css.probePic}><Img name={temp ? "prop-tempsensor" : "prop-lightsensor"} alt="" fit="contain" /></span>
          <span>Drag me</span>
        </Drag>
        <div className={css.places} style={{ gridTemplateColumns: `repeat(${temp ? 3 : 2}, minmax(0, 1fr))` }}>
          {PL.filter((p) => p.s === kind).map((p) => {
            const done = logged.includes(p.k), inn = cur?.k === p.k;
            return (
              <div key={p.k} className={`${css.pl} ${inn ? css.in : ""} ${done ? css.plDone : ""}`} data-dz="" data-pl={p.k} {...(done || cur ? { "data-dz-off": "" } : {})} {...zoneKeys}
                aria-label={`Place: ${p.n}`}>
                <span className={css.plPic}><Img name={`pl-${p.k}`} alt="" /></span>
                <b>{done ? <><Check size={14} strokeWidth={3} /> {p.n}</> : p.n}</b>
              </div>
            );
          })}
        </div>
        <How html="Drag the sensor onto a place, or click it, then click the place." />
      </div>

      <div className={css.mid}>
        <div className={css.screen}>
          <small>{temp ? "Temperature sensor" : "Light sensor"}</small>
          <div className={css.read}>{cur ? `${cur.v} ${cur.u}` : "--"}</div>
          <div className={css.sig}><span>Electrical signal</span><b>{cur ? `${cur.sig} V` : "-- V"}</b></div>
          <div className={css.sbar}><i style={{ width: `${cur ? cur.bar : 0}%` }} /></div>
        </div>
        <div className={`${css.pad} ${cur ? "" : css.padOff}`} ref={padRef}>
          <div className={css.disp} aria-live="polite">{typed}</div>
          {KEYS.map((k) => (
            <button key={k} type="button" className={css.k} disabled={!cur} onClick={() => key(k)} aria-label={k === "del" ? "Delete" : `Key ${k}`}>{k === "del" ? <Delete size={18} /> : k}</button>
          ))}
          <button type="button" className={`${css.k} ${css.okk}`} disabled={!cur} onClick={() => key("ok")}>OK</button>
        </div>
        <How html="Type with the pad or the keyboard, then press OK or Enter." />
      </div>

      <div className={css.log}>
        <h3><NotebookPen size={22} /> Data log</h3>
        <div className={css.lt}>
          <div className={`${css.lr} ${css.lh}`}><span>Place</span><span>Reading</span></div>
          {PL.map((p) => (
            <div key={p.k} className={`${css.lr} ${cur?.k === p.k ? css.lrOn : ""} ${logged.includes(p.k) ? css.lrOk : ""}`}>
              <span>{p.n}</span><span>{logged.includes(p.k) ? `${p.v} ${p.u}` : "..."}</span>
            </div>
          ))}
        </div>
        {logged.length === 5 && <p className={`${css.note} fade-up`}><Rich html="All this data came from <b>sensors</b>." /></p>}
      </div>
    </div>
  );
}

/* ---------- Step 2: Find the Source ---------- */
const SRC: SortBin[] = [
  { bin: "s", title: "Sensors", sub: "Measure physical changes like heat or light", img: "src-sensor" },
  { bin: "u", title: "Surveys", sub: "Ask people questions", img: "src-survey" },
  { bin: "w", title: "Websites", sub: "Articles, social media, online pages", img: "src-web" },
  { bin: "h", title: "Historical records", sub: "Past data in files, reports, registers", img: "src-records" },
];
const SRC_HINT: Record<string, string> = {
  s: "This is a physical thing, like heat or light. A <b>device</b> can measure it for us.",
  u: "To know this, you have to <b>ask people</b>. That is a survey.",
  w: "This is written <b>online</b>: in articles, posts or websites.",
  h: "This is <b>old data</b> that is already kept in files, reports or registers.",
};
const SRC_CARDS = [
  { bin: "s", img: "c-roomtemp", text: "The temperature of the AI Club room, every hour" },
  { bin: "s", img: "c-garden", text: "How much sunlight reaches the school garden" },
  { bin: "u", img: "c-study", text: "How many hours Class 8 students study at home" },
  { bin: "u", img: "c-club", text: "Which after-school club students would like to join" },
  { bin: "w", img: "c-grapes", text: "What people write online about Nashik grapes" },
  { bin: "w", img: "c-rain", text: "News articles about rainfall in Maharashtra" },
  { bin: "h", img: "c-marks", text: "Exam marks of past students from 2019 to 2024" },
  { bin: "h", img: "c-register", text: "Old attendance registers in the school office" },
];

function Sources({ ctx }: { ctx: StepCtx }) {
  return (
    <DeckSort ctx={ctx} bins={SRC} cards={SRC_CARDS}
      intro="Where would you collect each kind of data? Drag each card to its <b>source</b>: Sensors, Surveys, Websites or Historical records."
      right={(_, b) => `Yes! That data comes from <b>${b.title.toLowerCase()}</b>.`}
      wrong={(c) => `Not that source. ${SRC_HINT[c.bin]}`}
      finish="Data can come from <b>sensors</b>, <b>surveys</b>, <b>websites</b> and <b>historical records</b>. We choose the source based on the problem."
      cardTag="Where would you collect this?" />
  );
}

/* ---------- Step 3: Build the Dataset ---------- */
const COL = [
  { k: "att", n: "Attendance", d: "attendance (how often the student came to school)", why: "<b>Attendance</b> shows whether regular attendees usually score better." },
  { k: "study", n: "Study hours", d: "study hours (how long the student studies each day)", why: "<b>Study hours</b> show if studying more helps improve marks." },
  { k: "test", n: "Test marks", d: "previous test marks", why: "<b>Previous test marks</b> show how the student did in earlier tests." },
  { k: "part", n: "Takes part in class", d: "participation in class (Yes or No)", why: "<b>Participation</b> shows whether active students are more likely to succeed." },
  { k: "res", n: "Final result", d: "the final exam result", why: "The <b>final result</b> is the answer we want to predict!" },
];
type Note = { i: number; r: number; c: string; v: string; t: string; why?: string; s?: string };
const NOTES: Note[] = ([
  [1, "att", "90%", "Student 1 came to school on 90% of days."], [1, "study", "3 hours", "Student 1 studies 3 hours a day at home."], [1, "test", "78", "Student 1 scored 78 in the last test."], [1, "part", "Yes", "Student 1 often answers in class: Yes."], [1, "res", "Above 75%", "Student 1's final exam: Above 75%."],
  [2, "att", "60%", "Student 2 came to school on 60% of days."], [2, "study", "1 hour", "Student 2 studies 1 hour a day at home."], [2, "test", "55", "Student 2 scored 55 in the last test."], [2, "part", "No", "Student 2 rarely speaks up in class: No."], [2, "res", "Below 75%", "Student 2's final exam: Below 75%."],
  [3, "att", "80%", "Student 3 came to school on 80% of days."], [3, "study", "2 hours", "Student 3 studies 2 hours a day at home."], [3, "test", "70", "Student 3 scored 70 in the last test."], [3, "part", "Yes", "Student 3 joins class discussions: Yes."], [3, "res", "Above 75%", "Student 3's final exam: Above 75%."],
  [1, "x", "", "Student 1's favourite colour is blue.", "Does a favourite colour change exam marks? No! This is <b>irrelevant data</b>. It goes to Not needed.", "Favourite colour"],
  [2, "x", "", "Student 2 takes bus number 7 to school.", "The bus number has nothing to do with marks. This is <b>irrelevant data</b>. It goes to Not needed.", "Bus number"],
  [3, "x", "", "Student 3 wears size 6 shoes.", "Shoe size cannot predict exam marks! This is <b>irrelevant data</b>. It goes to Not needed.", "Shoe size"],
] as [number, string, string, string, string?, string?][]).map(([r, c, v, t, why, s], i) => ({ i, r, c, v, t, why, s }));

function Dataset({ ctx }: { ctx: StepCtx }) {
  const [queue] = useState(() => shuffle(NOTES.map((n) => n.i)));
  const [used, setUsed] = useState<number[]>([]);
  const [phase, setPhase] = useState(0); // 0 fill, 1 ready, 2 processed
  useEffect(() => { ctx.say("The AI Club's project: <b>will a student score above 75%?</b> Anjali Ma'am found notes about 3 past students in the school records. Put each note into the table. Some notes are <b>useless</b>!", "hello"); }, []);
  const shown = queue.filter((i) => !used.includes(i)).slice(0, 6);
  const cell = (r: number, c: string) => NOTES.find((n) => n.r === r && n.c === c && used.includes(n.i));
  const junk = NOTES.filter((n) => n.c === "x" && used.includes(n.i));

  const drop = (n: Note) => (z: HTMLElement) => {
    if (z.dataset.k === "nn") {
      if (n.c !== "x") { wrong(ctx, z, `This note is useful! ${COL.find((c) => c.k === n.c)!.why} Find its box in the table.`); return false; }
    } else if (z.dataset.c) {
      if (n.c === "x") { wrong(ctx, z, n.why!); return false; }
      if (Number(z.dataset.r) !== n.r) { wrong(ctx, z, `Check the student number: this note is about <b>Student ${n.r}</b>.`); return false; }
      if (z.dataset.c !== n.c) { wrong(ctx, z, `This note tells us the ${COL.find((c) => c.k === n.c)!.d}, not the ${COL.find((c) => c.k === z.dataset.c)!.d}.`); return false; }
    } else return false;
    SFX.click(); flash(z, "good");
    const u = [...used, n.i];
    setUsed(u);
    const left = NOTES.length - u.length;
    if (left) ctx.say(`Good! ${left} notes left.`, "happy");
    else {
      setPhase(1);
      ctx.setTask("Press PROCESS to see what each column of your dataset is for.");
      ctx.setHint("Press the <b>PROCESS</b> button under the table.");
      ctx.say("The table is full and the useless notes are out. Press <b>PROCESS</b>!", "wow");
    }
    return true;
  };
  const process = () => {
    SFX.click(); setPhase(2);
    ctx.done("Now we have a dataset! The first 4 columns are <b>clues</b>. <b>Final result</b> is the <b>label</b>: the answer the AI will learn to predict. This step is called <b>data collection</b>.");
  };

  return (
    <div className={css.dw}>
      <div className={css.dl}>
        <div className={css.tab}>
          <div className={`${css.th} ${css.corner}`}>Past students</div>
          {COL.map((c) => (
            <div key={c.k} className={`${css.th} ${phase === 2 ? (c.k === "res" ? css.lab : css.clue) : ""}`}>
              <span>{c.n}</span>{phase === 2 && <em className="fade-up">{c.k === "res" ? <><Tag size={12} /> LABEL: what we predict</> : "Clue (input)"}</em>}
            </div>
          ))}
          {[1, 2, 3].map((r) => (
            <div key={r} className={css.rowFrag}>
              <div className={css.rh}>Student {r}</div>
              {COL.map((c) => {
                const got = cell(r, c.k);
                return (
                  <div key={c.k} className={`${css.cell} ${got ? css.cellOk : ""} ${phase === 2 && c.k === "res" ? css.cellLab : ""}`} data-dz="" data-r={r} data-c={c.k}
                    {...(got ? { "data-dz-off": "" } : {})} {...zoneKeys} aria-label={`Student ${r}, ${c.n}`}>
                    {got?.v}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        <div className={css.foot}>
          <div className={css.nn} data-dz="" data-k="nn" {...zoneKeys} aria-label="Not needed">
            <b><X size={18} strokeWidth={3} /> Not needed</b>
            <div className={css.nnl}>{junk.map((n) => <span key={n.i} className="fade-up">{n.s}</span>)}</div>
          </div>
          <button type="button" className={`btn btn-go btn-lg ${phase === 1 ? "btn-pulse" : ""}`} disabled={phase !== 1} onClick={process}><Cog size={20} /> PROCESS</button>
        </div>
      </div>
      <div className={css.pool}>
        {phase < 2 ? <>
          <div className={css.ph}><span className={css.face}><Img name="p-anjali" alt="" /></span><h3>Anjali Ma'am's notes</h3></div>
          <div className={css.notes}>
            {shown.map((i) => {
              const n = NOTES[i]!;
              return <Drag key={i} className={`${css.note2} fade-up`} onDrop={drop(n)} label={`Note: ${n.t}`}><NotebookPen size={18} /><span>{n.t}</span></Drag>;
            })}
          </div>
          <div className={css.cnt}>{NOTES.length - used.length} notes left</div>
          <How html="Drag a note into a box or onto Not needed, or click the note, then click where it goes." />
        </> : <>
          <h3>Why each column?</h3>
          <ul className={`${css.why} fade-up`}>{COL.map((c) => <li key={c.k}><Rich html={c.why} /></li>)}</ul>
        </>}
      </div>
    </div>
  );
}

export const M4_STEPS: Step[] = [
  { title: "Sensor Lab", task: "Put the sensor in each place, read the screen and type the value into the data log.", View: Sensor,
    term: ["Sensor", "A device that measures a physical change (heat, light) and turns it into an electrical signal."],
    hint: "Drag the sensor into a cup, then type the big number from the sensor screen." },
  { title: "Find the Source", task: "Drag each data card to the source you would collect it from.", View: Sources,
    term: ["Data sources", "Sensors, surveys, websites and historical records."],
    hint: "Measured by a device = Sensors. Asking people = Surveys. Online = Websites. Old files and registers = Historical records." },
  { title: "Build the Dataset", task: "Drag each note into the right box of the table. Useless notes go to Not needed.", View: Dataset,
    term: ["Data collection", "Gathering the right, relevant data from the right sources, including the answer we want to predict."],
    hint: "Check the student number and what the note is about. Colour, bus number and shoe size do not change exam marks." },
];
