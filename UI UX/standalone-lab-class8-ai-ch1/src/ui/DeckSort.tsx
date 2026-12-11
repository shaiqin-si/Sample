/** A card-sorting screen (the sample's deckSort), shared by several missions.
 *  One card shows at a time: a real picture on top, its words below. The student drags it onto a box
 *  (or clicks it, then a box, or presses the box's key). Right box: the card lands there. Wrong box: a mistake, the card stays.
 *  2 boxes sit left and right of the card; 3 to 5 boxes sit in a row under it. */
import { Check, Hand, Keyboard } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useLater } from "../core/useLater";
import type { StepCtx } from "../missions/types";
import { Img, Rich } from "./bits";
import { Drag, hasPicked } from "./Drag";
import { useDeck } from "./useDeck";
import css from "./deck.module.css";

/** `pic` (a drawn icon or tile) shows in place of the `img` photo. A card's `chip` (e.g. ".csv") shows in its box in place of a thumbnail. */
/** Card words without mark-up, for the screen-reader label. */
const plain = (html: string) => html.replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

export type SortBin = { bin: string; title: string; sub?: string; img?: string; pic?: ReactNode };
export type SortCard = { bin: string; text: string; img?: string; pic?: ReactNode; chip?: string };

export function DeckSort<C extends SortCard>({ ctx, bins, cards, intro, right, wrong, finish, cardTag, lead, binBody, onFinish }: {
  ctx: StepCtx;
  bins: SortBin[];
  cards: readonly C[];
  /** What BRIX says when the step opens. */
  intro: string;
  /** What BRIX says after a right drop. */
  right: (c: C, bin: SortBin) => string;
  /** What BRIX says after a wrong drop (`bin` is the box the student chose). */
  wrong: (c: C, bin: SortBin) => string;
  /** What BRIX says when every card is sorted. */
  finish: string;
  /** Small label on top of each card, e.g. "Is this data or information?". */
  cardTag?: string;
  /** A small "who" chip beside the card (row layout only): a portrait and one line, e.g. "Riya's family makes many things". */
  lead?: { img: string; html: string; wide?: boolean };
  /** Draw a box's inside yourself (e.g. a profile that fills up), in place of its picture, words and thumbnails. */
  binBody?: (b: SortBin, got: C[]) => ReactNode;
  /** Called when every card is sorted, in place of finishing the step (for a step with a second part). */
  onFinish?: () => void;
}) {
  const { later } = useLater();
  const [got, setGot] = useState<Record<string, C[]>>(() => Object.fromEntries(bins.map((b) => [b.bin, []])));
  const binOf = (k: string | undefined) => bins.find((b) => b.bin === k)!;
  const deck = useDeck(cards, {
    later, mistake: ctx.mistake,
    onRight: (c) => { setGot((g) => ({ ...g, [c.bin]: [...g[c.bin]!, c] })); ctx.say(right(c, binOf(c.bin)), "happy"); },
    onWrong: (c, zone) => ctx.say(wrong(c, binOf(zone.dataset.bin)), "think"),
    onDone: () => { if (onFinish) { ctx.say(finish, "happy"); onFinish(); } else ctx.done(finish); },
  });
  const side = bins.length === 2;
  const zones = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => { ctx.say(intro, "hello"); }, [ctx, intro]);

  // keys: left/right arrows for 2 boxes, number keys for more
  const drop = useRef(deck.drop);
  drop.current = deck.drop;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest("input, textarea")) return;
      let k: string | undefined;
      if (side && e.key === "ArrowLeft") k = bins[0]!.bin;
      else if (side && e.key === "ArrowRight") k = bins[1]!.bin;
      else if (/^[1-9]$/.test(e.key)) k = bins[Number(e.key) - 1]?.bin;
      const z = k ? zones.current[k] : null;
      if (z) { e.preventDefault(); drop.current(z); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [bins, side]);

  const keyOf = (i: number) => (side ? (i === 0 ? "←" : "→") : String(i + 1));
  const box = (b: SortBin, i: number) => (
    <div key={b.bin} ref={(el) => { zones.current[b.bin] = el; }} className={`${css.bin} ${side ? css.binSide : ""}`} data-dz="" data-bin={b.bin}
      role="button" tabIndex={0} aria-label={`Put the card in: ${b.title}`}
      onClick={(e) => { if (!hasPicked() && deck.card) deck.drop(e.currentTarget); }}
      onKeyDown={(e) => { if (e.key === "Enter" && deck.card) { e.preventDefault(); e.stopPropagation(); deck.drop(e.currentTarget); } }}>
      {binBody ? binBody(b, got[b.bin]!) : <>
        <span className={css.binPic}>{b.pic ?? <Img name={b.img ?? ""} alt="" />}</span>
        <div className={css.binTxt}>
          <h3>{b.title}</h3>
          {b.sub && <p>{b.sub}</p>}
        </div>
      </>}
      <div className={css.binFoot}>
        <span className={css.got}>{!binBody && got[b.bin]!.map((c, j) => c.chip ? <i key={j} className={css.chip}>{c.chip}</i> : <i key={j} title={c.text}><Img name={c.img ?? ""} alt="" /></i>)}</span>
        <b className={css.n}>{got[b.bin]!.length}</b>
        <kbd className={css.kbd}>{keyOf(i)}</kbd>
      </div>
    </div>
  );

  const card = (
    <div className={css.mid}>
      {lead && !side && <div className={`${css.lead} fade-up`}><span className={`${css.leadFace} ${lead.wide ? css.leadWide : ""}`}><Img name={lead.img} alt="" /></span><p><Rich html={lead.html} /></p></div>}
      <div className={css.stack}>
        {deck.index + 1 < deck.total && <span className={css.under} aria-hidden="true" />}
        {deck.card ? (
          <Drag key={deck.index} className={`${css.card} pop-in`} onDrop={deck.drop} label={`Card: ${plain(deck.card.text)}`}>
            <span className={css.pic}>{deck.card.pic ?? <Img name={deck.card.img ?? ""} alt="" />}</span>
            {cardTag && <small className={css.tag}>{cardTag}</small>}
            <p><span><Rich html={deck.card.text} /></span></p>
          </Drag>
        ) : deck.finished ? <div className={css.cleared}><Check size={18} strokeWidth={3} /> All sorted!</div> : <div className={css.card} aria-hidden="true" />}
      </div>
      <div className={css.count}>{Math.min(deck.index + 1, deck.total)} of {deck.total}</div>
      <div className={css.how}>
        <span><Hand size={14} /> Drag the card onto a box, or click it, then click a box.</span>
        <span><Keyboard size={14} /> Keys: {side ? "← and →" : bins.map((_, i) => i + 1).join(", ")}</span>
      </div>
    </div>
  );

  if (side) return (
    <div className={css.side}>
      {box(bins[0]!, 0)}
      {card}
      {box(bins[1]!, 1)}
    </div>
  );
  return (
    <div className={css.rowWrap}>
      {card}
      <div className={css.row} style={{ gridTemplateColumns: `repeat(${bins.length}, minmax(0, 1fr))` }}>
        {bins.map((b, i) => box(b, i))}
      </div>
    </div>
  );
}
