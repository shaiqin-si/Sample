/** Mission 5: Clean the Data. Same three steps as the sample:
 *  1. Spot the Mess: pick a brush (Missing, Duplicate, Incorrect, Irrelevant) and paint the 6 problems in the raw sheet.
 *  2. Cleaning Bench: drop each cleaning or formatting tool on the problem it fixes, then Arrange neatly.
 *  3. Label It: stamp each clean row Above 75% or Below 75%. Then Garbage In, Garbage Out: the real Score Predictor
 *     (src/learn/rules.ts) is trained on the raw sheet and on the clean sheet, and both are tested on 4 new students. */
import { Brush, Check, Cog, Eraser, Stamp, X } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { flash, shake } from "../../core/fx";
import { SFX } from "../../core/sound";
import { useLater } from "../../core/useLater";
import { GIGO_TEST, RAW_ROWS, RAW_SHEET, TRAIN10 } from "../../learn/data";
import { predict, ruleText, train } from "../../learn/rules";
import { Drag, unpick } from "../../ui/Drag";
import { How, Img, Rich } from "../../ui/bits";
import { zoneKeys } from "../../ui/zone";
import type { Step, StepCtx } from "../types";
import css from "./m5.module.css";

const wrong = (ctx: StepCtx, el: Element | null | undefined, html: string) => { shake(el); flash(el, "bad"); ctx.mistake(); ctx.say(html, "think"); };

/* ---------- the raw sheet, shared by steps 1 and 2 ---------- */
type Raw = (typeof RAW_SHEET)[number];
type K = "s" | "att" | "study" | "test" | "part" | "shoe" | "fin";
type P = "miss" | "dup" | "inc" | "irr";
const COLS: [K, string][] = [["s", "Student"], ["att", "Attendance"], ["study", "Study hours"], ["test", "Test marks"], ["part", "Takes part"], ["shoe", "Shoe size"], ["fin", "Final exam %"]];
const COL_NAME = Object.fromEntries(COLS) as Record<K, string>;
const PROB: Record<string, P> = { "5.study": "miss", "8.att": "miss", "4.att": "inc", "9.test": "inc" };
const FIX: Record<string, [string, string]> = { "5.study": ["1.5", "survey"], "8.att": ["65%", "register"], "4.att": ["95%", "register"], "9.test": ["81", "report card"] };
const TEXT: Record<string, string> = { "three hours": "3", "1 hours": "1", "2.5 hrs": "2.5" };
const WHY: Record<Exclude<P, "inc">, string> = {
  miss: "This cell is <b>empty</b>: the value was never recorded. That is a <b>missing value</b>.",
  dup: "Student 6 appears <b>twice</b> with exactly the same values. The extra copy is a <b>duplicate entry</b>.",
  irr: "Shoe size has nothing to do with exam marks. That is <b>irrelevant data</b>.",
};
const why = (p: P, v: string) => (p === "inc" ? `<b>${v}</b> is impossible! ${v.endsWith("%") ? "Nobody can attend more than 100% of days." : "A test is out of 100 marks."} That is <b>incorrect information</b>.` : WHY[p]);
const NAME: Record<P, string> = { miss: "Missing", dup: "Duplicate", inc: "Incorrect", irr: "Irrelevant" };
const NEED: Record<P, number> = { miss: 2, dup: 1, inc: 2, irr: 1 };
/** What is wrong with a cell (null = nothing). The header of Shoe size has id "h". */
const problem = (id: string, c: K): P | null => (c === "shoe" ? "irr" : id === "6a" || id === "6b" ? "dup" : PROB[`${id}.${c}`] ?? null);
const cellText = (r: Raw, c: K) => (c === "s" ? `Student ${r.s}` : r[c]);

