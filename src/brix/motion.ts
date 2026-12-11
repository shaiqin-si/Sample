import type { OrbState } from "./expressions";

/* ---------- shared motion: one loop for every orb on screen ---------- */
type Gaze = "you" | "target" | "ptr" | "around";
export interface Ctl {
  wrap: HTMLElement; look: [number, number]; lookT: [number, number]; around: [number, number]; hov: number;
  gaze: Gaze; nextGaze: number; wasMoving: boolean;
  nextAmb: number; prevNear: boolean; nearSince: number; shyDone: boolean; nextHello: number;
  clicks: number[]; ci: number; lockUntil: number; squished: boolean; nodAt: number;
  nextBlink: number; blinkOff: number; sleep: 0 | 1 | 2; sleepAt: number; out: Record<string, string>;
}
const ctls = new Set<Ctl>();
let ovSeq = 0;

/** Show feelings one after another for a short time, then go back to whatever the screen says the orb should feel. */
export function seq(wrap: HTMLElement, steps: [OrbState, number][]) {
  const id = String(++ovSeq);
  wrap.dataset.o = id;
  let t = 0;
  for (const [st, ms] of steps) {
    if (t === 0) wrap.dataset.s = st;
    else window.setTimeout(() => { if (wrap.dataset.o === id) wrap.dataset.s = st; }, t);
    t += ms;
  }
  window.setTimeout(() => { if (wrap.dataset.o === id) { delete wrap.dataset.o; wrap.dataset.s = wrap.dataset.base || "idle"; } }, t);
}
export const override = (wrap: HTMLElement, st: OrbState, ms: number) => seq(wrap, [[st, ms]]);

/** Ask every orb that listens (the login orb, the teacher card orb) to react. Any screen can call this. */
export function orbReact(state: OrbState, ms = 1600) {
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("brix-orb", { detail: { state, ms } }));
}

/** Now and then, when nothing is going on, a small calm face of its own (every 6 to 12 seconds). */
const AMBIENT: [OrbState, number, number][] = [
  ["wink", 3, 1800], ["happy", 2, 2200], ["curious", 1.6, 2200], ["hello", 1, 2000], ["shy", 0.8, 2200], ["idea", 0.6, 2200], ["dance", 0.6, 2800],
];
const AMB_TOTAL = AMBIENT.reduce((s, a) => s + a[1], 0);
const pickAmbient = (): [OrbState, number] => { let r = Math.random() * AMB_TOTAL; for (const [s, w, ms] of AMBIENT) { r -= w; if (r <= 0) return [s, ms]; } return ["wink", 1800]; };
/** Inside a lab a click gets a friendly face, never a laugh: the student may have just made a mistake. */
export const LAB_CLICKS: [OrbState, number][] = [["wink", 1400], ["happy", 1500], ["hello", 1500], ["shy", 1700]];
/** What a click on BRIX does, one after another, so every click feels different. All happy. */
export const CLICK_SEQ: [OrbState, number][] = [["laugh", 1500], ["wink", 1400], ["excited", 1700], ["hello", 1500], ["dance", 2200], ["shy", 1700], ["idea", 1600], ["surprised", 1300]];
/** The screen feelings during which BRIX may play (hover hello, click reactions). Not while it is sad, thinking, talking or cheering. */
export const PLAYFUL = new Set<string>(["idle", "sleepy", "focused", "curious", "pointing", "happy", "hello", "tick", "encouraging"]);
const SLEEP_AFTER = 30;   // seconds with no mouse, key or wheel

/** Seconds since the first orb appeared. */
export const clock = () => T;
let raf = 0, T = 0, lastTs = 0, ptr: { x: number; y: number } | null = null, ptrAt = -99, ptrIn = false, ptrDown = false, lastAct = 0, clickAt = -99;
let target: { x: number; y: number; kind: "type" | "secret" | "task" } | null = null, nextScan = 0;
let mq: MediaQueryList | null | undefined;
export const reduced = () => {
  if (mq === undefined) mq = typeof window !== "undefined" && window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  return !!mq?.matches;
};
const clamp = (v: number) => Math.max(-1, Math.min(1, v));

/** What BRIX looks at when the mouse is still: the box being typed in, else the thing to do on the screen. */
const TASK = ["[data-brix-look]"];
const NOT_TEXT = new Set(["checkbox", "radio", "range", "button", "submit", "reset", "file", "color", "image"]);
function findTarget(): typeof target {
  const a = document.activeElement;
  if ((a instanceof HTMLInputElement && !NOT_TEXT.has(a.type)) || a instanceof HTMLTextAreaElement) {
    const r = a.getBoundingClientRect();
    if (r.width) {
      if (a instanceof HTMLInputElement && a.type === "password") return { x: 0, y: 0, kind: "secret" };
      return { x: r.left + Math.min(r.width - 8, 14 + a.value.length * 7.5), y: r.top + r.height / 2, kind: "type" };
    }
  }
  for (const sel of TASK) {
    for (const el of document.querySelectorAll(sel)) {
      const r = el.getBoundingClientRect();
      if (r.width && r.height && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth) return { x: r.left + r.width / 2, y: r.top + r.height / 2, kind: "task" };
    }
  }
  return null;
}

