/** The lab area inside the portal: BRIX on the left, the big activity panel on the right.
 *  BRIX's words are text only (no voice). The green "step done" bar slides up at the bottom of the activity. */
import { ArrowRight, Check, Lightbulb } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { CoachTools } from "../../../portal/Coach";
import { classroomMode } from "../core/gate";
import { Orb } from "../../../brix/Orb";
import type { OrbState } from "../../../brix/expressions";
import { hideNext, sayHint, useGuide, type Mood } from "../core/guide";
import { SFX } from "../core/sound";
import { Rich } from "./bits";
import css from "./lab.module.css";

const FACE: Record<Mood, OrbState> = { happy: "happy", think: "thinking", wow: "celebrating", sad: "oops", hello: "hello" };
const TONE: Partial<Record<Mood, string>> = { sad: css.bad, wow: css.good };

export function BrixPanel({ busy, mission }: { busy: boolean; mission: string }) {
  const g = useGuide();
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(160);
  useLayoutEffect(() => {
    const el = box.current; if (!el) return;
    const fit = () => setSize(Math.max(70, Math.round(Math.min(el.clientHeight * 0.94, el.clientWidth * 0.86))));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <aside className={`${css.panel} ${css.guide}`} aria-label="BRIX, your guide" data-keep-pick="">
      <div className={css.orbBox} ref={box}><Orb listen={classroomMode} size={size} state={FACE[g.mood]} pulse={g.n} busy={busy} label="BRIX, your guide" /></div>
      <div className={css.who}>BRIX</div>
      <div key={g.n} className={`${css.speech} ${TONE[g.mood] ?? ""}`} role="status" aria-live="polite"><Rich html={g.html} /></div>
      {g.term && (
        <div className={css.term}>
          <div className="kicker">Key term</div>
          <div className={css.tw}>{g.term[0]}</div>
          <p>{g.term[1]}</p>
        </div>
      )}
      <div className={css.grow} />
      {classroomMode ? <CoachTools key={mission + g.hint} mission={mission} guided={g.hint || "Choose an available mission to see its first task."}
        onTier={n => { if(n===1 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) document.querySelector(`.${css.work} .${css.head}`)?.animate([{outline:'3px solid #168a75'},{outline:'3px solid transparent'}], {duration:1400}) }}/> :
      <button className="btn btn-soft btn-block" type="button" onClick={() => { SFX.click(); sayHint(); }}><Lightbulb size={18} /> Hint</button>}
    </aside>
  );
}

/** The activity panel: a header row, the activity, and the green bar when a step is done. */
export function Work({ head, children, bodyClass = "" }: { head: ReactNode; children: ReactNode; bodyClass?: string }) {
  const { next } = useGuide();
  useEffect(() => {
    if (!next) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Enter") return;
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, select")) return;
      e.preventDefault();
      hideNext(); SFX.click(); next.fn();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next]);

  return (
    <section className={`${css.panel} ${css.work} ${next ? css.hasBar : ""}`}>
      <div className={css.head}>{head}</div>
      <div className={`${css.body} ${bodyClass}`}>{children}</div>
      {next && (
        <div className={css.doneBar}>
          <span className={css.okI}><Check size={17} strokeWidth={3} /></span>
          <div className={css.tx}><b>{next.title}</b><span><Rich html={next.text} /></span></div>
          <button className="btn btn-go btn-pulse" type="button" autoFocus onClick={() => { hideNext(); SFX.click(); next.fn(); }}>
            {next.label} <ArrowRight size={18} />
          </button>
        </div>
      )}
    </section>
  );
}
