/** The mission map for Class 8 AI Chapter 1: the LIFECYCLE RING. The chapter is the AI project lifecycle, so the map is that cycle:
 *  the 11 missions sit round a ring, clockwise, each on its stage (AI basics, the six lifecycle stages, then the Exam, which loops back).
 *  A finished mission lights its part of the ring in the stage colour and shows its stars. The stage names on the ring stay hidden until
 *  Mission 2 is done, because Mission 2 asks the student to build this cycle. The centre shows the stars total; the chosen mission's
 *  card sits on the right. */
import { ArrowRight, BookOpenText, Lock, LockOpen, RefreshCw, RotateCcw, Star } from "lucide-react";
import { useEffect, useState, type CSSProperties } from "react";
import type { Go } from "../App";
import { shake } from "../core/fx";
import { say, setHint } from "../core/guide";
import { SFX } from "../core/sound";
import { classroomMode, useMissionLimit } from "../core/gate";
import { resetProgress, updateProgress, useProgress } from "../core/store";
import { MISSIONS, STAGES, TOTAL_STARS } from "../missions";
import { isBuilt } from "../missions/types";
import { Img, Stars } from "../ui/bits";
import { Work } from "../ui/Lab";
import css from "./map.module.css";

export const isUnlocked = (i: number, done: Record<string, boolean>, all: boolean) => all || i === 0 || !!done[MISSIONS[i - 1]!.id];

/* The ring, in % of the ring box. Missions are spaced evenly, clockwise, Mission 1 at the top left. */
const CX = 50, CY = 51, RX = 40, RY = 34;
const N = MISSIONS.length, STEP = 360 / N, START = -90 - STEP * 2;
const ang = (i: number) => START + i * STEP;
const pt = (deg: number, k = 1) => ({ x: CX + RX * k * Math.cos((deg * Math.PI) / 180), y: CY + RY * k * Math.sin((deg * Math.PI) / 180) });
const arc = (a: number, b: number, k = 1) => {
  const pts: string[] = [];
  for (let t = a; t <= b + 1e-6; t += (b - a) / 24) { const p = pt(t, k); pts.push(`${p.x.toFixed(2)},${p.y.toFixed(2)}`); }
  return pts.join(" ");
};
/** The groups of missions on the ring, one per stage. */
const GROUPS = STAGES.map((s) => ({ ...s, idx: MISSIONS.map((m, i) => (m.stage === s.k ? i : -1)).filter((i) => i >= 0) })).filter((g) => g.idx.length);