const onMove = (e: PointerEvent) => { ptr = { x: e.clientX, y: e.clientY }; ptrAt = T; ptrIn = true; lastAct = T; };
const onDown = (e: PointerEvent) => {
  onMove(e); ptrDown = true; clickAt = T;
  // a click somewhere else: BRIX looks there at once, blinks and gives a tiny nod
  for (const c of ctls) if (!c.wrap.contains(e.target as Node)) { c.nodAt = T; c.nextBlink = Math.min(c.nextBlink, T + 0.05); }
};
const onUp = () => { ptrDown = false; };
const onOut = (e: PointerEvent) => { if (!e.relatedTarget) ptrIn = false; };
const onAct = () => { lastAct = T; nextScan = 0; };
const onBlur = () => { ptrIn = false; ptrDown = false; };
const LISTEN: [string, EventListener][] = [
  ["pointermove", onMove as EventListener], ["pointerdown", onDown as EventListener], ["pointerup", onUp], ["pointercancel", onUp],
  ["pointerout", onOut as EventListener], ["keydown", onAct], ["wheel", onAct], ["focusin", onAct], ["focusout", onAct], ["blur", onBlur],
];

function put(c: Ctl, k: string, v: string) { if (c.out[k] !== v) { c.out[k] = v; c.wrap.style.setProperty(k, v); } }

/** Wake up. After a real sleep (not just a yawn) it says hello, and screens can show a line ("brix-woke"). */
function wake(c: Ctl, hello: boolean) {
  const w = c.wrap, was = c.sleep;
  c.sleep = 0;
  if (w.dataset.o === "sleep" || was === 1) { delete w.dataset.o; w.dataset.s = w.dataset.base || "idle"; }
  if (hello && was === 2) {
    seq(w, [["surprised", 600], ["hello", 1700]]);
    c.nextAmb = T + 7; c.nextHello = T + 8;
    window.dispatchEvent(new CustomEvent("brix-woke"));
  }
}

