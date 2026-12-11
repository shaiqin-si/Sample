import type { OrbWear } from "./expressions";

export type Mode = "full" | "mid" | "mini";
type Box = { vb: string; w: number; h: number };
export const BOX: Record<Mode, Box> = {
  full: { vb: "-30 0 460 470", w: 460, h: 470 },
  mid: { vb: "40 24 320 400", w: 320, h: 400 },
  mini: { vb: "48 30 304 316", w: 304, h: 316 },
};
/** With a costume: 28 more units on top, enough for a hat when BRIX jumps. */
export const TALL: Record<Mode, Box> = {
  full: BOX.full,
  mid: { vb: "40 -4 320 428", w: 320, h: 428 },
  mini: { vb: "48 2 304 344", w: 304, h: 344 },
};
export const modeFor = (size: number): Mode => (size >= 230 ? "full" : size >= 100 ? "mid" : "mini");

const starPts = (cx: number, cy: number, ro: number, ri: number) =>
  Array.from({ length: 10 }, (_, k) => { const r = k % 2 ? ri : ro, a = -Math.PI / 2 + (k * Math.PI) / 5; return `${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`; }).join(" ");
const spiral = (cx: number, cy: number) => {
  const pts: string[] = [];
  for (let k = 0; k <= 36; k++) { const a = k * 0.5, r = 2 + k * 0.52; pts.push(`${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`); }
  return pts.join(" ");
};
const spark = (x: number, y: number, s: number) =>
  `<g class="sp"><path transform="translate(${x} ${y}) scale(${s})" d="M0 -12 L2.8 -2.8 L12 0 L2.8 2.8 L0 12 L-2.8 2.8 L-12 0 L-2.8 -2.8 Z" fill="#fde047" stroke="#ca8a04" stroke-width="1.2"/></g>`;

/** The costumes, drawn in the orb's own space (ball centre 200,190, radius 130).
 *  "top" sits on the head between x 128 and 272 (the signs at the top right start at x 288),
 *  "brow" is a band above the eyes, "eyes" moves with the eyes and is clipped to the ball. */
