/** Small shared pieces: images with a placeholder frame, star rows, and lines with <b>bold</b> words. */
import { Hand, Star } from "lucide-react";
import { useState, type CSSProperties, type ReactNode } from "react";

export const imgUrl = (name: string) => `${import.meta.env.BASE_URL}images/${name}.webp`;

/** A picture from public/images. Until it exists (or if it fails) a calm striped frame shows instead, so nothing breaks. */
export function Img({ name, alt = "", className = "", style, fit = "cover" }: { name: string; alt?: string; className?: string; style?: CSSProperties; fit?: "cover" | "contain" }) {
  const [bad, setBad] = useState(false);
  if (bad) return <span className={`img-ph ${className}`} style={style} role="img" aria-label={alt}><span>{alt}</span></span>;
  return <img className={`img ${className}`} style={{ objectFit: fit, ...style }} src={imgUrl(name)} alt={alt} draggable={false} onError={() => setBad(true)} />;
}

/** Three stars, `n` of them lit. */
export function Stars({ n, size = 22, className = "" }: { n: number; size?: number; className?: string }) {
  return (
    <span className={`stars ${className}`} aria-label={`${n} of 3 stars`}>
      {[0, 1, 2].map((i) => <Star key={i} size={size} className={i < n ? "star on" : "star"} strokeWidth={1.8} />)}
    </span>
  );
}

/** Turn a line with <b>bold</b> parts into React text. Only <b> is used in this lab's lines. */
export function Rich({ html }: { html: string }) {
  return <>{splitBold(html).map((p, i) => (p.b ? <b key={i}>{p.t}</b> : <span key={i}>{p.t}</span>))}</>;
}
export function splitBold(html: string): { t: string; b: boolean }[] {
  return html.split(/(<b>[\s\S]*?<\/b>)/g).filter(Boolean).map((s) => {
    const m = /^<b>([\s\S]*)<\/b>$/.exec(s);
    return { t: decode(m ? m[1]! : s), b: !!m };
  });
}
const decode = (s: string) => s.replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");

/** A soft card used across the lab. */
export function Panel({ children, className = "", style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return <div className={`panel ${className}`} style={style}>{children}</div>;
}

/** The small "how to play" line under an activity: a hand icon and one short sentence (only <b> is used). */
export function How({ html, className = "" }: { html: string; className?: string }) {
  return <p className={`how-line ${className}`}><Hand size={14} /><span><Rich html={html} /></span></p>;
}
