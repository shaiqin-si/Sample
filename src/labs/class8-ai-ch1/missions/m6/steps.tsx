/** Mission 6: Train the Model. Same two steps as the sample:
 *  1. Who Is Who: the book's classroom picture (a real photo). Drag 4 labels to the teacher, textbook, student and answer; 2 labels are tricks.
 *  2. Connect the Dots: plot the 10 past students on an attendance / study-hours chart, then move 2 lines until the green box holds
 *     only the Above 75% students. Then the real Score Predictor (src/learn/rules.ts) is trained on the same 10 students and its rule is shown. */
import { BrainCircuit, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, MessageCircle } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { flash, shake, shuffle } from "../../core/fx";
import { SFX } from "../../core/sound";
import { TRAIN10 } from "../../learn/data";
import { accuracy, ruleText, train } from "../../learn/rules";
import { Drag } from "../../ui/Drag";
import { How, Img, Rich } from "../../ui/bits";
import { zoneKeys } from "../../ui/zone";
import type { Step, StepCtx } from "../types";
import css from "./m6.module.css";

const wrong = (ctx: StepCtx, el: Element | null | undefined, html: string) => { if (el) { shake(el); flash(el, "bad"); } ctx.mistake(); ctx.say(html, "think"); };

/* ---------- Step 1: Who Is Who ---------- */
const SLOTS = [
  { k: "t", n: "The teacher is...", cls: "sT" },
  { k: "b", n: "The textbook is...", cls: "sB" },
  { k: "s", n: "The student is...", cls: "sS" },
  { k: "a", n: "Its answer is...", cls: "sA" },
] as const;
const LABELS = [
  { k: "t", t: "You, the AI builder", h: "You do the teaching: you choose and show the examples. Which person in the picture teaches?" },
  { k: "s", t: "The AI model", h: "The model is the one that <b>learns</b> from examples, like a student." },
  { k: "b", t: "The data", h: "The data is what the model learns <b>from</b>, like a textbook full of examples." },
  { k: "a", t: "A prediction", h: "A prediction is the model's <b>answer</b> to a new question." },
  { k: "x", t: "Magic", h: "AI is not magic! It learns from data, step by step." },
  { k: "x", t: "The computer screen", h: "A screen only shows things. It does not teach, learn or answer." },
];

