/** Mission complete, in the activity panel: stars, the rule, the next mission, and 3 key ideas (saved to Brain Notes). */
import { ArrowRight, BookOpenText, RotateCcw } from "lucide-react";
import { useEffect } from "react";
import type { Go } from "../App";
import { useMissionLimit } from "../core/gate";
import { confetti } from "../core/fx";
import { say, setHint } from "../core/guide";
import { SFX } from "../core/sound";
import { MISSIONS, missionById } from "../missions";
import { Rich, Stars } from "../ui/bits";
import { Back, Tag, Title } from "../ui/Head";
import { Work } from "../ui/Lab";
import css from "./done.module.css";

export function DoneScreen({ id, stars, mistakes, go }: { id: string; stars: number; mistakes: number; go: Go }) {
  const m = missionById(id)!;
  const limit = useMissionLimit();
  const next = m.num < limit ? MISSIONS[MISSIONS.indexOf(m) + 1] : undefined;
  useEffect(() => {
    confetti(stars === 3 ? 90 : 60);
    say(`Great work! You earned <b>${stars} star${stars > 1 ? "s" : ""}</b>.${next ? ` <b>Mission ${next.num}</b> is now open.` : (m.num === MISSIONS.length ? " That was the last mission!" : " You have reached the current mission limit.")}`, "wow");
    setHint(next ? `Press <b>Next: Mission ${next.num}</b> to keep going, or <b>Play again</b> to try for more stars.` : "Press <b>See my lifecycle</b> to see the ring complete, then open <b>Brain Notes</b> to revise.");
  }, [stars, next, m.num]);

  const goNext = () => { SFX.click(); go(next ? { kind: "map", open: next.id, stamped: m.id, msg: `Mission ${m.num} done! Next up: <b>Mission ${next.num}: ${next.title}</b>.` } : { kind: "map", open: m.id, stamped: m.id }); };
  const head = (
    <>
      <Back onClick={() => go({ kind: "map", open: m.id, stamped: m.id })} />
      <Tag color="var(--ok)">COMPLETE</Tag>
      <Title h={`Mission ${m.num}: ${m.title}`} />
    </>
  );
  return (
    <Work head={head}>
      <div className={css.box}>
        <Stars n={stars} size={60} className={css.big} />
        <h2>Mission complete!</h2>
        <p className={css.msg}><Rich html={m.done} /></p>
        <div className={css.rule}>{mistakes} mistake{mistakes === 1 ? "" : "s"} · 0–1 = 3 stars, 2–4 = 2 stars, 5 or more = 1 star</div>
        <div className={css.row}>
          <button className="btn" type="button" onClick={() => { SFX.click(); go({ kind: "mission", id: m.id, run: Date.now() }); }}><RotateCcw size={17} /> Play again</button>
          <button className="btn btn-go btn-pulse" type="button" onClick={goNext} autoFocus>
            {next ? <>Next: Mission {next.num}, {next.title} <ArrowRight size={18} /></> : <><BookOpenText size={18} /> See my lifecycle</>}
          </button>
        </div>
        <div className={css.ideas}>
          {m.notes.slice(0, 3).map((t, k) => <div key={t} style={{ animationDelay: `${300 + k * 90}ms` }}><span className="kicker">Key idea {k + 1}</span><Rich html={t} /></div>)}
        </div>
        <div className={css.rule}>Saved in your Brain Notes.</div>
      </div>
    </Work>
  );
}
