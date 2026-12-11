/** One-card-at-a-time sorting (from the sample's deckSort): show a card, the student drops it on a bin.
 *  Right bin: the next card comes. Wrong bin: a mistake, the card stays. */
import { useMemo, useRef, useState } from "react";
import { flash, shake, shuffle } from "../core/fx";
import { SFX } from "../core/sound";

export type DeckCard = { bin: string };

export function useDeck<C extends DeckCard>(cards: readonly C[], h: {
  onRight?: (c: C, zone: HTMLElement) => void; onWrong?: (c: C, zone: HTMLElement) => void; onDone: () => void; mistake: () => void; later: (fn: () => void, ms: number) => void;
}) {
  const order = useMemo(() => shuffle(cards), [cards]);
  const [i, setI] = useState(0);
  const at = useRef(0);
  const [busy, setBusy] = useState(false);
  const card = i < order.length && !busy ? order[i]! : null;

  const drop = (zone: HTMLElement): boolean => {
    if (!card) return false;
    const bin = zone.dataset.bin;
    if (!bin) return false;
    if (bin === card.bin) {
      SFX.click(); flash(zone, "good");
      h.onRight?.(card, zone);
      setBusy(true);
      h.later(() => {
        setBusy(false);
        at.current += 1;
        setI(at.current);
        if (at.current >= order.length) h.onDone();
      }, 380);
      return true;
    }
    shake(zone); flash(zone, "bad"); h.mistake();
    h.onWrong?.(card, zone);
    return false;
  };
  return { card, index: i, total: order.length, drop, finished: i >= order.length };
}