/** The spreadsheet: a grid, every cell (and the Shoe size header) a drop zone while `zones` is on. */
function Sheet({ rows, cols, mark, off, zones, clean }: {
  rows: Raw[]; cols: [K, string][]; mark: (id: string, c: K) => string; off?: (id: string, c: K) => boolean; zones: boolean; clean?: boolean;
}) {
  const z = (id: string, c: K, label: string) => (zones ? { "data-dz": "", "data-id": id, "data-c": c, ...(off?.(id, c) ? { "data-dz-off": "" } : {}), ...zoneKeys, "aria-label": label } : {});
  return (
    <div className={`${css.sheet} ${clean ? css.clean : ""}`}
      style={{ gridTemplateColumns: cols.map(([k]) => (k === "s" ? "minmax(0, 1.2fr)" : "minmax(0, 1fr)")).join(" "), gridTemplateRows: `auto repeat(${rows.length}, minmax(0, 1fr))` }}>
      {cols.map(([k, n]) => <div key={k} className={`${css.sh} ${mark("h", k)}`} {...(k === "shoe" ? z("h", k, "Column: Shoe size") : {})}>{n}</div>)}
      {rows.map((r, i) => (
        <div key={r.id} className={css.rowFrag}>
          {cols.map(([k]) => {
            const v = cellText(r, k);
            return <div key={k} className={`${css.sc} ${k === "s" ? css.sName : ""} ${mark(r.id, k)}`} {...z(r.id, k, `Row ${i + 1}, ${k === "s" ? "Student" : COL_NAME[k]}: ${v || "empty"}`)}>{v}</div>;
          })}
        </div>
      ))}
    </div>
  );
}

/* ---------- Step 1: Spot the Mess ---------- */
function Paint({ ctx }: { ctx: StepCtx }) {
  const [paint, setPaint] = useState<Record<string, P>>({});
  const [got, setGot] = useState<Record<P, number>>({ miss: 0, dup: 0, inc: 0, irr: 0 });
  const live = useRef({ got, total: 0 });
  live.current.got = got;
  useEffect(() => {
    ctx.say("The school office sent the raw data of 10 past students. It is <b>messy</b>! Pick a brush and paint every problem: missing, duplicate, incorrect or irrelevant.", "hello");
    return () => unpick();
  }, []);

  const brush = (want: P) => (zone: HTMLElement) => {
    const id = zone.dataset.id!, c = zone.dataset.c as K | undefined;
    if (!c) return false;
    const p = problem(id, c), g = live.current.got;
    const v = id === "h" ? "Shoe size" : cellText(RAW_SHEET.find((r) => r.id === id)!, c).trim();
    if (!p || (p === "dup" && g.dup)) {
      if (TEXT[v]) wrong(ctx, zone, `"${v}" is the right value, just written in <b>words</b>. That is not one of the 4 problems; we will <b>format</b> it in the next step.`);
      else wrong(ctx, zone, `Nothing is wrong with <b>${v || "this cell"}</b>. It is a normal value.`);
      return false;
    }
    if (p !== want) { wrong(ctx, zone, `Not ${NAME[want].toLowerCase()}. ${why(p, v)}`); return false; }
    const keys = p === "dup" ? COLS.flatMap(([k]) => ["6a", "6b"].map((d) => `${d}.${k}`)) : p === "irr" ? ["h.shoe", ...RAW_SHEET.map((r) => `${r.id}.shoe`)] : [`${id}.${c}`];
    setPaint((x) => ({ ...x, ...Object.fromEntries(keys.map((k) => [k, p])) }));
    const ng = { ...g, [p]: g[p] + 1 };
    live.current.got = ng; setGot(ng);
    const total = ++live.current.total;
    SFX.click(); flash(zone, "good");
    if (total < 6) ctx.say(`${why(p, v)} (${total} of 6)`, "happy");
    else { unpick(); ctx.done("You found all 6 problems: 2 <b>missing values</b>, 1 <b>duplicate</b>, 2 pieces of <b>incorrect information</b> and 1 column of <b>irrelevant data</b>. Raw data is messy!"); }
    return true;
  };
  const allDone = Object.values(got).reduce((a, b) => a + b, 0) === 6;

  return (
    <div className={css.p5}>
      <div className={css.tools}>
        <h3>Brushes</h3>
        {(Object.keys(NAME) as P[]).map((k) => (
          <Drag key={k} sticky locked={allDone} className={`${css.brush} ${css[`b_${k}`]} ${got[k] === NEED[k] ? css.full : ""}`} onDrop={brush(k)} label={`Brush: ${NAME[k]}`}>
            <Brush size={22} /><span>{NAME[k]}</span><em>{got[k]}/{NEED[k]}</em>
          </Drag>
        ))}
        <How html="Click a brush, then click each problem. Or drag the brush onto it." />
      </div>
      <div className={css.wrap}>
        <Sheet rows={RAW_SHEET} cols={COLS} zones mark={(id, c) => (paint[`${id}.${c}`] ? css[`pt_${paint[`${id}.${c}`]}`]! : "")} off={(id, c) => !!paint[`${id}.${c}`]} />
      </div>
    </div>
  );
}

