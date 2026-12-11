import { useEffect, useRef, useState } from "react";

/** A stopwatch for race steps: start() and stop() (stop returns the time in ms). */
export function useWatch() {
  const [ms, setMs] = useState(0);
  const t0 = useRef<number | null>(null);
  const id = useRef<number | null>(null);
  const start = () => { t0.current = performance.now(); setMs(0); id.current = window.setInterval(() => setMs(performance.now() - t0.current!), 100); };
  const stop = () => {
    if (id.current) window.clearInterval(id.current);
    id.current = null;
    const v = t0.current ? performance.now() - t0.current : 0;
    setMs(v);
    return v;
  };
  useEffect(() => () => { if (id.current) window.clearInterval(id.current); }, []);
  return { ms, start, stop };
}

export const secs = (ms: number) => (ms / 1000).toFixed(1);
