import { useCallback, useEffect, useRef } from "react";

/** setTimeout that is cancelled when the screen or step goes away. */
export function useLater() {
  const ids = useRef<number[]>([]);
  useEffect(() => () => { ids.current.forEach((id) => window.clearTimeout(id)); ids.current = []; }, []);
  const later = useCallback((fn: () => void, ms: number) => { const id = window.setTimeout(fn, ms); ids.current.push(id); return id; }, []);
  const wait = useCallback((ms: number) => new Promise<void>((r) => later(r, ms)), [later]);
  return { later, wait };
}