/* ---------- Step 2: Cleaning Bench ---------- */
type T = "fill" | "fix" | "dup" | "irr" | "num" | "arr";
const TOOLS: { k: T; n: string; g: "Cleaning" | "Formatting" }[] = [
  { k: "fill", n: "Fill missing values", g: "Cleaning" }, { k: "fix", n: "Fix the error", g: "Cleaning" },
  { k: "dup", n: "Remove duplicate", g: "Cleaning" }, { k: "irr", n: "Remove irrelevant data", g: "Cleaning" },
  { k: "num", n: "Convert text to numbers", g: "Formatting" }, { k: "arr", n: "Arrange neatly", g: "Formatting" },
];
const USES: Record<Exclude<T, "arr">, number> = { fill: 2, fix: 2, dup: 1, irr: 1, num: 1 };
const COL_WORD: Partial<Record<K, string>> = { att: "attendance", study: "study hours", test: "test marks" };

function Bench({ ctx }: { ctx: StepCtx }) {
  const [rows, setRows] = useState<Raw[]>(() => RAW_SHEET.map((r) => ({ ...r })));
  const [fixed, setFixed] = useState<string[]>([]);
  const [gone, setGone] = useState({ dup: false, shoe: false, arranged: false });
  const [left, setLeft] = useState({ ...USES });
  const [log, setLog] = useState<string[]>([]);
  const live = useRef({ rows, fixed, left, jobs: 7 });
  live.current = { ...live.current, rows, fixed, left };
  useEffect(() => {
    ctx.say("Time to clean! Drag each tool onto a problem it fixes. <b>Data cleaning</b> tools fix the problems; <b>data formatting</b> tools make the data neat and usable.", "hello");
    return () => unpick();
  }, []);

  const tool = (t: T) => (z: HTMLElement) => {
    const id = z.dataset.id!, c = z.dataset.c as K | undefined;
    if (!c) return false;
    const L = live.current;
    if (t === "arr") {
      if (L.jobs > 1) return false;
      const clean = L.rows.map((r) => ({ ...r, id: r.id.replace("a", "") })).sort((a, b) => a.s - b.s);
      setRows(clean); setGone((g) => ({ ...g, arranged: true })); setLog((l) => [...l, "Sorted the rows: Student 1 to 10"]);
      unpick(); SFX.click(); L.jobs = 0;
      ctx.done("Clean and neat! No missing values, no duplicates, no errors, no useless columns, and every value is a number. Now this data is ready for the AI.");
      return true;
    }
    const p = problem(id, c), key = `${id}.${c}`, done = L.fixed.includes(key);
    const v = id === "h" ? "Shoe size" : cellText(L.rows.find((r) => r.id === id)!, c).trim();
    const ok = { fill: p === "miss" && !done, fix: p === "inc" && !done, dup: p === "dup" && id === "6b", irr: p === "irr", num: !!TEXT[v] }[t];
    if (!ok) {
      let h: string;
      if (t === "fill") h = v ? "This cell is not empty. <b>Fill missing values</b> is only for empty cells." : "That one is already filled.";
      else if (t === "fix") h = TEXT[v] ? `"${v}" is the right value written in words. Use <b>Convert text to numbers</b>.` : p === "miss" && !done ? "This cell is empty, not wrong. Use <b>Fill missing values</b>." : `Nothing is wrong with <b>${v}</b>.`;
      else if (t === "dup") h = id === "6a" ? "Keep this first copy of Student 6. Remove the <b>second</b> copy, lower down." : "This row is not repeated. Only remove the extra copy of <b>Student 6</b>.";
      else if (t === "irr") h = "This column helps us predict marks! Only remove data that is <b>not related</b> to the problem.";
      else h = "This cell is already a number. Look for values written in <b>words</b>, like \"three hours\".";
      wrong(ctx, z, h);
      return false;
    }
    let line: string;
    if (t === "fill" || t === "fix") {
      const [nv, src] = FIX[key]!;
      setRows((rs) => rs.map((r) => (r.id === id ? { ...r, [c]: nv } : r)));
      L.fixed = [...L.fixed, key]; setFixed(L.fixed);
      line = `Student ${id}, ${COL_WORD[c]}: ${t === "fill" ? "filled in" : "fixed to"} ${nv} (${src})`;
    } else if (t === "dup") {
      setRows((rs) => rs.filter((r) => r.id !== "6b")); setGone((g) => ({ ...g, dup: true }));
      line = "Removed the second copy of Student 6";
    } else if (t === "irr") {
      setGone((g) => ({ ...g, shoe: true }));
      line = "Removed the Shoe size column";
    } else {
      setRows((rs) => rs.map((r) => ({ ...r, study: TEXT[r.study] ?? r.study })));
      line = "Changed words into numbers: 3, 1, 2.5";
    }
    SFX.click(); flash(z, "good");
    setLog((l) => [...l, line]);
    L.left = { ...L.left, [t]: L.left[t] - 1 }; setLeft(L.left);
    L.jobs--;
    if (L.jobs === 1) {
      unpick();
      ctx.setTask("Last tool: drag Arrange neatly onto the sheet.");
      ctx.setHint("Drag <b>Arrange neatly</b> onto any cell of the sheet.");
      ctx.say("All problems fixed! Last job: <b>Arrange neatly</b>. Drag it onto the sheet to sort the rows.", "wow");
    } else ctx.say(`Done! ${L.jobs - 1} more fixes before we arrange the sheet.`, "happy");
    return true;
  };

  const cols = gone.shoe ? COLS.filter(([k]) => k !== "shoe") : COLS;
  const mark = (id: string, c: K) => {
    if (gone.arranged) return "";
    if (fixed.includes(`${id}.${c}`)) return css.fixed!;
    const p = id === "h" ? (c === "shoe" ? "irr" : null) : problem(id, c);
    if (!p || (p === "dup" && id === "6a")) return "";
    return css[`pt_${p}`]!;
  };
  const jobsLeft = Object.values(left).reduce((a, b) => a + b, 0);
  const toolEl = (t: (typeof TOOLS)[number]) => {
    const used = t.k !== "arr" && left[t.k] === 0, dis = (t.k === "arr" && jobsLeft > 0) || gone.arranged;
    return (
      <Drag key={t.k} sticky locked={used || dis} className={`${css.tool} ${used ? css.used : ""} ${dis && !used ? css.dis : ""}`} onDrop={tool(t.k)} label={`Tool: ${t.n}`}>
        {t.g === "Cleaning" ? <Eraser size={20} /> : <Cog size={20} />}<span>{t.n}</span>{used && <Check size={16} strokeWidth={3} />}
      </Drag>
    );
  };

  return (
    <div className={`${css.p5} ${css.p5b}`}>
      <div className={css.tools}>
        <h3>Data cleaning</h3>
        {TOOLS.filter((t) => t.g === "Cleaning").map(toolEl)}
        <h3>Data formatting</h3>
        {TOOLS.filter((t) => t.g === "Formatting").map(toolEl)}
        <How html="Click a tool, then click the problem it fixes. Or drag it there." />
      </div>
      <div className={css.wrap}>
        <Sheet rows={rows} cols={gone.arranged ? COLS.filter(([k]) => k !== "shoe") : cols} zones={!gone.arranged} mark={mark} off={(id, c) => fixed.includes(`${id}.${c}`)} clean={gone.arranged} />
      </div>
      <div className={css.log}>
        <h3>Cleaning log</h3>
        <ul>{log.map((l) => <li key={l} className="fade-up"><Check size={15} strokeWidth={3} /><span>{l}</span></li>)}</ul>
        {!log.length && <p className={css.empty}>Every fix you make is written here.</p>}
      </div>
    </div>
  );
}