export function MapScreen({ go, open, msg, stamped }: { go: Go; open?: string; msg?: string; stamped?: string }) {
  const p = useProgress();
  const limit = useMissionLimit();
  const available = (i: number) => i < limit && isUnlocked(i, p.done, p.unlockAll);
  const doneCount = MISSIONS.filter((m) => p.done[m.id]).length;
  const stars = MISSIONS.reduce((s, m) => s + (p.stars[m.id] ?? 0), 0);
  const nextIdx = MISSIONS.findIndex((m, i) => available(i) && !p.done[m.id]);
  const all = doneCount === MISSIONS.length;
  const named = !!p.done.m2;
  const [sel, setSel] = useState<number>(() => {
    const o = open ? MISSIONS.findIndex((m) => m.id === open) : -1;
    return o >= 0 ? o : nextIdx >= 0 ? nextIdx : 0;
  });
  const [confirm, setConfirm] = useState(false);

  useEffect(() => {
    if (msg) say(msg, "happy");
    else if (all) say("You took the AI project all the way round the <b>lifecycle</b>! Open <b>Brain Notes</b> to revise, or replay any mission to win more stars.", "wow");
    else if (doneCount === 0) say("This is the <b>AI project lifecycle</b> ring. Each mission is one part of the cycle, and you go round it clockwise. First: <b>Mission 1: What AI Does</b>. Press <b>Start mission</b>.", "hello");
    else if (nextIdx < 0) say("You have finished the open missions. Your teacher will open the next part.", "happy");
    else say(`${doneCount} mission${doneCount > 1 ? "s" : ""} done! Next up: <b>Mission ${nextIdx + 1}: ${MISSIONS[nextIdx]!.title}</b>.`, "happy");
    setHint("The mission marked <b>Next</b> on the ring is the next one. Its card is on the right: press <b>Start mission</b>. In every mission you can drag things, or click a thing and then click where it goes.");
    // only when the map opens or progress changes
  }, [doneCount, p.unlockAll, limit]);

  const pick = (i: number, el: HTMLElement) => {
    const m = MISSIONS[i]!;
    setSel(i);
    if (!available(i)) {
      shake(el);
      say(i >= limit ? "Your teacher has locked this mission." : `<b>${m.title}</b> is locked. Finish <b>Mission ${i}</b> first.`, "think");
      return;
    }
    SFX.click();
    say(`<b>Mission ${m.num}: ${m.title}</b>. ${m.sub}. Ready? Press <b>Start mission</b>.`, "happy");
  };

  const head = (
    <>
      <span className={css.h}>Lifecycle Ring</span>
      <div className={css.links}>
        <span className={css.count}>{doneCount} / {MISSIONS.length} done</span>
        <button type="button" onClick={() => { SFX.click(); go({ kind: "notes" }); }}><BookOpenText size={15} /> Brain Notes</button>
        {!classroomMode && <><button type="button" onClick={() => { SFX.click(); updateProgress((x) => ({ ...x, unlockAll: !x.unlockAll })); say(p.unlockAll ? "Missions open one by one again." : "Teacher mode: <b>all missions are open</b>.", "happy"); }}>
          {p.unlockAll ? <LockOpen size={15} /> : <Lock size={15} />} {p.unlockAll ? "All open" : "Teacher: open all"}
        </button>
        <button type="button" onClick={() => { SFX.click(); setConfirm(true); }}><RotateCcw size={15} /> Start over</button></>}
      </div>
    </>
  );

  const sm = MISSIONS[sel]!;
  const loop = pt(START - STEP / 2);
  return (
    <Work head={head} bodyClass={css.body}>
      <div className={css.area}>
        <section className={css.ringBox} aria-label="The AI project lifecycle: mission map">
          <svg className={css.svg} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <polyline points={arc(0, 360)} className={css.track} />
            {MISSIONS.map((m, i) => (
              <polyline key={m.id} points={arc(ang(i) - STEP / 2 + 1.6, ang(i) + STEP / 2 - 1.6)}
                className={`${css.seg} ${p.done[m.id] ? css.segOn : ""} ${stamped === m.id ? css.segLand : ""}`} style={{ stroke: m.color }} />
            ))}
          </svg>

          {GROUPS.map((g) => {
            const a = (ang(g.idx[0]!) + ang(g.idx[g.idx.length - 1]!)) / 2, q = pt(a, 0.64);
            const lit = g.idx.every((i) => p.done[MISSIONS[i]!.id]);
            const label = g.k >= 1 && g.k <= 6 ? (named ? `Stage ${g.k} · ${g.short}` : `Stage ${g.k}`) : g.short;
            return (
              <span key={g.k} className={`${css.stage} ${lit ? css.stageOn : ""}`} style={{ left: `${q.x}%`, top: `${q.y}%`, "--c": g.color } as CSSProperties}>
                {label}
              </span>
            );
          })}

          <span className={css.loop} style={{ left: `${loop.x}%`, top: `${loop.y}%` }} title="The lifecycle goes round again"><RefreshCw size={15} /></span>

          <div className={css.hub}>
            <small>The AI Club's project</small>
            <b className={css.hubT}>Score Predictor</b>
            <span className={css.total}><Star size={20} className={css.starI} /><b>{stars}</b><small>/ {TOTAL_STARS} stars</small></span>
            <span className={css.meter}><i style={{ width: `${Math.round((stars / TOTAL_STARS) * 100)}%` }} /></span>
            <small>{all ? "Cycle complete. Round again!" : `${doneCount} of ${MISSIONS.length} missions done`}</small>
          </div>

          {MISSIONS.map((m, i) => {
            const un = available(i), dn = !!p.done[m.id], now = i === nextIdx, best = p.stars[m.id] ?? 0;
            const q = pt(ang(i));
            const state = !un ? css.locked : dn ? css.done : now ? css.now : un ? css.open : css.locked;
            const up = Math.sin((ang(i) * Math.PI) / 180) < -0.3; // top of the ring: the label sits above the photo, so the inside stays clear
            return (
              <button key={m.id} type="button" onClick={(e) => pick(i, e.currentTarget)} className={`${css.node} ${up ? css.up : ""} ${state} ${sel === i ? css.sel : ""}`}
                style={{ left: `${q.x}%`, top: `${q.y}%`, "--c": m.color } as CSSProperties} aria-pressed={sel === i}
                aria-label={`Mission ${m.num}: ${m.title}. ${!un ? "Locked" : dn ? `Done, ${best} stars` : un ? (now ? "Next mission" : "Open") : "Locked"}`}>
                <span className={css.dot}>
                  <Img name={`cover-${m.id}`} alt="" />
                  {!un && <span className={css.lockOv}><Lock size={16} /></span>}
                  <i className={css.num}>{m.num}</i>
                  {dn ? <span className={`${css.badge} ${stamped === m.id ? css.land : ""}`}><Stars n={best} size={11} /></span> : now ? <em className={`${css.badge} ${css.next}`}>Next</em> : null}
                </span>
                <span className={css.lbl}><b>{m.title}</b></span>
              </button>
            );
          })}
        </section>
        <Card key={sel} i={sel} go={go} unlocked={available(sel)} best={p.stars[sm.id] ?? 0} played={!!p.done[sm.id]} named={named} />
      </div>

      {confirm && (
        <div className="scrim" onClick={() => setConfirm(false)}>
          <div className={`panel ${css.confirm} pop-in`} onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Start over">
            <h3>Start over?</h3>
            <p>All stars on this computer will be cleared.</p>
            <div className={css.cBtns}>
              <button className="btn" type="button" onClick={() => setConfirm(false)}>Cancel</button>
              <button className="btn btn-go" type="button" onClick={() => { resetProgress(); setConfirm(false); setSel(0); say("All clear. Start again with <b>Mission 1</b>.", "happy"); }}>Yes, start over</button>
            </div>
          </div>
        </div>
      )}
    </Work>
  );
}