const WEAR: Record<OrbWear, { slot: "top" | "brow" | "eyes"; svg: string }> = {
  hardhat: { slot: "top", svg: `
<path d="M138 86 Q136 34 200 32 Q264 34 262 86 Z" fill="#facc15" stroke="#a16207" stroke-width="4" stroke-linejoin="round"/>
<path d="M190 34 Q200 30 210 34 L212 84 L188 84 Z" fill="#fde047" stroke="#a16207" stroke-width="3" stroke-linejoin="round"/>
<path d="M128 88 Q200 74 272 88 Q275 98 265 100 Q200 90 135 100 Q125 98 128 88 Z" fill="#eab308" stroke="#a16207" stroke-width="4" stroke-linejoin="round"/>
<path d="M156 70 Q158 50 180 42" fill="none" stroke="#fff" stroke-opacity=".65" stroke-width="5" stroke-linecap="round"/>` },
  detective: { slot: "top", svg: `
<path d="M140 88 Q138 40 200 36 Q262 40 260 88 Z" fill="#a47148" stroke="#5b3a1e" stroke-width="4" stroke-linejoin="round"/>
<path d="M200 38 L200 74 M170 44 Q162 58 162 76 M230 44 Q238 58 238 76" fill="none" stroke="#5b3a1e" stroke-opacity=".4" stroke-width="3"/>
<path d="M140 76 Q200 68 260 76 L260 88 Q200 80 140 88 Z" fill="#3f2a17"/>
<path d="M132 88 Q200 112 268 88 Q200 99 132 88 Z" fill="#7c5230" stroke="#5b3a1e" stroke-width="3" stroke-linejoin="round"/>
<circle cx="200" cy="35" r="6" fill="#7c5230" stroke="#5b3a1e" stroke-width="3"/>
<path d="M158 66 Q160 52 178 46" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="4" stroke-linecap="round"/>` },
  grad: { slot: "top", svg: `
<path d="M152 88 Q152 58 200 56 Q248 58 248 88 Z" fill="#1e293b" stroke="#0f172a" stroke-width="3"/>
<polygon points="200,30 272,52 200,74 128,52" fill="#334155" stroke="#0f172a" stroke-width="4" stroke-linejoin="round"/>
<path d="M200 52 Q236 54 256 60 L256 86" fill="none" stroke="#facc15" stroke-width="4" stroke-linecap="round"/>
<path d="M250 84 h12 l-2 16 h-8 Z" fill="#facc15" stroke="#ca8a04" stroke-width="2" stroke-linejoin="round"/>
<circle cx="200" cy="52" r="5" fill="#facc15"/>` },
  beret: { slot: "top", svg: `
<path d="M260 86 Q266 56 226 42 Q168 30 130 54 Q118 66 132 80 Q200 94 250 92 Q260 92 260 86 Z" fill="#e11d48" stroke="#881337" stroke-width="4" stroke-linejoin="round"/>
<path d="M138 83 Q200 94 254 88" fill="none" stroke="#881337" stroke-width="5" stroke-linecap="round"/>
<path d="M206 40 Q204 31 194 29" fill="none" stroke="#881337" stroke-width="5" stroke-linecap="round"/>
<path d="M150 64 Q164 48 192 42" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="5" stroke-linecap="round"/>` },
  cap: { slot: "top", svg: `
<path d="M142 88 Q140 38 200 36 Q260 38 258 88 Z" fill="#fb923c" stroke="#c2410c" stroke-width="4" stroke-linejoin="round"/>
<path d="M200 38 L200 86 M170 44 Q162 62 164 86 M230 44 Q238 62 236 86" fill="none" stroke="#c2410c" stroke-opacity=".45" stroke-width="3"/>
<polygon points="${starPts(200, 64, 9, 4)}" fill="#fff7ed"/>
<path d="M142 86 Q200 76 258 86 Q262 102 246 106 Q200 96 154 106 Q138 102 142 86 Z" fill="#f97316" stroke="#c2410c" stroke-width="4" stroke-linejoin="round"/>
<circle cx="200" cy="36" r="6" fill="#c2410c"/>
<path d="M158 70 Q160 54 178 46" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="5" stroke-linecap="round"/>` },
  headband: { slot: "brow", svg: `
<path d="M78 140 Q200 72 322 140 L316 160 Q200 100 84 160 Z" fill="#ef4444" stroke="#991b1b" stroke-width="4" stroke-linejoin="round"/>
<path d="M92 144 Q200 88 308 144" fill="none" stroke="#fca5a5" stroke-opacity=".75" stroke-width="3" stroke-linecap="round"/>
<path d="M80 152 Q62 150 50 158 Q64 160 82 160 Z" fill="#ef4444" stroke="#991b1b" stroke-width="3" stroke-linejoin="round"/>
<path d="M78 146 Q60 138 48 142 Q62 148 80 154 Z" fill="#ef4444" stroke="#991b1b" stroke-width="3" stroke-linejoin="round"/>
<circle cx="86" cy="150" r="10" fill="#dc2626" stroke="#991b1b" stroke-width="4"/>` },
  goggles: { slot: "eyes", svg: `
<path d="M66 180 Q110 170 128 186 M272 186 Q290 170 334 180" fill="none" stroke="#334155" stroke-width="12" stroke-linecap="round"/>
<circle cx="162" cy="196" r="35" fill="#bae6fd" fill-opacity=".14" stroke="#f59e0b" stroke-width="8"/>
<circle cx="238" cy="196" r="35" fill="#bae6fd" fill-opacity=".14" stroke="#f59e0b" stroke-width="8"/>
<path d="M196 190 Q200 182 204 190" fill="none" stroke="#f59e0b" stroke-width="7" stroke-linecap="round"/>
<path d="M142 176 Q150 168 162 167 M218 176 Q226 168 238 167" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="4" stroke-linecap="round"/>` },
  glasses: { slot: "eyes", svg: `
<path d="M66 186 L130 191 M270 191 L334 186" stroke="#fbbf24" stroke-width="5" stroke-linecap="round"/>
<circle cx="162" cy="196" r="32" fill="#fff" fill-opacity=".06" stroke="#fbbf24" stroke-width="5"/>
<circle cx="238" cy="196" r="32" fill="#fff" fill-opacity=".06" stroke="#fbbf24" stroke-width="5"/>
<path d="M194 192 Q200 184 206 192" fill="none" stroke="#fbbf24" stroke-width="5" stroke-linecap="round"/>
<path d="M146 178 Q154 172 164 171 M222 178 Q230 172 240 171" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/>` },
  magnifier: { slot: "eyes", svg: `
<path d="M266 224 L300 262" stroke="#92400e" stroke-width="14" stroke-linecap="round"/>
<path d="M268 226 L298 260" stroke="#d97706" stroke-width="6" stroke-linecap="round"/>
<circle cx="238" cy="196" r="38" fill="#e0f2fe" fill-opacity=".16" stroke="#cbd5e1" stroke-width="8"/>
<path d="M216 180 Q224 168 240 166" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="5" stroke-linecap="round"/>` },
};