/* ---------- Step 3: Label It, then Garbage In, Garbage Out ---------- */
const FIN = [84, 58, 77, 91, 66, 80, 70, 62, 86, 73];
const CLEAN = TRAIN10.map((r, i) => ({ s: i + 1, att: r.att!, study: r.study!, test: r.test!, part: r.part ? "Yes" : "No", fin: FIN[i]! }));
type Run = { marks: boolean[]; rule: string };

function Label({ ctx }: { ctx: StepCtx }) {
  const [lab, setLab] = useState<Record<number, "A" | "B">>({});
  const [phase, setPhase] = useState<"label" | "gigo">("label");
  const [raw, setRaw] = useState<Run | null>(null);
  const [cln, setCln] = useState<Run | null>(null);
  const live = useRef({ n: 0, raw: null as Run | null, cln: null as Run | null });
  const { later } = useLater();
  useEffect(() => {
    ctx.say("Last part of data preparation: <b>labelling</b>. Read each student's final exam marks and stamp the right category in the Label column.", "hello");
    return () => unpick();
  }, []);

  const stamp = (v: "A" | "B") => (z: HTMLElement) => {
    const s = Number(z.dataset.s);
    if (!s) return false;
    const r = CLEAN[s - 1]!, want = r.fin > 75 ? "A" : "B";
    if (v !== want) { wrong(ctx, z, `Student ${r.s}'s final exam was <b>${r.fin}%</b>. Is that above or below 75%?`); return false; }
    setLab((l) => ({ ...l, [s]: v })); SFX.click(); flash(z, "good");
    const n = ++live.current.n;
    if (n < 10) ctx.say(`Labelled! (${n} of 10)`, "happy");
    else {
      unpick(); setPhase("gigo");
      ctx.setTask("Train one model on the raw data and one on the clean data. Compare them.");
      ctx.setHint("Press <b>both</b> Train buttons, one after the other.");
      ctx.say("All 10 rows are labelled! Now a test: train one model on the messy <b>raw</b> data and one on your <b>clean</b> data. Press both buttons.", "wow");
    }
    return true;
  };

  const run = (which: "raw" | "cln") => {
    SFX.click();
    // the real Score Predictor: trained on the raw sheet (every column, read carelessly) or on the clean labelled rows
    const rule = which === "raw" ? train(RAW_ROWS, ["att", "study", "test", "part", "shoe"]) : train(TRAIN10, ["att", "study", "test", "part"]);
    const res: Run = { marks: GIGO_TEST.map((t) => predict(rule, t) === t.y), rule: ruleText(rule) };
    const right = res.marks.filter(Boolean).length;
    live.current[which] = res;
    (which === "raw" ? setRaw : setCln)(res);
    const { raw: a, cln: b } = live.current;
    if (a && b) {
      later(() => ctx.done(`Raw data: <b>${a.marks.filter(Boolean).length} of 4</b> right. Clean data: <b>${b.marks.filter(Boolean).length} of 4</b>! Bad data makes a bad AI, like a cake baked with salt instead of sugar. <b>Garbage In, Garbage Out.</b>`), 500);
    } else if (which === "raw") ctx.say(`The raw-data model got only <b>${right} of 4</b> right. From the messy sheet it learned a fake rule: ${res.rule}. Now try the other one.`, "sad");
    else ctx.say(`The clean-data model got <b>${right} of 4</b> new students right! Now try the other one.`, "happy");
  };

  const result = (r: Run | null, good: boolean): ReactNode => r && (
    <div className={`${css.res} ${good ? css.resGood : css.resBad} fade-up`}>
      <span className={css.cake}><Img name={good ? "g-cake-good" : "g-cake-bad"} alt={good ? "A well-baked cake" : "A burnt, sunken cake"} /></span>
      <div className={css.resBody}>
        <p className={css.rule}><small>It learned</small><Rich html={r.rule} /></p>
        <div className={css.kids}>{GIGO_TEST.map((t, i) => <span key={t.id} className={r.marks[i] ? css.y : css.n}>{t.id} {r.marks[i] ? <Check size={14} strokeWidth={3} /> : <X size={14} strokeWidth={3} />}</span>)}</div>
        <b>{r.marks.filter(Boolean).length} of 4 right</b>
      </div>
    </div>
  );

  return (
    <div className={css.lab}>
      <div className={css.wrap}>
        <div className={`${css.sheet} ${css.clean}`} style={{ gridTemplateColumns: "minmax(0, 1.2fr) repeat(5, minmax(0, 1fr)) minmax(0, 1.3fr)", gridTemplateRows: "auto repeat(10, minmax(0, 1fr))" }}>
          {["Student", "Attendance", "Study hours", "Test marks", "Takes part", "Final exam %", "Label"].map((h) => <div key={h} className={`${css.sh} ${h === "Label" ? css.labH : ""}`}>{h}</div>)}
          {CLEAN.map((r) => (
            <div key={r.s} className={css.rowFrag}>
              <div className={`${css.sc} ${css.sName}`}>Student {r.s}</div>
              <div className={css.sc}>{r.att}%</div><div className={css.sc}>{r.study}</div><div className={css.sc}>{r.test}</div><div className={css.sc}>{r.part}</div>
              <div className={`${css.sc} ${css.fin}`}>{r.fin}</div>
              <div className={`${css.sc} ${css.lc} ${lab[r.s] ? (lab[r.s] === "A" ? css.up : css.dn) : ""}`} data-dz="" data-s={r.s} {...(lab[r.s] ? { "data-dz-off": "" } : {})} {...zoneKeys}
                aria-label={`Label for Student ${r.s}`}>{lab[r.s] ? (lab[r.s] === "A" ? "Above 75%" : "Below 75%") : ""}</div>
            </div>
          ))}
        </div>
      </div>
      <div className={css.side}>
        {phase === "label" ? <>
          <h3>Label stamps</h3>
          <Drag sticky className={`${css.stamp} ${css.stUp}`} onDrop={stamp("A")} label="Stamp: Above 75%"><Stamp size={24} /><span>Above 75%</span></Drag>
          <Drag sticky className={`${css.stamp} ${css.stDn}`} onDrop={stamp("B")} label="Stamp: Below 75%"><Stamp size={24} /><span>Below 75%</span></Drag>
          <p className={css.info}><Rich html="<b>Labelling</b> gives each row its correct category, like <b>Spam / Not spam</b> or <b>Pass / Fail</b>. Ours: <b>Above 75%</b> or <b>Below 75%</b>." /></p>
          <How html="Click a stamp, then click each Label box. Or drag the stamp there." />
        </> : <>
          <h3>Garbage In, Garbage Out</h3>
          <p className={css.gp}>Train two models. Test both on 4 new students.</p>
          <div className={css.gb}>
            <button type="button" className="btn" disabled={!!raw} onClick={() => run("raw")}>Train on the RAW data</button>
            {result(raw, false)}
          </div>
          <div className={css.gb}>
            <button type="button" className="btn btn-go" disabled={!!cln} onClick={() => run("cln")}>Train on the CLEAN data</button>
            {result(cln, true)}
          </div>
        </>}
      </div>
    </div>
  );
}

export const M5_STEPS: Step[] = [
  { title: "Spot the Mess", task: "Pick a brush, then paint each problem in the raw data. Find all 6 problems.", View: Paint,
    term: ["Raw data", "Data as it was collected: often messy, with missing, repeated, wrong or useless values."],
    hint: "Look for empty cells, a student who appears twice, impossible numbers (over 100) and a column that has nothing to do with marks." },
  { title: "Cleaning Bench", task: "Drag each tool onto the problem it fixes. Use Arrange neatly last.", View: Bench,
    term: ["Data cleaning", "Removing errors and useless data, filling missing values and removing duplicates."],
    hint: "Fill goes on empty cells, Fix on impossible values, Remove duplicate on the second Student 6, Convert on values written in words." },
  { title: "Label It", task: "Stamp each student Above 75% or Below 75%, using their final exam marks.", View: Label,
    term: ["Data labelling", "Giving each row its correct category, like Above 75% or Below 75%."],
    hint: "Read the Final exam % in each row: more than 75 is Above 75%, otherwise Below 75%." },
];