function loop(ts: number) {
  raf = requestAnimationFrame(loop);
  const dt = Math.min(0.06, (ts - lastTs) / 1000 || 0.016); lastTs = ts; T += dt;
  const calm = reduced();
  if (T > nextScan) { target = findTarget(); nextScan = T + 0.25; }
  const moving = ptrIn && !!ptr && T - ptrAt < 0.9;
  const still = T - lastAct;
  const k = 1 - Math.exp(-dt * (T - clickAt < 0.35 ? 18 : 8));
  for (const c of ctls) {
    const w = c.wrap, r = w.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight || !r.width) continue;
    const cx = r.left + r.width / 2, cy = r.top + r.height * 0.45;
    const toward = (x: number, y: number): [number, number] => [clamp((x - cx) / (innerWidth * 0.42)), clamp((y - cy) / (innerHeight * 0.5))];
    const near = ptrIn && !!ptr && ptr.x >= r.left && ptr.x <= r.right && ptr.y >= r.top && ptr.y <= r.bottom;
    const base = w.dataset.base || "idle";
    const busy = w.hasAttribute("data-busy");
    const free = !w.dataset.o;

    if (!calm) {
      // sleep: 30 seconds with nobody there (never during an activity) → a yawn, then asleep. Any movement wakes it.
      if (c.sleep && (still < 0.3 || base !== "idle" || busy)) wake(c, base === "idle" && !busy);
      else if (!c.sleep && base === "idle" && !busy && free && still > SLEEP_AFTER) { override(w, "yawn", 2400); c.sleep = 1; c.sleepAt = T + 2.3; }
      else if (c.sleep === 1 && T > c.sleepAt) { w.dataset.o = "sleep"; w.dataset.s = "sleepy"; c.sleep = 2; }

      // hover: a hello when the mouse comes to BRIX; stay a while and it gets shy
      if (near && !c.prevNear && !busy) {
        c.nearSince = T; c.shyDone = false;
        if (free && !c.sleep && PLAYFUL.has(base) && T > c.nextHello && T > c.lockUntil) { override(w, "hello", 1500); c.nextHello = T + 8; c.nextAmb = Math.max(c.nextAmb, T + 4); }
      }
      if (near && !busy && !c.shyDone && !ptrDown && T - c.nearSince > 3.2 && free && !c.sleep && PLAYFUL.has(base)) { c.shyDone = true; override(w, "shy", 2000); c.nextAmb = Math.max(c.nextAmb, T + 5); }

      // now and then a small face of its own, never while the student works or moves the mouse
      if (T > c.nextAmb) {
        if (free && base === "idle" && !busy && !c.sleep && !moving && !ptrDown) { const [st, ms] = pickAmbient(); override(w, st, ms); }
        c.nextAmb = T + 6 + Math.random() * 6;
      }

      // blink like a person: every 2 to 6 seconds, sometimes twice
      if (c.sleep !== 2 && T > c.nextBlink) { w.classList.add("blink"); c.blinkOff = T + 0.12; c.nextBlink = Math.random() < 0.22 ? T + 0.3 : T + 2.2 + Math.random() * 4; }
    }
    if (c.blinkOff && T > c.blinkOff) { w.classList.remove("blink"); c.blinkOff = 0; }
    c.prevNear = near;

    // where to look
    if (calm) c.lookT = [0, 0];
    else if (c.sleep === 2) c.lookT = [0, 0.35];
    else if (ptr && (moving || ptrDown || near)) { c.lookT = toward(ptr.x, ptr.y); c.wasMoving = true; }
    else if (target?.kind === "type") c.lookT = toward(target.x, target.y);
    else if (target?.kind === "secret") c.lookT = [-0.85, -0.7];      // a password is being typed: BRIX politely looks away
    else {
      if (c.wasMoving) { c.wasMoving = false; c.gaze = "you"; c.nextGaze = T + 1.2 + Math.random() * 0.9; }   // the mouse stopped: look back at the student
      else if (T > c.nextGaze) {
        const p = Math.random();
        c.gaze = target ? (p < 0.55 ? "target" : p < 0.85 ? "you" : "around") : (p < 0.5 ? "you" : p < 0.75 ? "ptr" : "around");
        if (c.gaze === "around") c.around = [(Math.random() * 2 - 1) * 0.8, (Math.random() * 2 - 1) * 0.45];
        c.nextGaze = T + 1.6 + Math.random() * 2.4;
      }
      c.lookT = c.gaze === "target" && target ? toward(target.x, target.y) : c.gaze === "ptr" && ptr ? toward(ptr.x, ptr.y) : c.gaze === "around" ? c.around : [0, 0];
    }

    c.hov += ((near ? 1 : 0) - c.hov) * k;
    c.look[0] += (c.lookT[0] - c.look[0]) * k; c.look[1] += (c.lookT[1] - c.look[1]) * k;
    const nod = !calm && T - c.nodAt < 0.36 ? Math.sin((Math.PI * (T - c.nodAt)) / 0.36) : 0;
    put(c, "--lx", `${(c.look[0] * 11).toFixed(1)}px`);
    put(c, "--ly", `${(c.look[1] * 8).toFixed(1)}px`);
    put(c, "--lean", `${(calm ? 0 : c.look[0] * 3).toFixed(2)}deg`);
    put(c, "--ny", `${(nod * 7).toFixed(1)}px`);
    put(c, "--hov", c.hov.toFixed(2));
    const st = w.dataset.s;
    const talking = w.hasAttribute("data-talking");
    if (st === "speaking" || st === "listening" || talking) {
      const lvl = st === "speaking" || talking ? 0.35 + 0.5 * Math.abs(Math.sin(T * 7 + Math.sin(T * 2.3) * 3)) * Math.abs(Math.sin(T * 3.1)) : 0.18 + 0.22 * Math.abs(Math.sin(T * 5 + Math.sin(T * 1.7) * 2));
      w.querySelectorAll<SVGElement>(".sb").forEach((b, i) => { const v = 0.2 + 0.8 * Math.min(1, lvl * (0.65 + 0.55 * Math.abs(Math.sin(T * 9 + (i % 5) * 1.9)))); b.style.transform = `scaleY(${v.toFixed(3)})`; });
      const t = w.querySelector<SVGElement>(".talk"); if (t) t.style.transform = `scaleY(${(0.35 + lvl * 1.8).toFixed(3)})`;
    }
  }
}
export function register(c: Ctl) {
  if (!ctls.size) { LISTEN.forEach(([e, f]) => window.addEventListener(e, f, { passive: true })); lastTs = performance.now(); raf = requestAnimationFrame(loop); }
  ctls.add(c);
}
export function unregister(c: Ctl) {
  ctls.delete(c);
  if (!ctls.size) { cancelAnimationFrame(raf); LISTEN.forEach(([e, f]) => window.removeEventListener(e, f)); }
}

