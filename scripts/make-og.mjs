// Megosztási kép (1200x630) és Apple-ikon generálása a saját anyagokból.
import sharp from "sharp";
const mark = `<path fill="#ff6665" d="M16.3 28.2 3.3 7.4l3.2-4.8h18.8l4.3 5.6 2-1.6-5-6.6H5.2L.3 7.3 15.7 32l1.1-.9c.4-.3 10.5-8.4 10.5-16.6 0-3.6-.8-6.1-2.3-7.4-1.2-1-2.4-1.1-2.7-1.1h-16v2.5h8.6v11.7l2.5 4.5V8.6h5.1s.5 0 1 .5 1.4 1.9 1.4 5.5c-.2 5.4-6.1 11.3-8.6 13.6"/>`;
const base = await sharp(".cache-orig/eye-venti.jpg").extract({ left: 0, top: 1300, width: 3950, height: 2074 }).resize(1200, 630).toBuffer();
const overlay = Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset=".35" stop-color="#0c0d0f" stop-opacity="0"/><stop offset="1" stop-color="#0c0d0f" stop-opacity=".85"/></linearGradient></defs>
  <linearGradient id="t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c0d0f" stop-opacity=".75"/><stop offset=".3" stop-color="#0c0d0f" stop-opacity="0"/></linearGradient>
  <rect width="1200" height="630" fill="url(#g)"/><rect width="1200" height="630" fill="url(#t)"/>
  <g transform="translate(64 64) scale(1.6)">${mark}</g>
  <text x="150" y="101" text-anchor="start" font-family="SF Pro Rounded, Helvetica Neue, Arial" font-weight="800" font-size="34" fill="#fff">Diamond Optometria</text>
  <text x="64" y="500" font-family="SF Pro Rounded, Helvetica Neue, Arial" font-weight="800" font-size="74" letter-spacing="-2" fill="#fff">Tisztán látni,</text>
  <text x="64" y="578" font-family="SF Pro Rounded, Helvetica Neue, Arial" font-weight="800" font-size="74" letter-spacing="-2" fill="#fff">könnyebben tanulni.</text>
</svg>`);
await sharp(base).composite([{ input: overlay }]).jpeg({ quality: 86, mozjpeg: true }).toFile("public/og.jpg");
const icon = Buffer.from(`<svg width="180" height="180" xmlns="http://www.w3.org/2000/svg"><rect width="180" height="180" rx="40" fill="#f5f1ea"/><g transform="translate(42 40) scale(3)">${mark}</g></svg>`);
await sharp(icon).png().toFile("src/app/apple-icon.png");
console.log("ok");
