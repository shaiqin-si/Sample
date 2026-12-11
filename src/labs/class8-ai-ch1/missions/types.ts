import type { ComponentType } from "react";
import type { LucideIcon } from "lucide-react";
import type { Mood } from "../core/guide";

/** What a step can do. Same as the sample's ctx. */
export type StepCtx = {
  say: (html: string, mood?: Mood) => void;
  mistake: () => void;
  /** The step is solved: BRIX says `html` and the green bar shows the Next button. */
  done: (html?: string) => void;
  goto: (step: number) => void;
  /** Change the one-line task in the activity header. */
  setTask: (html: string) => void;
  /** Change what the Hint button says. */
  setHint: (html: string) => void;
  /** Shared by all steps of one mission run (e.g. labels made in step 1, used in step 2). */
  state: Record<string, unknown>;
};

export type Step = {
  title: string;
  /** One short line in the activity header. */
  task: string;
  /** The key term shown in the BRIX panel: [word, meaning]. */
  term?: [string, string];
  /** What the Hint button says at the start of the step. */
  hint?: string;
  View?: ComponentType<{ ctx: StepCtx }>;
};

export type Mission = {
  id: string; num: number; title: string; sub: string; Icon: LucideIcon; color: string;
  /** Said on the mission-complete screen. */
  done: string;
  /** Key ideas, saved in Brain Notes. The first 3 show on the done screen. */
  notes: string[];
  steps: Step[];
};

export const isBuilt = (m: Mission) => m.steps.every((s) => !!s.View);
