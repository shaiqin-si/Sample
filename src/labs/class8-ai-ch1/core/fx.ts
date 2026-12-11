/** Small one-off effects on DOM elements. No React here. */

/* One-off effects with the Web Animations API, so they never fight an element's own CSS animation. */
const run = (el: Element | null | undefined, frames: Keyframe[], ms: number) => {
  if (!el || reducedMotion()) return;
  try { el.animate(frames, { duration: ms, easing: "ease" }); } catch { /* old browser: no effect */ }
};
export const shake = (el: Element | null | undefined) =>
  run(el, [{ translate: "0" }, { translate: "-7px" }, { translate: "7px" }, { translate: "-6px" }, { translate: "6px" }, { translate: "0" }], 420);
export const flash = (el: Element | null | undefined, kind: "good" | "bad" = "good") => {
  const c = kind === "good" ? "34 160 107" : "214 69 69";
  run(el, [{ boxShadow: `0 0 0 0 rgb(${c} / .7)` }, { boxShadow: `0 0 0 16px rgb(${c} / 0)` }], 650);
};
export const popIn = (el: Element | null | undefined) => run(el, [{ scale: ".75", opacity: 0 }, { scale: "1", opacity: 1 }], 380);

export const reducedMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

/** Confetti from the top of the window. */
export function confetti(n = 70) {
  if (reducedMotion()) return;
  const cols = ["#1fa98e", "#3fbfa6", "#f5b400", "#4b97e2", "#8d68da", "#f472b6", "#94a3b8"];
  for (let i = 0; i < n; i++) {
    const c = document.createElement("i");
    c.className = "confetti";
    c.style.left = `${Math.random() * 100}%`;
    c.style.background = cols[i % cols.length]!;
    c.style.animationDelay = `${Math.random() * 0.5}s`;
    c.style.animationDuration = `${1.8 + Math.random() * 1.4}s`;
    c.style.setProperty("--rot", `${Math.random() * 720 - 360}deg`);
    c.style.setProperty("--drift", `${Math.random() * 160 - 80}px`);
    document.body.appendChild(c);
    window.setTimeout(() => c.remove(), 3800);
  }
}

/** A short message at the bottom of the window. */
export function toast(text: string) {
  document.querySelectorAll(".toast").forEach((t) => t.remove());
  const d = document.createElement("div");
  d.className = "toast";
  d.setAttribute("role", "status");
  d.textContent = text;
  document.body.appendChild(d);
  window.setTimeout(() => d.remove(), 2400);
}

export const shuffle = <T,>(a: readonly T[]): T[] => {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j]!, b[i]!]; }
  return b;
};
