/** Drag and drop for mouse and touch, with a click fallback: click a thing, then click where it goes.
 *  A drop zone is any element with `data-dz`. Add `data-dz-off` to switch a zone off.
 *  `onDrop(zone)` returns true when the drop is accepted; otherwise the item flies back. */
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { SFX } from "../core/sound";

export type DropFn = (zone: HTMLElement) => boolean;
type Picked = { el: HTMLElement; drop: () => DropFn; sticky: boolean };
let picked: Picked | null = null;

export function unpick() {
  picked?.el.classList.remove("is-picked");
  picked = null;
  document.querySelectorAll(".dz-ready").forEach((z) => z.classList.remove("dz-ready"));
}

function zoneAt(x: number, y: number): HTMLElement | null {
  for (const e of document.elementsFromPoint(x, y)) {
    const z = (e as HTMLElement).closest<HTMLElement>("[data-dz]");
    if (z && !z.hasAttribute("data-dz-off")) return z;
  }
  return null;
}

// one listener for the click fallback: picked item + click on a zone = drop
if (typeof document !== "undefined") {
  document.addEventListener("click", (e) => {
    if (!picked) return;
    const t = e.target as HTMLElement;
    if (t.closest(".drag:not(.is-locked)")) return; // a locked item (e.g. a card already placed) counts as part of its zone
    const z = t.closest<HTMLElement>("[data-dz]");
    if (z && !z.hasAttribute("data-dz-off")) {
      const p = picked, ok = p.drop()(z);
      if (ok && !p.sticky) unpick();
    } else if (!t.closest("[data-keep-pick]")) unpick();
  });
}

export function Drag({ onDrop, sticky = false, locked = false, className = "", style, children, label, data }: {
  onDrop: DropFn; sticky?: boolean; locked?: boolean; className?: string; style?: CSSProperties; children: ReactNode;
  label?: string; data?: Record<string, string>;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const drop = useRef(onDrop);
  useEffect(() => { drop.current = onDrop; });
  useEffect(() => () => { if (picked?.el === ref.current) unpick(); }, []);

  const down = (e: React.PointerEvent<HTMLDivElement>) => {
    const node = ref.current;
    if (!node || locked || e.button > 0) return;
    e.preventDefault();
    const sx = e.clientX, sy = e.clientY, r = node.getBoundingClientRect();
    let ghost: HTMLElement | null = null, moved = false, over: HTMLElement | null = null;
    try { node.setPointerCapture(e.pointerId); } catch { /* old browser */ }

    const move = (ev: PointerEvent) => {
      const dx = ev.clientX - sx, dy = ev.clientY - sy;
      if (!moved && Math.hypot(dx, dy) < 7) return;
      if (!moved) {
        moved = true; unpick();
        ghost = node.cloneNode(true) as HTMLElement;
        ghost.classList.add("drag-ghost");
        ghost.classList.remove("is-picked");
        Object.assign(ghost.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
        document.body.appendChild(ghost);
        node.classList.add("is-dragging");
        SFX.click();
      }
      ghost!.style.transform = `translate(${dx}px, ${dy}px) rotate(2deg) scale(1.03)`;
      const z = zoneAt(ev.clientX, ev.clientY);
      if (z !== over) { over?.classList.remove("dz-over"); z?.classList.add("dz-over"); over = z; }
    };
    const up = (ev: PointerEvent) => {
      node.removeEventListener("pointermove", move);
      node.removeEventListener("pointerup", up);
      node.removeEventListener("pointercancel", up);
      over?.classList.remove("dz-over");
      if (!moved) {
        if (ev.type !== "pointerup") return;
        if (picked?.el === node) { unpick(); return; }
        // something else is picked and this item sits inside another drop zone: the click means "drop it in this zone"
        const host = node.parentElement?.closest<HTMLElement>("[data-dz]");
        if (picked && host && !host.hasAttribute("data-dz-off") && !host.contains(picked.el)) {
          const p = picked, ok = p.drop()(host);
          if (ok && !p.sticky) unpick();
          return;
        }
        unpick();
        picked = { el: node, drop: () => drop.current, sticky };
        node.classList.add("is-picked");
        document.querySelectorAll("[data-dz]:not([data-dz-off])").forEach((z) => z.classList.add("dz-ready"));
        SFX.click();
        return;
      }
      node.classList.remove("is-dragging");
      const z = ev.type === "pointerup" ? zoneAt(ev.clientX, ev.clientY) : null;
      const ok = z ? drop.current(z) : false;
      const gh = ghost!;
      if (ok) gh.remove();
      else {
        gh.style.transition = "transform .25s ease";
        gh.style.transform = "translate(0px, 0px)";
        window.setTimeout(() => gh.remove(), 270);
      }
    };
    node.addEventListener("pointermove", move);
    node.addEventListener("pointerup", up);
    node.addEventListener("pointercancel", up);
  };

  const key = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    e.stopPropagation();
    const node = ref.current!;
    if (picked?.el === node) { unpick(); return; }
    unpick();
    picked = { el: node, drop: () => drop.current, sticky };
    node.classList.add("is-picked");
    document.querySelectorAll("[data-dz]:not([data-dz-off])").forEach((z) => z.classList.add("dz-ready"));
  };

  const dataAttrs = Object.fromEntries(Object.entries(data ?? {}).map(([k, v]) => [`data-${k}`, v]));
  return (
    <div ref={ref} className={`drag ${locked ? "is-locked" : ""} ${className}`} style={style} onPointerDown={down} onKeyDown={key}
      tabIndex={locked ? -1 : 0} role="button" aria-label={label} {...dataAttrs}>
      {children}
    </div>
  );
}

/** Keyboard users: a picked item drops on a zone when the zone gets Enter. Zones call this from onKeyDown. */
export function dropPickedOn(zone: HTMLElement) {
  if (!picked) return false;
  const p = picked, ok = p.drop()(zone);
  if (ok && !p.sticky) unpick();
  return ok;
}

/** True while something is picked (click fallback). Zones with their own onClick skip it then. */
export const hasPicked = () => picked !== null;
