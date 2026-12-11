/** The Score Predictor: a real, tiny rule learner, trained in the browser.
 *  It learns ONE rule of the form "clue 1 ≥ a AND clue 2 ≥ b AND ... = Above 75%, otherwise Below 75%" from labelled past students.
 *  Training tries every threshold that appears in the data for every clue it is allowed to use (its "settings"), plus "do not check
 *  this clue", and keeps the rule that gets the most training rows right. When two rules tie, it keeps the simpler one (fewer clues),
 *  then the one with the higher thresholds. A clue it cannot read (blank or words) counts as 0, as a careless program would.
 *  No answers are typed in: every rule, prediction and accuracy on screen comes from this code. */

export type Clue = "att" | "study" | "test" | "part" | "shoe";
export const CLUE_NAME: Record<Clue, string> = { att: "Attendance", study: "Study hours", test: "Test marks", part: "Takes part in class", shoe: "Shoe size" };

/** One student. Numbers may be missing (NaN) in raw data. `part` is 1 for Yes, 0 for No. `y` is the label: true = Above 75%. */
export type Row = Partial<Record<Clue, number>> & { y?: boolean };
export type Rule = { clues: Clue[]; t: Partial<Record<Clue, number>> };

const val = (r: Row, c: Clue) => { const v = r[c]; return v === undefined || Number.isNaN(v) ? 0 : v; };

/** What the rule says for one student: true = Above 75%. */
export const predict = (rule: Rule, r: Row) => rule.clues.every((c) => rule.t[c] === undefined || val(r, c) >= rule.t[c]!);

export const accuracy = (rule: Rule, rows: Row[]) => rows.filter((r) => predict(rule, r) === r.y).length;

/** Train on labelled rows, using only the clues switched on in `clues`. */
export function train(rows: Row[], clues: Clue[]): Rule & { right: number; tried: number } {
  // every value in the data is a possible threshold, except the smallest (">= smallest" is always true, the same as not checking)
  const options = clues.map((c) => [undefined, ...[...new Set(rows.map((r) => val(r, c)))].sort((a, b) => a - b).slice(1)] as (number | undefined)[]);
  let best: Rule & { right: number } = { clues, t: {}, right: -1 }, tried = 0;
  const walk = (k: number, t: Partial<Record<Clue, number>>) => {
    if (k === clues.length) {
      tried++;
      const rule = { clues, t: { ...t } }, right = accuracy(rule, rows);
      if (right > best.right || (right === best.right && stricter(t, best.t, clues))) best = { ...rule, right };
      return;
    }
    for (const o of options[k]!) walk(k + 1, o === undefined ? t : { ...t, [clues[k]!]: o });
  };
  walk(0, {});
  return { ...best, tried };
}

/** Tie-break: the rule that checks fewer clues wins; then the one with the higher thresholds, clue by clue in order. */
function stricter(a: Partial<Record<Clue, number>>, b: Partial<Record<Clue, number>>, clues: Clue[]) {
  const na = clues.filter((c) => a[c] !== undefined).length, nb = clues.filter((c) => b[c] !== undefined).length;
  if (na !== nb) return na < nb;
  for (const c of clues) { const x = a[c] ?? -Infinity, y = b[c] ?? -Infinity; if (x !== y) return x > y; }
  return false;
}

/** The rule in words, e.g. "Attendance 80% or more AND Study hours 2 or more". */
export function ruleText(rule: Rule) {
  const parts = rule.clues.filter((c) => rule.t[c] !== undefined).map((c) => {
    const v = rule.t[c]!;
    if (c === "part") return v >= 1 ? "takes part in class" : "";
    if (c === "att") return `attendance <b>${v}% or more</b>`;
    if (c === "study") return `study <b>${v} hours or more</b>`;
    if (c === "test") return `test marks <b>${v} or more</b>`;
    return `shoe size <b>${v} or more</b>`;
  }).filter(Boolean);
  return parts.length ? parts.join(" AND ") : "everyone";
}
