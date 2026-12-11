/** A bar the student drags up or down to set a number (the sample's barCtl). Mouse, touch and the arrow keys all work.
 *  Grid lines with numbers sit behind it, so the student can read the value they chose. */
import { useRef, type CSSProperties, type KeyboardEvent, type PointerEvent as RPointerEvent } from "react";
import css from "./dragbar.module.css";

export function DragBar({ value, max, onChange, locked = false, grid = [], fmt = String, label, color = "var(--brand-500)", className = "" }: {
  value: number; max: number; onChange: (v: number) => void; locked?: boolean;
  /** Values to draw a grid line at. */
  grid?: number[];
  /** How a grid line's number is written (e.g. 7 -> "70%"). */
  fmt?: (g: number) => string;
  label: string; color?: string; className?: string;
}) {
  const track = useRef<HTMLDivElement>(null);
  const at = (y: number) => {
    const r = track.current!.getBoundingClientRect();
    return Math.max(0, Math.min(max, Math.round(((r.bottom - y) / r.height) * max)));
  };
  const down = (e: RPointerEvent<HTMLDivElement>) => {
    if (locked) return;
    e.preventDefault();
    const el = e.currentTarget;
    try { el.setPointerCapture(e.pointerId); } catch { /* old browser */ }
    onChange(at(e.clientY));
    const move = (ev: PointerEvent) => onChange(at(ev.clientY));
    const up = () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up); };
    el.addEventListener("pointermove", move); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
  };
  const keys = (e: KeyboardEvent<HTMLDivElement>) => {
    if (locked || (e.key !== "ArrowUp" && e.key !== "ArrowDown")) return;
    e.preventDefault(); e.stopPropagation();
    onChange(Math.max(0, Math.min(max, value + (e.key === "ArrowUp" ? 1 : -1))));
  };
  return (
    <div ref={track} className={`${css.track} ${locked ? css.locked : ""} ${className}`} style={{ "--bc": color } as CSSProperties}
      role="slider" tabIndex={locked ? -1 : 0} aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} aria-valuetext={fmt(value)} aria-disabled={locked}
      onPointerDown={down} onKeyDown={keys}>
      {grid.map((g) => <span key={g} className={css.gl} style={{ bottom: `${(g / max) * 100}%` }}><em>{fmt(g)}</em></span>)}
      <i className={css.bar} style={{ height: `${(value / max) * 100}%` }}>{!locked && <b className={css.grip} aria-hidden="true" />}</i>
    </div>
  );
}
