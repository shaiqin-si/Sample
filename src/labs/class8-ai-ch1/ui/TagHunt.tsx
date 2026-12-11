/** "Pick a tag, then click every part that matches it" (the sample's tagHunt), shared by Missions 3 and 7.
 *  A part has a tag id, or "x" for a decoy. A wrong tag or a decoy is a mistake; the Hint button makes one unfound part glow. */
import { Lightbulb, type LucideIcon } from "lucide-react";
import { useState, type CSSProperties } from "react";
import { shake } from "../core/fx";
import { SFX } from "../core/sound";
import { useLater } from "../core/useLater";
import type { StepCtx } from "../missions/types";
import { Rich } from "./bits";
import css from "./taghunt.module.css";

export type HuntTag = { id: string; label: string; color: string; Icon: LucideIcon; say: string };
export type HuntPart = { id: string; tag: string };

export function useTagHunt({ ctx, tags, parts, info, decoy, noTag, onDone, showMe = true, onFound, wrong }: {
  ctx: StepCtx; tags: HuntTag[]; parts: HuntPart[];
  info: Record<string, { ok: string; clue: string }>; decoy: Record<string, string>;
  noTag?: string; onDone: () => void;
  /** Show the "Show me one" button (off when the sample's step has no hint button). */
  showMe?: boolean;
  /** Called after each part is found (e.g. to update a counter). */
  onFound?: (found: string[]) => void;
  /** What BRIX says after a wrong click, when it depends on the part AND the tag picked. Return undefined to use `info` / `decoy`. */
  wrong?: (partId: string, tagId: string) => string | undefined;
}) {
  const [cur, setCur] = useState<string | null>(null);
  const [found, setFound] = useState<string[]>([]);
  const [no, setNo] = useState<string | null>(null);
  const [glow, setGlow] = useState<string | null>(null);
  const [nudge, setNudge] = useState(0);
  const { later } = useLater();
  const need = (t: string) => parts.filter((p) => p.tag === t).length;
  const got = (t: string, f = found) => parts.filter((p) => p.tag === t && f.includes(p.id)).length;
  const real = parts.filter((p) => p.tag !== "x").length;
  const finished = found.length >= real;

  const pickTag = (id: string) => {
    if (finished) return;
    SFX.click(); setCur(id);
    const t = tags.find((x) => x.id === id)!;
    if (got(id) >= need(id)) ctx.say(`You already found every <b>${t.label}</b> part. Pick another tag.`, "happy");
    else ctx.say(t.say, "think");
  };

  const click = (id: string, el?: Element | null) => {
    if (finished || found.includes(id)) return;
    const p = parts.find((x) => x.id === id)!;
    SFX.click();
    if (!cur) { setNudge((n) => n + 1); ctx.say(noTag ?? "First pick a <b>tag</b> at the top, then click the matching part.", "think"); return; }
    if (p.tag === "x" || p.tag !== cur) {
      ctx.mistake(); setNo(id); later(() => setNo(null), 750);
      if (el) shake(el);
      ctx.say(wrong?.(id, cur) ?? (p.tag === "x" ? decoy[id]! : info[id]!.clue), "think");
      return;
    }
    const next = [...found, id];
    setFound(next);
    onFound?.(next);
    if (next.length >= real) { onDone(); return; }
    ctx.say(info[id]!.ok + (got(p.tag, next) >= need(p.tag) ? " That tag is complete!" : ""), "happy");
  };

  const hint = () => {
    if (finished) return;
    SFX.click();
    const pool = parts.filter((p) => p.tag !== "x" && !found.includes(p.id) && (!cur || p.tag === cur || got(cur) >= need(cur)));
    const p = pool[0];
    if (!p) return;
    setGlow(null); later(() => setGlow(p.id), 20); later(() => setGlow(null), 1900);
    ctx.say(`Look at the part that is glowing. Which tag fits it? Hint: try <b>${tags.find((t) => t.id === p.tag)!.label}</b>.`, "think");
  };

  const bar = (
    <div className={css.bar} key={nudge} data-shake={nudge > 0 ? "" : undefined}>
      <div className={css.tags} role="group" aria-label="Tags">
        {tags.map((t) => {
          const n = need(t.id), g = got(t.id);
          return (
            <button key={t.id} type="button" className={`${css.tag} ${cur === t.id ? css.on : ""} ${g >= n ? css.full : ""}`} style={{ "--tc": t.color } as CSSProperties}
              onClick={() => pickTag(t.id)} aria-pressed={cur === t.id}>
              <t.Icon size={16} /><span>{t.label}</span><b>{g}/{n}</b>
            </button>
          );
        })}
      </div>
      {showMe && <button className={`btn btn-soft btn-sm ${css.hint}`} type="button" onClick={hint} disabled={finished}><Lightbulb size={15} /> Show me one</button>}
    </div>
  );

  /** class names for a part: found (in its tag colour), wrong, glowing. `inline` parts sit in the layout (chart bars), not over a photo. */
  const partClass = (id: string, inline = false) =>
    `${css.part} ${inline ? css.inline : ""} ${found.includes(id) ? css.found : ""} ${no === id ? css.no : ""} ${glow === id ? css.glow : ""}`;
  const partStyle = (id: string): CSSProperties => {
    const p = parts.find((x) => x.id === id)!, t = tags.find((x) => x.id === p.tag);
    return { "--tc": t?.color ?? "#94a3b8" } as CSSProperties;
  };
  return { bar, click, partClass, partStyle, found, cur, finished };
}

/** A small caption on a picture (times, signs), so the words in a scene stay readable. */
export const Caption = ({ html, style, big = false }: { html: string; style: CSSProperties; big?: boolean }) => (
  <span className={`${css.cap} ${big ? css.capBig : ""} ${style.width ? css.capWrap : ""}`} style={style.width && !big ? { ...style, width: undefined, maxWidth: style.width } : style} aria-hidden="true"><Rich html={html} /></span>
);
