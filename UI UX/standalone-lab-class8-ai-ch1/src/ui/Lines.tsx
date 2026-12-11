/** A simple line graph drawn as UI (SVG). Used for the charts students read in Missions 9 and 10. */
export type Series = { vals: number[]; color: string };

export function Lines({ w, h, labels, series, min = 0, max, step, pad = [40, 10, 10, 26], dots = true, size = 12, className = "", label }: {
  w: number; h: number; labels: string[]; series: Series[]; min?: number; max: number; step: number;
  /** Space for the axes: [left, right, top, bottom]. */
  pad?: [number, number, number, number];
  dots?: boolean; size?: number; className?: string; label: string;
}) {
  const [l, r, t, b] = pad, iw = w - l - r, ih = h - t - b, n = labels.length;
  const X = (i: number) => l + (n === 1 ? iw / 2 : (i / (n - 1)) * iw);
  const Y = (v: number) => t + ih - ((v - min) / (max - min)) * ih;
  const ticks: number[] = [];
  for (let v = min; v <= max + 1e-9; v += step) ticks.push(v);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={className} role="img" aria-label={label}>
      {ticks.map((v) => (
        <g key={v}>
          <line x1={l} x2={w - r} y1={Y(v)} y2={Y(v)} stroke="#e3e8ee" strokeWidth={1.2} />
          <text x={l - 6} y={Y(v) + size * 0.35} textAnchor="end" fontSize={size} fontWeight={700} fill="#6b7685">{v}</text>
        </g>
      ))}
      {labels.map((s, i) => s && <text key={i} x={X(i)} y={h - b + size + 5} textAnchor="middle" fontSize={size} fontWeight={800} fill="#334155">{s}</text>)}
      <path d={`M${l} ${t - 2}V${t + ih}H${w - r}`} fill="none" stroke="#5b6675" strokeWidth={2} />
      {series.map((s, k) => (
        <g key={k}>
          <polyline points={s.vals.map((v, i) => `${X(i)},${Y(v)}`).join(" ")} fill="none" stroke={s.color} strokeWidth={Math.max(2.5, size / 4)} strokeLinejoin="round" strokeLinecap="round" />
          {dots && s.vals.map((v, i) => <circle key={i} cx={X(i)} cy={Y(v)} r={size / 3 + 1.5} fill="#fff" stroke={s.color} strokeWidth={2.5} />)}
        </g>
      ))}
    </svg>
  );
}