function Roles({ ctx }: { ctx: StepCtx }) {
  const [order] = useState(() => shuffle(LABELS.map((_, i) => i)));
  const [placed, setPlaced] = useState<Record<string, number>>({});
  const n = useRef(0);
  useEffect(() => { ctx.say("Stage 3 builds the <b>AI model</b>. The book compares it to a classroom. Drag each label to the part of the picture it matches.", "hello"); }, []);

  const drop = (i: number) => (z: HTMLElement) => {
    const k = z.dataset.slot;
    if (!k) return false;
    const L = LABELS[i]!;
    if (L.k !== k) { wrong(ctx, z, L.h); return false; }
    setPlaced((p) => ({ ...p, [k]: i })); SFX.click(); flash(z, "good");
    if (++n.current < 4) ctx.say(`Yes! ${L.h}`, "happy");
    else ctx.done("The <b>AI model</b> is like a student and the <b>brain</b> of the system. You teach it with <b>data</b>, and then it answers new questions with <b>predictions</b>. Building this model is called <b>model development</b>.");
    return true;
  };
  const used = Object.values(placed);

  return (
    <div className={css.roles}>
      <div className={css.room}>
        <div className={css.varea}>
          <div className={css.vbox}>
            <Img name="r-class" alt="A classroom: a teacher at the board, an open textbook on the table, a student at a desk" />
            <div className={css.board}><small>Question</small>Will a new student score above 75%?</div>
            <div className={css.quote}><MessageCircle size={16} /> "Above 75%!"</div>
            {SLOTS.map((s) => {
              const got = placed[s.k];
              return (
                <div key={s.k} className={`${css.slot} ${css[s.cls]} ${got !== undefined ? css.slotOk : ""}`} data-dz="" data-slot={s.k} {...(got !== undefined ? { "data-dz-off": "" } : {})} {...zoneKeys}
                  aria-label={s.n}>
                  <small>{s.n}</small>
                  <div className={css.sin}>{got !== undefined && <span className="fade-up">{LABELS[got]!.t}</span>}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <div className={css.pool}>
        <h3>Labels</h3>
        {order.filter((i) => !used.includes(i)).map((i) => (
          <Drag key={i} className={`${css.lab} fade-up`} onDrop={drop(i)} label={`Label: ${LABELS[i]!.t}`}>{LABELS[i]!.t}</Drag>
        ))}
        <How html="Drag a label onto the picture, or click it, then click its box." />
      </div>
    </div>
  );
}

/* ---------- Step 2: Connect the Dots ---------- */
const PAST = TRAIN10.map((r, i) => ({ s: i + 1, a: r.att!, h: r.study!, y: !!r.y }));
const X0 = 70, X1 = 640, Y0 = 336, Y1 = 22;
const px = (a: number) => X0 + ((a - 50) / 50) * (X1 - X0);
const py = (h: number) => Y0 - (h / 4) * (Y0 - Y1);
const ax = (x: number) => 50 + ((x - X0) / (X1 - X0)) * 50;
const ay = (y: number) => ((Y0 - y) / (Y0 - Y1)) * 4;
const clampA = (v: number) => Math.max(50, Math.min(100, Math.round(v)));
const clampS = (v: number) => Math.max(0, Math.min(4, Math.round(v * 2) / 2));

function Dots({ ctx }: { ctx: StepCtx }) {
  const svg = useRef<SVGSVGElement>(null);
  const [i, setI] = useState(0);
  const [A, setA] = useState(60);
  const [S, setS] = useState(0.5);
  const [won, setWon] = useState(false);
  const [cur, setCur] = useState({ a: 75, h: 2, on: false });
  // the real Score Predictor, trained on the same 10 students with the same 2 clues
  const model = useMemo(() => train(TRAIN10, ["att", "study"]), []);
  useEffect(() => { ctx.say("Training means finding the <b>pattern</b> in past data. Put each past student on the chart: find their attendance and study hours, then click where they meet.", "hello"); }, []);

  const lines = i >= 10;
  const k = PAST.filter((p) => (p.a >= A && p.h >= S) === p.y).length;
  const toSvg = (e: { clientX: number; clientY: number }) => {
    const m = svg.current!.getScreenCTM()!.inverse();
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m);
    return { x: p.x, y: p.y };
  };

  const plot = (a: number, h: number) => {
    if (lines) return;
    const p = PAST[i]!;
    if (Math.abs(a - p.a) > 3 || Math.abs(h - p.h) > 0.3) {
      wrong(ctx, null, `That spot is about <b>${Math.round(a)}%</b> and <b>${Math.round(h * 2) / 2} hours</b>. Student ${p.s} has <b>${p.a}%</b> attendance and studies <b>${p.h} hours</b>. Try again.`);
      return;
    }
    SFX.click();
    const ni = i + 1;
    setI(ni);
    if (ni < 10) ctx.say(`Plotted! ${ni} of 10 students on the chart.`, "happy");
    else {
      ctx.setTask("Drag the 2 lines (or use the arrows) until the pattern explains all 10 students.");
      ctx.setHint("The green box is everything right of the blue line and above the purple line. Fit it around the green dots only.");
      ctx.say("All 10 dots are on the chart. Green dots are high scorers. Now find the pattern: drag the <b>2 lines</b> so the green box holds only the green dots. Watch the meter!", "think");
    }
  };
  const onDown = (e: PointerEvent<SVGSVGElement>) => {
    if (lines) return;
    const pt = toSvg(e);
    if (pt.x < X0 - 12 || pt.x > X1 + 12 || pt.y < Y1 - 12 || pt.y > Y0 + 12) return;
    plot(ax(pt.x), ay(pt.y));
  };
  const onKey = (e: KeyboardEvent<SVGSVGElement>) => {
    if (lines) return;
    const step = e.shiftKey ? 5 : 1;
    const mv: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, 0.5], ArrowDown: [0, -0.5] };
    if (mv[e.key]) { e.preventDefault(); setCur((c) => ({ a: clampA(c.a + mv[e.key]![0]), h: clampS(c.h + mv[e.key]![1]), on: true })); }
    else if ((e.key === "Enter" || e.key === " ") && cur.on) { e.preventDefault(); plot(cur.a, cur.h); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setCur((c) => ({ ...c, on: true })); }
  };

  // moving the lines
  const set = (na: number, ns: number) => {
    if (won) return;
    na = clampA(na); ns = clampS(ns);
    if (na === A && ns === S) return;
    SFX.click(); setA(na); setS(ns);
    const kk = PAST.filter((p) => (p.a >= na && p.h >= ns) === p.y).length;
    if (kk === 10) {
      setWon(true); setA(model.t.att ?? na); setS(model.t.study ?? ns);
      ctx.done("10 of 10! You <b>connected the dots</b>, and the Score Predictor found the same pattern in this data. Learning a pattern from data is called <b>model training</b>.");
    }
  };
  const live = useRef({ A, S, set });
  live.current = { A, S, set };
  const dragLine = (which: "a" | "s") => (e: PointerEvent<SVGElement>) => {
    if (!lines || won) return;
    e.preventDefault(); e.stopPropagation();
    const el = e.currentTarget;
    try { el.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    const go = (ev: { clientX: number; clientY: number }) => { const p = toSvg(ev), L = live.current; which === "a" ? L.set(ax(p.x), L.S) : L.set(L.A, ay(p.y)); };
    go(e);
    const mv = (ev: globalThis.PointerEvent) => go(ev);
    const up = () => { el.removeEventListener("pointermove", mv); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up); };
    el.addEventListener("pointermove", mv); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
  };

  const grid = [];
  for (let a = 50; a <= 100; a += 5) grid.push(<g key={`a${a}`}><path d={`M${px(a)} ${Y1}V${Y0}`} className={a % 10 ? css.g2 : css.g1} />{a % 10 ? null : <text x={px(a)} y={Y0 + 20} textAnchor="middle" className={css.ax}>{a}%</text>}</g>);
  for (let h = 0; h <= 4; h += 0.5) grid.push(<g key={`h${h}`}><path d={`M${X0} ${py(h)}H${X1}`} className={h % 1 ? css.g2 : css.g1} />{h % 1 ? null : <text x={X0 - 10} y={py(h) + 5} textAnchor="end" className={css.ax}>{h} h</text>}</g>);
  const p = PAST[Math.min(i, 9)]!;

  return (
    <div className={css.dots}>
      <div className={css.chart}>
        <svg ref={svg} viewBox="0 0 660 394" className={`${css.svg} ${lines ? "" : css.plotting}`} onPointerDown={onDown} onKeyDown={onKey} tabIndex={lines ? -1 : 0}
          onBlur={() => setCur((c) => ({ ...c, on: false }))}
          role="img" aria-label={lines ? "Chart: attendance against study hours, with 2 lines" : `Chart: attendance against study hours. Arrow keys move the pointer (now ${cur.a}%, ${cur.h} hours), Enter places the dot.`}>
          <rect x={X0} y={Y1} width={X1 - X0} height={Y0 - Y1} fill="#fff" />
          {lines && <rect x={px(A)} y={Y1} width={X1 - px(A)} height={Math.max(0, py(S) - Y1)} className={css.zone} />}
          {grid}
          <path d={`M${X0} ${Y1}V${Y0}H${X1}`} fill="none" stroke="#1e2a3a" strokeWidth={3} />
          <text x={(X0 + X1) / 2} y={Y0 + 46} textAnchor="middle" className={css.at}>Attendance (%)</text>
          <text x={16} y={(Y0 + Y1) / 2} textAnchor="middle" className={css.at} transform={`rotate(-90 16 ${(Y0 + Y1) / 2})`}>Study hours per day</text>
          {lines && <>
            <path d={`M${px(A)} ${Y1}V${Y0}`} className={css.lv} />
            <path d={`M${X0} ${py(S)}H${X1}`} className={css.lh} />
            <path d={`M${px(A)} ${Y1}V${Y0}`} className={css.hit} onPointerDown={dragLine("a")} />
            <path d={`M${X0} ${py(S)}H${X1}`} className={css.hitH} onPointerDown={dragLine("s")} />
            <rect x={X0 - 10} y={Y0 + 2} width={X1 - X0 + 20} height={30} className={css.hitBox} onPointerDown={dragLine("a")} />
            <rect x={0} y={Y1 - 10} width={X0 - 4} height={Y0 - Y1 + 20} className={css.hitBoxY} onPointerDown={dragLine("s")} />
          </>}
          {PAST.slice(0, i).map((d) => (
            <g key={d.s} className={css.dot}>
              <circle cx={px(d.a)} cy={py(d.h)} r={11} fill={d.y ? "#2fa866" : "#ef5b4c"} stroke="#1e2a3a" strokeWidth={2.5} />
              <text x={px(d.a)} y={py(d.h) + 4.5} textAnchor="middle" className={css.dn}>{d.s}</text>
            </g>
          ))}
          {lines && <>
            <g transform={`translate(${px(A)} 0)`} className={css.handle} onPointerDown={dragLine("a")}>
              <rect x={-24} y={Y0 + 4} width={48} height={26} rx={8} fill="#2f6bff" /><text x={0} y={Y0 + 22} textAnchor="middle" className={css.ht}>{A}%</text>
            </g>
            <g transform={`translate(${X1 - 56} ${py(S)})`} className={css.handle} onPointerDown={dragLine("s")}>
              <rect x={2} y={-13} width={52} height={26} rx={8} fill="#7b5cff" /><text x={28} y={5} textAnchor="middle" className={css.ht}>{S} h</text>
            </g>
          </>}
          {!lines && cur.on && <circle cx={px(cur.a)} cy={py(cur.h)} r={14} className={css.cursor} />}
        </svg>
      </div>
      <div className={css.side}>
        {!lines ? <>
          <small className={css.kicker}>Past student {i + 1} of 10</small>
          <div className={css.stu}>
            <h3>Student {p.s}</h3>
            <div className={css.kv}><span>Attendance</span><b>{p.a}%</b></div>
            <div className={css.kv}><span>Study hours</span><b>{p.h} h</b></div>
            <div className={`${css.res} ${p.y ? css.resA : css.resB}`}>Final result: {p.y ? "Above 75%" : "Below 75%"}</div>
          </div>
          <p className={css.tip}><Rich html={`Find <b>${p.a}%</b> on the bottom line and <b>${p.h} hours</b> on the side line. Click where they meet.`} /></p>
          <div className={css.key}><span><i className={css.kA} /> Above 75%</span><span><i className={css.kB} /> Below 75%</span></div>
          <How html="Click the chart. Keyboard: Tab to the chart, arrows move the pointer, Enter places the dot." />
        </> : <>
          <h3>Find the pattern</h3>
          {!won && <p className={css.tip}><Rich html="Move the <b>blue line</b> (attendance) and the <b>purple line</b> (study hours) so the green box holds <b>only</b> the Above 75% students." /></p>}
          <div className={css.nud}><span>Attendance</span>
            <button type="button" className="btn btn-sm" disabled={won} onClick={() => set(A - 1, S)} aria-label="Attendance line left"><ChevronLeft size={16} /></button>
            <b>{A}%</b>
            <button type="button" className="btn btn-sm" disabled={won} onClick={() => set(A + 1, S)} aria-label="Attendance line right"><ChevronRight size={16} /></button></div>
          <div className={css.nud}><span>Study hours</span>
            <button type="button" className="btn btn-sm" disabled={won} onClick={() => set(A, S - 0.5)} aria-label="Study hours line down"><ChevronDown size={16} /></button>
            <b>{S} h</b>
            <button type="button" className="btn btn-sm" disabled={won} onClick={() => set(A, S + 0.5)} aria-label="Study hours line up"><ChevronUp size={16} /></button></div>
          <div className={css.meter}><span>Students the pattern explains</span><div className={css.mb}><i style={{ width: `${(won ? 10 : k) * 10}%` }} /></div><b>{won ? 10 : k} of 10</b></div>
          {won && (
            <div className={`${css.rule} fade-up`}>
              <BrainCircuit size={30} />
              <p><Rich html={`<b>The model's rule:</b> ${ruleText(model)} = Above 75%. Otherwise Below 75%.`} /><small>Learned by the Score Predictor: {accuracy(model, TRAIN10)} of 10 past students right.</small></p>
            </div>
          )}
        </>}
      </div>
    </div>
  );
}

export const M6_STEPS: Step[] = [
  { title: "Who Is Who", task: "Drag each label to the part of the classroom it matches. Two labels are tricks!", View: Roles,
    term: ["AI model", "The brain of an AI system: it learns from data and uses that learning to make predictions."],
    hint: "The teacher shows examples, the textbook holds them, the student learns, and the answer is what the student says." },
  { title: "Connect the Dots", task: "Click the chart to place each past student as a dot.", View: Dots,
    term: ["Model training", "The model studies past data and finds the pattern that links the clues to the answer."],
    hint: "Find the attendance on the bottom line, go up to the study hours on the side line, and click there." },
];
