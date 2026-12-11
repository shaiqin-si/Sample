/** Nani's tiffin guesser (Mission 1): a real, tiny learning program.
 *  For each day it looks at the orders of the most recent weeks and predicts their average, rounded.
 *  Nothing is written in by hand: change the past weeks and its guess changes. */

export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

/** Orders per day, one row per week (Mon..Sat). Weeks 1-3 are the sample's; weeks 4-5 are this lab's. */
export const WEEKS: number[][] = [
  [30, 22, 21, 23, 22, 12],
  [31, 21, 22, 22, 23, 11],
  [29, 23, 22, 21, 22, 12],
  [30, 22, 22, 28, 23, 12],
  [30, 22, 22, 28, 21, 12],
];

/** How many recent weeks the guesser looks at. */
export const LOOKBACK = 2;

/** Predicts next week from the last `look` weeks of `weeks`: per-day average, rounded. */
export function guessNext(weeks: number[][], look = LOOKBACK): number[] {
  const recent = weeks.slice(-look);
  return DAYS.map((_, d) => Math.round(recent.reduce((s, w) => s + w[d]!, 0) / recent.length));
}
