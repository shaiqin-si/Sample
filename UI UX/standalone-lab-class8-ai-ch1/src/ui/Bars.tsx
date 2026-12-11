/** A simple bar chart drawn as UI (HTML and CSS, so it scales cleanly at any size).
 *  Values may be negative: bars below zero hang down from the zero line. */
import type { ReactNode } from "react";
import css from "./bars.module.css";

export function Bars({ labels, vals, colors = "#3b6fd8", min = 0, max, step, yTitle, xTitle, showVals = true, className = "", extra, onBar, slot }: {
  labels: string[];
  vals: number[];
  colors?: string | string[];
  min?: number;
  max: number;
  step: number;
  yTitle?: string;
  xTitle?: string;
  showVals?: boolean;
  className?: string;
  /** Drawn inside the plot area, over the bars (e.g. a flag or a line). */
  extra?: ReactNode;
  /** Makes each bar a button (e.g. "click the busiest day"). */
  onBar?: (i: number, el: HTMLElement) => void;
  /** Extra attributes for a bar's column, e.g. to make it a drop zone. */
  slot?: (i: number) => Record<string, unknown> | undefined;
}) {
  const range = max - min;
  const pct = (v: number) => ((v - min) / range) * 100;
  const zero = pct(0);
  const ticks: number[] = [];
  for (let t = min; t <= max + 1e-9; t += step) ticks.push(Math.round(t * 100) / 100);
  const col = (i: number) => (Array.isArray(colors) ? colors[i % colors.length]! : colors);
  return (
    <div className={`${css.chart} ${className}`} role="img" aria-label={`Bar chart: ${labels.map((l, i) => `${l} ${vals[i]}`).join(", ")}`}>
      {yTitle && <span className={css.yT}>{yTitle}</span>}
      <div className={css.yAx}>{ticks.map((t) => <span key={t} style={{ bottom: `${pct(t)}%` }}>{t}</span>)}</div>
      <div className={css.plot}>
        {ticks.map((t) => <i key={t} className={t === 0 ? css.zero : css.grid} style={{ bottom: `${pct(t)}%` }} />)}
        <div className={css.cols}>
          {vals.map((v, i) => {
            const neg = v < 0;
            const st = neg ? { bottom: `${pct(v)}%`, height: `${zero - pct(v)}%` } : { bottom: `${zero}%`, height: `${pct(v) - zero}%` };
            return (
              <div key={i} className={css.slot} {...slot?.(i)}>
                <span className={`${css.bar} ${neg ? css.neg : ""}`} style={{ ...st, background: col(i) }} />
                {onBar && <button type="button" className={css.hit} onClick={(e) => onBar(i, e.currentTarget)} aria-label={`${labels[i]}: ${vals[i]}`} />}
                {showVals && <b className={css.val} style={neg ? { bottom: `${pct(v)}%`, transform: "translate(-50%, 110%)" } : { bottom: `${pct(Math.max(v, 0))}%` }}>{v}</b>}
              </div>
            );
          })}
        </div>
        {extra}
      </div>
      <div className={css.xAx}>{labels.map((l, i) => <span key={i}>{l}</span>)}</div>
      {xTitle && <span className={css.xT}>{xTitle}</span>}
    </div>
  );
}