/** The drawing. Only numbers, our own ids and our own costume drawings go into it, so it is safe to insert as markup. */
export function buildSvg(id: string, mode: Mode, badge: number, wear: OrbWear | undefined, tall: boolean): string {
  const { vb } = (tall ? TALL : BOX)[mode];
  // voice bars beside the orb: 5 each side on the big one, 2 each side where the picture is cropped, none on the tiny one
  const bars = (x0: number, dir: number) => {
    if (mode === "mini") return "";
    const n = mode === "full" ? 5 : 2, gap = mode === "full" ? 13 : 11, w = mode === "full" ? 7 : 6;
    return Array.from({ length: n }, (_, k) => `<rect class="sb" x="${x0 + dir * k * gap}" y="166" width="${w}" height="48" rx="${w / 2}" fill="url(#rim${id})"/>`).join("");
  };
  const [lx, rx] = mode === "full" ? [8, 384] : [44, 350];
  const conf = ["#f472b6", "#facc15", "#34d399", "#60a5fa", "#f97316", "#a78bfa", "#facc15", "#f472b6", "#34d399", "#60a5fa"]
    .map((c, k) => `<rect x="${20 + k * 38}" y="${6 + (k % 3) * 12}" width="12" height="7" rx="2" fill="${c}" style="animation-delay:${(k * 0.23).toFixed(2)}s"/>`).join("");
  const badgeText = badge > 9 ? "9+" : String(Math.max(0, Math.round(badge)));
  const acc = wear ? WEAR[wear] : null;
  const eyesAcc = acc?.slot === "eyes" ? `<g clip-path="url(#ball${id})"><g class="acc acc-eyes">${acc.svg}</g></g>` : "";
  const headAcc = acc && acc.slot !== "eyes" ? `<g class="acc acc-${acc.slot}">${acc.svg}</g>` : "";
  return `<svg class="sorb" data-mode="${mode}" data-acc="${acc?.slot ?? ""}" data-wear="${wear ?? ""}" viewBox="${vb}" width="100%" height="100%" aria-hidden="true" focusable="false">
<defs>
 <linearGradient id="rim${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--sa)"/><stop offset=".5" style="stop-color:var(--sb)"/><stop offset="1" style="stop-color:var(--sc)"/></linearGradient>
 <linearGradient id="rimB${id}" x1="1" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sc)"/><stop offset=".5" style="stop-color:var(--sa)"/><stop offset="1" style="stop-color:var(--sb)"/></linearGradient>
 <radialGradient id="body${id}" cx=".5" cy=".46" r=".62"><stop offset="0" stop-color="#03050c"/><stop offset=".7" stop-color="#060a18"/><stop offset="1" style="stop-color:var(--sb);stop-opacity:.6"/></radialGradient>
 <radialGradient id="hi${id}" cx=".4" cy=".4" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
 <radialGradient id="floor${id}" cx=".5" cy=".5" r=".5"><stop offset="0" style="stop-color:var(--sa);stop-opacity:.55"/><stop offset="1" style="stop-color:var(--sa);stop-opacity:0"/></radialGradient>
 <filter id="g${id}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
 <filter id="b8${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter>
 <filter id="b24${id}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="24"/></filter>
 <clipPath id="cl${id}"><polygon points="140,198 186,172 186,262 140,262"/></clipPath><clipPath id="cr${id}"><polygon points="260,198 214,172 214,262 260,262"/></clipPath>
 <clipPath id="ball${id}"><circle cx="200" cy="190" r="127"/></clipPath>
</defs>
<g class="floor">
 <ellipse class="glowe" cx="200" cy="392" rx="170" ry="30" fill="url(#floor${id})"/>
 <ellipse class="shadowe" cx="200" cy="392" rx="108" ry="15" filter="url(#b8${id})"/>
 <ellipse class="ring r1" cx="200" cy="392" rx="74" ry="13" fill="none" stroke="url(#rim${id})" stroke-width="2.5" opacity=".85"/>
 <ellipse class="ring r2" cx="200" cy="392" rx="112" ry="19" fill="none" stroke="url(#rim${id})" stroke-width="2" opacity=".55"/>
 <ellipse class="ring r3" cx="200" cy="392" rx="150" ry="25" fill="none" stroke="url(#rim${id})" stroke-width="1.5" opacity=".35"/>
</g>
<g class="outer"><g class="slow"><circle class="dotted" cx="200" cy="190" r="176" fill="none" stroke="#9fb2e0" stroke-opacity=".28" stroke-width="1.5" stroke-dasharray="2 6"/>
 <circle cx="376" cy="190" r="4.5" style="fill:var(--sa)"/><circle cx="112" cy="342" r="3.5" style="fill:var(--sc)"/><circle cx="148" cy="38" r="3" style="fill:var(--sb)"/></g></g>
<g class="sbars"><g>${bars(lx, 1)}</g><g>${bars(rx, -1)}</g></g>
<g class="orbg"><g class="shift">
 <circle class="halo" cx="200" cy="190" r="146" filter="url(#b24${id})"/>
 <circle cx="200" cy="190" r="130" fill="url(#body${id})"/>
 <g class="spin"><circle cx="200" cy="190" r="129" fill="none" stroke="url(#rim${id})" stroke-width="7"/><circle cx="200" cy="190" r="119" fill="none" stroke="url(#rimB${id})" stroke-width="12" opacity=".55" filter="url(#b8${id})"/></g>
 <g class="spin rev"><circle cx="200" cy="190" r="136" fill="none" stroke="url(#rimB${id})" stroke-width="1.6" opacity=".6" stroke-dasharray="60 90"/></g>
 <g class="roll">
 <g class="face" filter="url(#g${id})" style="fill:var(--seye);stroke:var(--seye)">
  <g class="eyes e-n" stroke="none"><ellipse class="eye" cx="162" cy="196" rx="13" ry="22"/><ellipse class="eye" cx="238" cy="196" rx="13" ry="22"/></g>
  <g class="eyes e-wide" stroke="none"><ellipse class="eye" cx="160" cy="194" rx="17" ry="28"/><ellipse class="eye" cx="240" cy="194" rx="17" ry="28"/><circle cx="154" cy="184" r="5" fill="#fff" stroke="none"/><circle cx="234" cy="184" r="5" fill="#fff" stroke="none"/></g>
  <g class="eyes e-up" stroke="none"><ellipse class="eye" cx="158" cy="190" rx="12" ry="20"/><ellipse class="eye" cx="240" cy="196" rx="12" ry="10"/></g>
  <g class="eyes e-happy" fill="none" stroke-width="9" stroke-linecap="round"><path d="M147 206 Q162 176 177 206"/><path d="M223 206 Q238 176 253 206"/></g>
  <g class="eyes e-sad" stroke="none"><ellipse clip-path="url(#cl${id})" cx="162" cy="200" rx="14" ry="23"/><ellipse clip-path="url(#cr${id})" cx="238" cy="200" rx="14" ry="23"/></g>
  <g class="eyes e-half" stroke="none"><path d="M146 198 Q162 188 178 198 Q162 214 146 198Z"/><path d="M222 198 Q238 188 254 198 Q238 214 222 198Z"/></g>
  <g class="eyes e-star" stroke="none"><polygon class="star" points="${starPts(162, 196, 24, 10)}"/><polygon class="star" points="${starPts(238, 196, 24, 10)}"/></g>
  <g class="eyes e-laugh" fill="none" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"><path d="M148 182 L176 196 L148 210"/><path d="M252 182 L224 196 L252 210"/></g>
  <g class="eyes e-wink"><ellipse class="eye" cx="162" cy="196" rx="13" ry="22" stroke="none"/><path d="M223 204 Q238 178 253 204" fill="none" stroke-width="9" stroke-linecap="round"/></g>
  <g class="eyes e-dizzy" fill="none" stroke-width="5" stroke-linecap="round"><polyline class="swirl" points="${spiral(162, 196)}"/><polyline class="swirl" points="${spiral(238, 196)}"/></g>
  <g class="eyes e-conf" stroke="none"><ellipse class="eye" cx="160" cy="192" rx="14" ry="25"/><ellipse class="eye" cx="240" cy="200" rx="11" ry="12"/></g>
  <g class="eyes e-focus" stroke="none"><ellipse class="eye" cx="162" cy="198" rx="16" ry="10"/><ellipse class="eye" cx="238" cy="198" rx="16" ry="10"/></g>
  <g class="eyes e-shy" stroke="none"><ellipse class="eye" cx="162" cy="198" rx="11" ry="17"/><ellipse class="eye" cx="238" cy="198" rx="11" ry="17"/></g>
  <g class="mouth m-soft" fill="none" stroke-width="6" stroke-linecap="round" opacity=".9"><path d="M186 240 Q200 250 214 240"/></g>
  <g class="mouth m-smile" fill="none" stroke-width="7" stroke-linecap="round"><path d="M184 238 Q200 254 216 238"/></g>
  <g class="mouth m-grin" stroke="none"><path d="M178 236 Q200 266 222 236Z"/></g>
  <g class="mouth m-o" stroke="none"><ellipse cx="200" cy="244" rx="8" ry="11"/></g>
  <g class="mouth m-frown" fill="none" stroke-width="6" stroke-linecap="round"><path d="M186 252 Q200 238 214 252"/></g>
  <g class="mouth m-flat" fill="none" stroke-width="6" stroke-linecap="round"><path d="M188 244 L212 244"/></g>
  <g class="mouth m-wavy" fill="none" stroke-width="6" stroke-linecap="round"><path d="M180 246 Q190 236 200 246 T220 246"/></g>
  <g class="mouth m-yawn" stroke="none"><ellipse class="yawn" cx="200" cy="252" rx="15" ry="19" style="transform-box:fill-box;transform-origin:center"/></g>
  <g class="x x-blush" stroke="none"><ellipse cx="132" cy="226" rx="17" ry="9" fill="#fb7185" opacity=".5"/><ellipse cx="268" cy="226" rx="17" ry="9" fill="#fb7185" opacity=".5"/></g>
  <g class="mouth m-talk" stroke="none"><ellipse class="talk" cx="200" cy="244" rx="12" ry="8" style="transform-box:fill-box;transform-origin:center"/></g>
 </g>
 ${eyesAcc}
 </g>
 <g class="spec"><ellipse cx="148" cy="112" rx="56" ry="20" transform="rotate(-34 148 112)" fill="url(#hi${id})"/><circle cx="112" cy="150" r="5" fill="#fff" opacity=".7"/>
  <path d="M286 262 A110 110 0 0 1 238 296" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="3" stroke-linecap="round"/></g>
 <g class="dots"><circle cx="200" cy="40" r="6" style="fill:var(--sb)"/><circle cx="342" cy="262" r="5" style="fill:var(--sa)"/><circle cx="58" cy="262" r="5" style="fill:var(--sc)"/></g>
 ${headAcc}
</g></g>
<g class="x x-spark">${spark(70, 80, 1.5)}${spark(338, 50, 1.9)}${spark(30, 220, 1.2)}${spark(372, 196, 1.4)}</g>
<g class="x x-crown"><path transform="translate(168 24) scale(1.6)" d="M3 24 L6 8 L14 16 L20 4 L26 16 L34 8 L37 24 Z" fill="#facc15" stroke="#ca8a04" stroke-width="1.6" stroke-linejoin="round"/></g>
<g class="x x-q"><circle cx="318" cy="64" r="26" fill="#fff" stroke="#38bdf8" stroke-width="4"/><text x="318" y="76" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="36" fill="#0284c7">?</text></g>
<g class="x x-zzz"><text x="302" y="70" font-family="Nunito,sans-serif" font-weight="900" font-size="34" fill="#7c8fd9">Zzz</text></g>
<g class="x x-badge" data-has="${badge > 0 ? 1 : 0}"><circle cx="312" cy="78" r="26" fill="#f59e0b" stroke="#fff" stroke-width="3"/><text x="312" y="91" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="32" fill="#fff">${badgeText}</text></g>
<g class="x x-drop"><path d="M312 100 C304 114 298 120 298 128 a14 14 0 0 0 28 0 C326 120 320 114 312 100 Z" fill="#7cc8f2" stroke="#3d9ad1" stroke-width="2"/></g>
<g class="x x-target"><path d="M340 190 L366 190" stroke="#1fa98e" stroke-width="3" stroke-dasharray="3 7" stroke-linecap="round"/><circle class="tg" cx="386" cy="190" r="16" fill="rgb(31 169 142/.18)" stroke="#1fa98e" stroke-width="3.5"/><circle cx="386" cy="190" r="5" fill="#1fa98e"/></g>
<g class="x x-conf">${conf}</g>
<g class="x x-bulb"><circle cx="318" cy="66" r="30" fill="#fde047" opacity=".25"/><path d="M318 44 a18 18 0 0 1 10 33 v8 h-20 v-8 a18 18 0 0 1 10 -33 Z" fill="#fde047" stroke="#ca8a04" stroke-width="3" stroke-linejoin="round"/><rect x="309" y="88" width="18" height="7" rx="3" fill="#a8a29e"/></g>
<g class="x x-tick"><circle cx="318" cy="74" r="28" fill="#22c55e" stroke="#fff" stroke-width="4"/><path d="M304 74 l10 10 l19 -21" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g>
<g class="x x-notes"><text class="nt" x="316" y="80" font-family="Nunito,sans-serif" font-weight="900" font-size="40" fill="#a78bfa">♪</text><text class="nt n2" x="72" y="70" font-family="Nunito,sans-serif" font-weight="900" font-size="34" fill="#f472b6">♫</text></g>
<g class="x x-medal"><path d="M304 100 l-8 28 l16 -9 l16 9 l-8 -28 Z" fill="#ef4444"/><circle cx="318" cy="80" r="24" fill="#fbbf24" stroke="#b45309" stroke-width="4"/><polygon points="${starPts(318, 80, 13, 6)}" fill="#fff7d6"/></g>
<g class="x x-working"><circle class="wk" cx="200" cy="190" r="152" fill="none" style="stroke:var(--sa)" stroke-width="6" stroke-dasharray="90 400" stroke-linecap="round"/></g>
<g class="x x-dizzy"><g class="dz"><polygon points="${starPts(150, 56, 10, 4)}" fill="#fde047"/><polygon points="${starPts(250, 56, 10, 4)}" fill="#f0abfc"/><polygon points="${starPts(200, 36, 10, 4)}" fill="#7dd3fc"/></g></g>
<g class="ripples"></g>
</svg>`;
}

