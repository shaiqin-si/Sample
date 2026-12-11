import { useEffect, useId, useMemo, useRef, type CSSProperties } from "react";
import { BOX, TALL, buildSvg, modeFor } from "./draw";
import type { OrbState, OrbWear } from "./expressions";
import { CLICK_SEQ, LAB_CLICKS, PLAYFUL, clock, override, reduced, register, seq, unregister, type Ctl } from "./motion";
import "./orb.css";

/** BRIX: the round orb, the only face of the helper in every portal and lab.
 *  - `state`: how BRIX feels (29 feelings). `pulse`: change it to replay the same feeling.
 *  - `wear`: one of 9 costumes. Passing it (even "none") leaves room on top for a hat.
 *  - `tone`: "light" for white screens, "dark" for the login art. `stage`: a soft card behind the orb.
 *  - `talking`: BRIX is saying something, so the mouth moves (see `useTalk`). Sad, sleepy and silly faces keep their own mouth.
 *  - `busy`: a student is working. No random faces, no sleeping, no laughing: the lab decides every face.
 *  - `listen`: reacts to orbReact() calls from other components. */
export function Orb({ size = 120, state = "idle", badge = 0, pulse = 0, tone = "light", stage = false, listen = false, busy = false, talking = false, wear, label = "BRIX, your lab helper", decorative = false, className = "" }: {
  size?: number; state?: OrbState; badge?: number; pulse?: number; tone?: "light" | "dark"; stage?: boolean; listen?: boolean;
  busy?: boolean; talking?: boolean; wear?: OrbWear | "none"; label?: string; decorative?: boolean; className?: string;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const mode = modeFor(size);
  const tall = wear !== undefined;
  const dress = wear && wear !== "none" ? wear : undefined;
  const html = useMemo(() => buildSvg(uid, mode, badge, dress, tall), [uid, mode, badge, dress, tall]);
  const wrap = useRef<HTMLSpanElement>(null);
  const timers = useRef<number[]>([]);
  const holdT = useRef<number | undefined>(undefined);
  const ctl = useRef<Ctl | null>(null);

  useEffect(() => {
    const el = wrap.current; if (!el) return;
    const T = clock();
    const c: Ctl = {
      wrap: el, look: [0, 0], lookT: [0, 0], around: [0, 0], hov: 0, gaze: "you", nextGaze: T + 1.5, wasMoving: false,
      nextAmb: T + 5 + Math.random() * 5, prevNear: false, nearSince: 0, shyDone: false, nextHello: 0,
      clicks: [], ci: 0, lockUntil: 0, squished: false, nodAt: -99, nextBlink: T + 1 + Math.random() * 2, blinkOff: 0, sleep: 0, sleepAt: 0, out: {},
    };
    const running = timers.current;
    ctl.current = c; register(c);
    return () => { unregister(c); ctl.current = null; window.clearTimeout(holdT.current); running.forEach((t) => window.clearTimeout(t)); };
  }, []);

  // other screens can tell this orb to react (login typing, teacher button ...)
  useEffect(() => {
    if (!listen) return;
    const on = (e: Event) => { const d = (e as CustomEvent<{ state: OrbState; ms: number }>).detail; if (wrap.current && d) override(wrap.current, d.state, d.ms); };
    window.addEventListener("brix-orb", on);
    return () => window.removeEventListener("brix-orb", on);
  }, [listen]);

  // replay the body animation when the same feeling happens again
  const firstRun = useRef(true);
  useEffect(() => {
    if (firstRun.current) { firstRun.current = false; return; }
    const g = wrap.current?.querySelector<SVGElement>(".orbg"); if (!g) return;
    g.style.animation = "none"; void g.getBoundingClientRect(); g.style.animation = "";
  }, [pulse, state]);

  const down = () => {
    const el = wrap.current, c = ctl.current; if (!el || !c) return;
    el.classList.add("press");
    const g = el.querySelector(".ripples");
    if (g) { const ns = "http://www.w3.org/2000/svg", r = document.createElementNS(ns, "circle"); r.setAttribute("class", "rip"); r.setAttribute("cx", "200"); r.setAttribute("cy", "190"); r.setAttribute("r", "132"); g.appendChild(r); timers.current.push(window.setTimeout(() => r.remove(), 950)); }
    if (reduced() || c.sleep) return;            // a sleeping BRIX is woken by the loop, with a hello
    window.clearTimeout(holdT.current);
    holdT.current = window.setTimeout(() => { el.classList.add("squish"); c.squished = true; }, 420);   // press and hold: a squish
    const T = clock();
    c.clicks = c.clicks.filter((x) => T - x < 2.5); c.clicks.push(T);
    if (T < c.lockUntil) return;
    c.nextAmb = Math.max(c.nextAmb, T + 6);
    const base = el.dataset.base || "idle";
    if (base === "oops") { override(el, "comfort", 2400); return; }   // poked after a mistake: a kind face, never a laugh
    if (!PLAYFUL.has(base)) return;
    if (el.hasAttribute("data-busy")) { const [st, ms] = LAB_CLICKS[c.ci++ % LAB_CLICKS.length]!; override(el, st, ms); return; }
    const quick = c.clicks.filter((x) => T - x < 1.2).length;
    if (c.clicks.length >= 7) { seq(el, [["dizzy", 2200], ["laugh", 1300]]); c.clicks = []; c.lockUntil = T + 3.6; }
    else if (quick >= 3) override(el, "laugh", 1600);                 // quick clicks tickle: a giggle
    else { const [st, ms] = CLICK_SEQ[c.ci++ % CLICK_SEQ.length]!; override(el, st, ms); }
  };
  const up = () => {
    window.clearTimeout(holdT.current);
    const el = wrap.current, c = ctl.current; if (!el) return;
    el.classList.remove("press");
    if (c?.squished) {
      c.squished = false; el.classList.remove("squish"); el.classList.add("boing");
      timers.current.push(window.setTimeout(() => el.classList.remove("boing"), 650));
      if (PLAYFUL.has(el.dataset.base || "idle")) override(el, "happy", 1500);
    }
  };
  // double-click: a happy roll (the face rolls once round the ball)
  const dbl = () => {
    const el = wrap.current, c = ctl.current; if (!el || !c || reduced() || c.sleep || !PLAYFUL.has(el.dataset.base || "idle")) return;
    el.classList.remove("spin360"); void el.getBoundingClientRect(); el.classList.add("spin360");
    timers.current.push(window.setTimeout(() => el.classList.remove("spin360"), 900));
    override(el, "happy", 1800); c.clicks = [];
  };

  const { w, h } = (tall ? TALL : BOX)[mode];
  const box: CSSProperties = { width: size, height: Math.round((size * h) / w) };
  return (
    <span ref={wrap} className={`sorb-wrap ${className}`} data-s={state} data-base={state} data-tone={tone} {...(stage ? { "data-stage": "" } : {})} {...(busy ? { "data-busy": "" } : {})} {...(talking ? { "data-talking": "" } : {})}
      onPointerDown={down} onPointerUp={up} onPointerLeave={up} onPointerCancel={up} onDoubleClick={dbl}
      {...(decorative ? { "aria-hidden": true } : { role: "img", "aria-label": label })}>
      <span style={{ ...box, display: "block" }} dangerouslySetInnerHTML={{ __html: html }} />
    </span>
  );
}
