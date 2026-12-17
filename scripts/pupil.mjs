// A pupilla középpontja és sugara: a legsötétebb összefüggő folt a kép középső részén.
import sharp from "sharp";
const f = process.argv[2];
const W = 800;
const { data, info } = await sharp(f).resize(W).greyscale().raw().toBuffer({ resolveWithObject: true });
const { width: w, height: h } = info;
const thr = Number(process.argv[3] ?? 28);
let sx = 0, sy = 0, n = 0;
for (let y = Math.floor(h * 0.2); y < h * 0.8; y++)
  for (let x = Math.floor(w * 0.25); x < w * 0.8; x++) {
    if (data[y * w + x] < thr) { sx += x; sy += y; n++; }
  }
const cx = sx / n, cy = sy / n;
// sugár: a középponttól kifelé, ahol a fényesség átlépi a küszöböt (8 irány átlaga)
let rs = [];
for (let a = 0; a < 16; a++) {
  const dx = Math.cos((a / 16) * Math.PI * 2), dy = Math.sin((a / 16) * Math.PI * 2);
  for (let r = 1; r < w / 2; r++) {
    const x = Math.round(cx + dx * r), y = Math.round(cy + dy * r);
    if (x < 0 || y < 0 || x >= w || y >= h) break;
    if (data[y * w + x] > thr * 1.8) { rs.push(r); break; }
  }
}
rs.sort((a, b) => a - b);
const r = rs[Math.floor(rs.length / 2)];
console.log(JSON.stringify({ x: +(cx / w).toFixed(4), y: +(cy / h).toFixed(4), r: +(r / w).toFixed(4), n, aspect: +(h / w).toFixed(4) }));
