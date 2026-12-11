/** Saved progress for this lab, in this browser only. One small object in localStorage. */
import { useSyncExternalStore } from "react";

export type Progress = {
  stars: Record<string, number>;   // best stars per mission id (1-3)
  done: Record<string, boolean>;   // missions finished at least once
  unlockAll: boolean;              // teacher switch: every mission open
  greeted: boolean;                // has seen BRIX's first hello
};

const KEY = "oathwell.c8-ai-ch1-lifecycle.v1";
const FRESH: Progress = { stars: {}, done: {}, unlockAll: false, greeted: false };

function load(): Progress {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "null") as Partial<Progress> | null;
    return raw && typeof raw === "object" ? { ...FRESH, ...raw } : { ...FRESH };
  } catch {
    return { ...FRESH };
  }
}

let state = load();
const subs = new Set<() => void>();

export const getProgress = () => state;

export function updateProgress(change: (p: Progress) => Progress) {
  state = change(state);
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage blocked: progress lives for this visit only */ }
  subs.forEach((f) => f());
}

/** Clear stars and missions. */
export const resetProgress = () => updateProgress(() => ({ ...FRESH }));

export function useProgress() {
  return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, getProgress);
}

/** Stars from mistakes, as in the sample: 0-1 mistakes = 3, 2-4 = 2, 5 or more = 1. */
export const starsFor = (mistakes: number) => (mistakes <= 1 ? 3 : mistakes <= 4 ? 2 : 1);
