// node scripts/sheet.mjs out.jpg a.png b.png ...  -> one contact sheet (for checking images quickly)
import sharp from "sharp";
const [out, ...files] = process.argv.slice(2);
const W = 400, H = 300, cols = 3, rows = Math.ceil(files.length / cols);
const tiles = await Promise.all(files.map((f) => sharp(f).resize(W, H, { fit: "contain", background: "#808080" }).toBuffer()));
await sharp({ create: { width: W * cols, height: H * rows, channels: 3, background: "#808080" } })
  .composite(tiles.map((input, i) => ({ input, left: (i % cols) * W, top: Math.floor(i / cols) * H })))
  .jpeg({ quality: 80 }).toFile(out);
