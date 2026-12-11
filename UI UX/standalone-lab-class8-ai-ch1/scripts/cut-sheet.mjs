// Cut a 3 x 2 portrait sheet (1536 x 1024, thin white lines) into 6 square portraits.
// Usage: node scripts/cut-sheet.mjs <sheet-name> <name1> ... <name6>   (names left to right, top row first)
import sharp from "sharp";
import { renameSync, existsSync } from "node:fs";
const [sheet, ...names] = process.argv.slice(2);
const src = existsSync(`raw-images/${sheet}.png`) ? `raw-images/${sheet}.png` : `raw-images/sheets/${sheet}.png`;
const meta = await sharp(src).metadata();
const cw = Math.floor(meta.width / 3), ch = Math.floor(meta.height / 2), pad = 8;
for (let i = 0; i < 6; i++) {
  const c = i % 3, r = Math.floor(i / 3), size = Math.min(cw, ch) - pad * 2;
  await sharp(src).extract({ left: c * cw + pad, top: r * ch + pad, width: size, height: size }).toFile(`raw-images/${names[i]}.png`);
  console.log("cut", names[i]);
}
if (src.startsWith("raw-images/sheet-")) renameSync(src, `raw-images/sheets/${sheet}.png`);
