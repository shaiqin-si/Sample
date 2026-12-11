/** Pieces of the activity header row: back to the map, a coloured tag, a title with a task line, and the step pills. */
import { ArrowLeft, Check } from "lucide-react";
import { Fragment, type ReactNode } from "react";
import { SFX } from "../core/sound";
import { Rich } from "./bits";
import css from "./head.module.css";

export const Back = ({ onClick, label = "Map" }: { onClick: () => void; label?: string }) => (
  <button className={css.back} type="button" onClick={() => { SFX.click(); onClick(); }}><ArrowLeft size={16} /> {label}</button>
);

export const Tag = ({ color, children }: { color: string; children: ReactNode }) => <span className={css.tag} style={{ background: color }}>{children}</span>;

export const Title = ({ h, task }: { h: string; task?: string }) => (
  <div className={css.ttl}><span className={css.h}>{h}</span>{task && <span className={css.task}><Rich html={task} /></span>}</div>
);

export const Right = ({ children }: { children: ReactNode }) => <div className={css.right}>{children}</div>;

export function Pills({ steps, at }: { steps: string[]; at: number }) {
  return (
    <ol className={css.pills} aria-label="Steps">
      {steps.map((s, k) => (
        <Fragment key={s}>
          {k > 0 && <li className={css.sep} aria-hidden="true" />}
          <li className={k < at ? css.ok : k === at ? css.now : ""} {...(k === at ? { "aria-current": "step" as const } : {})}>
            <i>{k < at ? <Check size={11} strokeWidth={3.4} /> : k + 1}</i>{s}
          </li>
        </Fragment>
      ))}
    </ol>
  );
}
