// npm run images: turns every picture in raw-images/ (and raw-images/wiki/) into a small WebP in public/images/.
//   map-* / scene-*  -> up to 1920 px wide (big backgrounds)
//   cover-*          -> 800 x 600 (mission cards)
//   prop-*           -> empty see-through edges cut off, then fits in 512 x 512 (so code can place it exactly)
//   everything else  -> fits in 720 x 720 (photos)
// Only converts a picture when its WebP is missing or older, so it is quick to run again.
import { existsSync, mkdirSync, readdirSync, statSync } from "node:fs";
import { parse } from "node:path";
import sharp from "sharp";

const OUT = "public/images";
const PICTURE = /\.(png|jpe?g|webp)$/i;
const plan = (name) =>
  /^(map|scene)-/.test(name) ? { resize: { width: 1920, withoutEnlargement: true }, max: 320 }
  : name.startsWith("cover-") ? { resize: { width: 800, height: 600, fit: "cover" }, max: 110 }
  : name.startsWith("prop-") ? { resize: { width: 512, height: 512, fit: "inside", withoutEnlargement: true }, max: 90, alpha: true, trim: true }
  : { resize: { width: 720, height: 720, fit: "inside", withoutEnlargement: true }, max: 110 };

mkdirSync(OUT, { recursive: true });
const sources = ["raw-images", "raw-images/wiki"].filter(existsSync)
  .flatMap((dir) => readdirSync(dir).filter((f) => PICTURE.test(f)).map((f) => `${dir}/${f}`));
for (const src of sources) {
  const { name } = parse(src), out = `${OUT}/${name}.webp`, p = plan(name);
  if (existsSync(out) && statSync(out).mtimeMs > statSync(src).mtimeMs) continue;
  if (Date.now() - statSync(src).mtimeMs < 8000) { console.log(`skip ${name} (still being written)`); continue; }
  try {
    let q = 82;
    do {
      await (p.trim ? sharp(await sharp(src).trim().toBuffer()) : sharp(src)).resize(p.resize).webp(p.alpha ? { quality: q, alphaQuality: q } : { quality: q }).toFile(out);
      q -= 8;
    } while (statSync(out).size > p.max * 1024 && q > 34);
    console.log(`${out}  ${Math.round(statSync(out).size / 1024)} KB`);
  } catch (e) { console.log(`FAILED ${name}: ${e.message}`); }
}
