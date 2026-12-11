/** The AI Club's student data (from the sample), as rows the Score Predictor can learn from. `y` = Above 75%. */
import type { Row } from "./rules";

const row = (att: number, study: number, test: number, part: "Yes" | "No", y: "A" | "B"): Row => ({ att, study, test, part: part === "Yes" ? 1 : 0, y: y === "A" });

/** The 10 clean past students (Mission 5 after cleaning; Missions 6 and 7 train on them). */
export const TRAIN10 = [
  row(90, 3, 78, "Yes", "A"), row(60, 1, 55, "No", "B"), row(80, 2, 70, "Yes", "A"), row(95, 3.5, 88, "Yes", "A"), row(72, 1.5, 64, "Yes", "B"),
  row(85, 2.5, 74, "Yes", "A"), row(88, 1, 72, "Yes", "B"), row(65, 2.5, 68, "No", "B"), row(92, 2, 81, "Yes", "A"), row(78, 3, 76, "Yes", "B"),
];
/** 10 new students A to J for the test (A and B are the textbook's Students 4 and 5). */
export const NEW10 = [
  row(82, 2.5, 77, "Yes", "A"), row(70, 1.5, 62, "No", "B"), row(91, 3, 85, "Yes", "A"), row(86, 2.5, 58, "No", "B"), row(84, 3, 64, "Yes", "B"),
  row(93, 2, 81, "Yes", "A"), row(76, 3, 80, "Yes", "A"), row(65, 1, 55, "No", "B"), row(88, 2.5, 73, "Yes", "A"), row(79, 1.5, 66, "No", "B"),
];
export const NEW_IDS = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];
/** The 2023-24 records added in Mission 8. Rows 3 and 6 have impossible values (180% attendance, 720 marks). */
export const D2023 = [
  row(91, 3, 84, "Yes", "A"), row(87, 2.5, 61, "Yes", "B"), row(180, 2, 75, "Yes", "A"), row(83, 3, 79, "No", "B"), row(66, 1, 52, "No", "B"),
  row(95, 2, 720, "Yes", "A"), row(82, 2, 74, "Yes", "A"), row(89, 3, 63, "No", "B"), row(74, 1.5, 60, "Yes", "B"), row(90, 2.5, 80, "Yes", "A"),
];
export const BAD2023 = [2, 5];
/** The 18 clean students model v1.5 and v2 learn from (Mission 8 onward): the 10 past students + the 8 correct 2023-24 rows. */
export const CLEAN18 = [...TRAIN10, ...D2023.filter((_, i) => !BAD2023.includes(i))];

/** Mission 5's raw sheet, as a careless program reads it: words and blanks become 0, the duplicate stays, the impossible values stay,
 *  and Shoe size is a clue. Columns: student, attendance, study hours, test marks, takes part, shoe size, final exam %. `NaN` = cannot read.
 *  The shoe sizes are this lab's own (the sample's differ): here they happen to line up with the marks, so the raw model learns a fake pattern. */
export const RAW_SHEET: { id: string; s: number; att: string; study: string; test: string; part: string; shoe: string; fin: string }[] = [
  { id: "3", s: 3, att: "80%", study: "2", test: "70", part: "Yes", shoe: "8", fin: "77" },
  { id: "1", s: 1, att: "90%", study: "three hours", test: "78", part: "Yes", shoe: "9", fin: "84" },
  { id: "6a", s: 6, att: "85%", study: "2.5 hrs", test: "74", part: "Yes", shoe: "8", fin: "80" },
  { id: "2", s: 2, att: "60%", study: "1 hours", test: "55", part: "No", shoe: "6", fin: "58" },
  { id: "9", s: 9, att: "92%", study: "2", test: "810", part: "Yes", shoe: "9", fin: "86" },
  { id: "6b", s: 6, att: "85%", study: "2.5 hrs", test: "74", part: "Yes", shoe: "8", fin: "80" },
  { id: "5", s: 5, att: "72%", study: "", test: "64", part: "Yes", shoe: "7", fin: "66" },
  { id: "10", s: 10, att: "78%", study: "3", test: "76", part: "Yes", shoe: "6", fin: "73" },
  { id: "4", s: 4, att: "195%", study: "3.5", test: "88", part: "Yes", shoe: "10", fin: "91" },
  { id: "8", s: 8, att: "", study: "2.5", test: "68", part: "No", shoe: "5", fin: "62" },
  { id: "7", s: 7, att: "88%", study: "1", test: "72", part: "Yes", shoe: "7", fin: "70" },
];
const num = (v: string) => (v.trim() === "" ? NaN : Number(v.replace("%", "")));
/** The raw sheet as learner rows (label from the final exam %). */
export const RAW_ROWS: Row[] = RAW_SHEET.map((r) => ({ att: num(r.att), study: num(r.study), test: num(r.test), part: r.part === "Yes" ? 1 : 0, shoe: num(r.shoe), y: num(r.fin) > 75 }));
/** The 4 new students for the garbage-in test (A, B, C, F of the test set), with the shoe sizes the raw model asks for. */
export const GIGO_TEST = [0, 1, 2, 5].map((i, k) => ({ id: NEW_IDS[i]!, ...NEW10[i]!, shoe: [6, 9, 8, 7][k]! }));
