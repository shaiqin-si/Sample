/** Saved progress for this lab, in this browser only. One small object in localStorage. */
import { classroomMode } from "./gate";
import { report } from "../../../labBridge";
import { useSyncExternalStore } from "react";

export type Progress = {
  checkpoints?: Record<string, { step: number; mistakes: number }>;
  stars: Record<string, number>;   // best stars per mission id (1-3)
  done: Record<string, boolean>;   // missions finished at least once
  unlockAll: boolean;              // teacher switch: every mission open
  greeted: boolean;                // has seen BRIX's first hello
};

const workspace = new URLSearchParams(location.search).get("workspace");
const preview = new URLSearchParams(location.search).get("mode") === "preview";
const KEY = "oathwell.c8-ai-ch1-lifecycle.v1" + (workspace ? "/" + encodeURIComponent(workspace) : "");
const FRESH: Progress = { stars: {}, done: {}, unlockAll: false, greeted: false };

function load(): Progress {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "null") as Partial<Progress> | null;
    return raw && typeof raw === "object" ? { ...FRESH, ...raw } : { ...FRESH };
  } catch {
    return { ...FRESH };
  }
}

let state = preview ? { ...FRESH } : load();
const subs = new Set<() => void>();

export const getProgress = () => state;

export function updateProgress(change: (p: Progress) => Progress) {
  state = change(state);
  try { if (!preview) localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage blocked: progress lives for this visit only */ }
  subs.forEach((f) => f());
}

export function saveCheckpoint(id: string, step: number, mistakes: number) {
  if (!classroomMode) return;
  updateProgress(p => ({ ...p, checkpoints: { ...p.checkpoints, [id]: { step, mistakes } } }));
}

/** Clear stars and missions. */
export const resetProgress = () => updateProgress(() => ({ ...FRESH }));

export function useProgress() {
  return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, getProgress);
}

/** Stars from mistakes, as in the sample: 0-1 mistakes = 3, 2-4 = 2, 5 or more = 1. */
export const starsFor = (mistakes: number) => (mistakes <= 1 ? 3 : mistakes <= 4 ? 2 : 1);

export function completeMission(missionId: string, mistakes: number) {
  const stars = starsFor(mistakes);
  updateProgress(p => {
    const checkpoints = { ...p.checkpoints };
    delete checkpoints[missionId];
    return { ...p, checkpoints, stars: { ...p.stars, [missionId]: Math.max(p.stars[missionId] ?? 0, stars) },
      done: { ...p.done, [missionId]: true } };
  });
  report({ type: "OATHWELL_COMPLETE", missionId, stars });
  return stars;
}

window.addEventListener('storage', event => {
  if (!preview && (event.key === KEY || event.key === null)) { state = load(); subs.forEach(f => f()); }
});
