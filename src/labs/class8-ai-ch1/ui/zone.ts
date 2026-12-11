/** Props for a drop zone that also takes a keyboard drop: pick an item with Enter, then press Enter on the zone. */
import type { KeyboardEvent } from "react";
import { dropPickedOn, hasPicked } from "./Drag";

export const zoneKeys = {
  role: "button",
  tabIndex: 0,
  onKeyDown: (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === "Enter" && hasPicked()) { e.preventDefault(); e.stopPropagation(); dropPickedOn(e.currentTarget); }
  },
} as const;