/** The chosen mission's card, in the panel on the right of the ring. */
function Card({ i, go, unlocked, best, played, named }: { i: number; go: Go; unlocked: boolean; best: number; played: boolean; named: boolean }) {
  const m = MISSIONS[i]!;
  const limit = useMissionLimit();
  const st = STAGES[m.stage]!;
  const checkpoint = useProgress().checkpoints?.[m.id];
  const ready = isBuilt(m);
  const start = () => { if (!ready || !unlocked) return; SFX.click(); go({ kind: "mission", id: m.id, run: Date.now() }); };
  const part = m.stage >= 1 && m.stage <= 6 ? (named ? `Stage ${m.stage}: ${st.name}` : `Stage ${m.stage}`) : st.name;
  return (
    <aside className={css.card} style={{ "--c": m.color } as CSSProperties} aria-label={`Mission ${m.num}: ${m.title}`}>
      <div className={css.cv}>
        <Img name={`cover-${m.id}`} alt="" />
        <span className={css.n}>Mission {m.num}</span>
        {!unlocked && <span className={css.cvLock}><Lock size={26} /></span>}
      </div>
      <span className={css.part}><m.Icon size={14} /> {part}</span>
      <h3>{m.title}</h3>
      <div className={css.sub}>{m.sub}</div>
      <ol className={css.steps}>{m.steps.map((s) => <li key={s.title}>{s.title}</li>)}</ol>
      <div className={css.fill} />
      <div className={css.foot}>
        <span className={css.best}>Best <Stars n={best} size={15} /></span>
        {unlocked ? (
          <button className="btn btn-go" type="button" onClick={start} disabled={!ready} autoFocus>
            {ready ? (classroomMode && checkpoint ? `Resume step ${checkpoint.step + 1}` : played ? "Play again" : "Start mission") : "Being built"} {ready && <ArrowRight size={16} />}
          </button>
        ) : (
          <span className={css.lockedTxt}><Lock size={14} /> {i >= limit ? "Locked by teacher" : `Finish Mission ${i} first`}</span>
        )}
      </div>
    </aside>
  );
}
