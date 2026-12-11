/** Brain Notes: the revision sheet, in the activity panel. A mission's key ideas open when it is finished. */
import { Lock } from "lucide-react";
import { useEffect, useState, type CSSProperties, type KeyboardEvent } from "react";
import type { Go } from "../App";
import { say, setHint } from "../core/guide";
import { useProgress } from "../core/store";
import { MISSIONS } from "../missions";
import { Img, Rich, Stars } from "../ui/bits";
import { Back, Right, Title } from "../ui/Head";
import { Work } from "../ui/Lab";
import css from "./notes.module.css";

export function Notes({ go }: { go: Go }) {
  const p = useProgress();
  const n = MISSIONS.filter((m) => p.done[m.id]).length;
  useEffect(() => {
    say(n ? `These are your <b>Brain Notes</b>: key ideas from <b>${n}</b> mission${n > 1 ? "s" : ""}. Read them before a test!`
      : "Your Brain Notes are empty. Finish <b>Mission 1</b> to unlock your first notes!", n ? "happy" : "think");
    setHint("Pick a mission on the left to read its key ideas. Each finished mission unlocks its notes.");
  }, [n]);

  const head = (
    <>
      <Back onClick={() => go({ kind: "map" })} />
      <Title h="Brain Notes" />
      <Right><span className={css.count}>{n} of {MISSIONS.length} unlocked</span></Right>
    </>
  );
  const firstOpen = MISSIONS.findIndex((m) => p.done[m.id]);
  const [sel, setSel] = useState(firstOpen < 0 ? 0 : firstOpen);
  const m = MISSIONS[sel] ?? MISSIONS[0]!;
  const open = !!p.done[m.id];
  const onKey = (e: KeyboardEvent) => {
    const d = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const i = (sel + d + MISSIONS.length) % MISSIONS.length;
    setSel(i);
    (document.querySelector(`[data-note-tab="${i}"]`) as HTMLElement | null)?.focus();
  };
  return (
    <Work head={head} bodyClass={css.body}>
      <nav className={css.list} aria-label="Missions" onKeyDown={onKey}>
        {MISSIONS.map((x, i) => {
          const ok = !!p.done[x.id];
          return (
            <button key={x.id} type="button" data-note-tab={i} aria-pressed={i === sel} tabIndex={i === sel ? 0 : -1}
              className={`${css.tab} ${i === sel ? css.on : ""} ${ok ? "" : css.locked}`} style={{ "--c": x.color } as CSSProperties}
              onClick={() => setSel(i)}>
              <span className={css.thumb}><Img name={`cover-${x.id}`} alt="" /></span>
              <span className={css.t}><span className={css.num}>Mission {x.num}</span><b>{x.title}</b></span>
              {ok ? <Stars n={p.stars[x.id] ?? 0} size={11} /> : <Lock size={13} className={css.lockIc} />}
            </button>
          );
        })}
      </nav>
      <section key={m.id} className={`${css.card} ${open ? "" : css.locked} ${m.notes.length > 6 ? css.many : ""}`} style={{ "--c": m.color } as CSSProperties}>
        <header className={css.hd}>
          <span className={css.big}><Img name={`cover-${m.id}`} alt="" /></span>
          <span className={css.t}><span className="kicker">Mission {m.num}</span><b className={css.h}>{m.title}</b></span>
          {open && <Stars n={p.stars[m.id] ?? 0} size={18} />}
        </header>
        {open ? <ul>{m.notes.map((t) => <li key={t}><Rich html={t} /></li>)}</ul>
          : <p className={css.lk}><Lock size={18} /> Finish Mission {m.num} to unlock its notes.</p>}
      </section>
    </Work>
  );
}
