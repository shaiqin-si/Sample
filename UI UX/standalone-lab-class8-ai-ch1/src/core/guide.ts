/** The BRIX panel and the green "step done" bar. Any screen or step can call these. BRIX's words are text only. */
import { useSyncExternalStore } from "react";

export type Mood = "happy" | "think" | "wow" | "sad" | "hello";
export type Next = { title: string; text: string; label: string; fn: () => void };

type Guide = {
  html: string; mood: Mood; n: number;
  /** A key term shown under BRIX's words during a mission. */
  term: null | [string, string];
  /** What the Hint button says. */
  hint: string;
  next: null | Next;
};

let g: Guide = { html: "", mood: "happy", n: 0, term: null, hint: "", next: null };
const subs = new Set<() => void>();
const set = (patch: Partial<Guide>) => { g = { ...g, ...patch }; subs.forEach((f) => f()); };

/** BRIX says a line. Only <b>bold</b> markup is used in lines. */
export const say = (html: string, mood: Mood = "happy") => set({ html, mood, n: g.n + 1 });
export const setTerm = (term: null | [string, string]) => set({ term });
export const setHint = (hint: string) => { if (g.hint !== hint) set({ hint }); };
export const sayHint = () => say(`<b>Hint:</b> ${g.hint || "Look at the task line at the top of the activity."}`, "think");

/** Show the green bar at the bottom of the activity. Enter presses its button. */
export const showNext = (next: Next) => set({ next });
export const hideNext = () => { if (g.next) set({ next: null }); };

export function useGuide() {
  return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => g);
}
