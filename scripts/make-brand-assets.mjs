import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const src = path.join(root, 'raw-assets', 'LEX-MU_WEB-01-1.png');
const outDir = path.join(root, 'src', 'assets', 'site');

// Crest crop
const cropped = await sharp(src)
  .extract({ left: 682, top: 8, width: 198, height: 200 })
  .png()
  .toBuffer();
const crest = await sharp(cropped)
  .trim({ threshold: 10 })
  .resize(360, 360, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
  .png()
  .toBuffer();

const meta = await sharp(crest).metadata();
const { data, info } = await sharp(crest).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const ink = Buffer.from(data);
for (let i = 0; i < ink.length; i += 4) {
  if (ink[i + 3] > 8) {
    ink[i] = 16;
    ink[i + 1] = 21;
    ink[i + 2] = 18;
  }
}
fs.writeFileSync(path.join(outDir, 'crest-white.png'), crest);
fs.writeFileSync(
  path.join(outDir, 'crest-ink.png'),
  await sharp(ink, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer()
);
console.log('crest', meta.width, meta.height);

// OG image
const W = 1200, H = 630;
const overlay = Buffer.from(`
<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0c120e" stop-opacity="0.94"/>
      <stop offset="0.55" stop-color="#0c120e" stop-opacity="0.62"/>
      <stop offset="1" stop-color="#0c120e" stop-opacity="0.2"/>
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#g)"/>
  <g fill="#f4f0e7">
    <text x="72" y="150" font-family="Georgia, serif" font-size="26" letter-spacing="8" fill="#c9a978">LEX MUNDUS &amp; CENCLA</text>
    <text x="72" y="330" font-family="Georgia, serif" font-size="92" font-weight="400">Law, without</text>
    <text x="72" y="430" font-family="Georgia, serif" font-size="92" font-style="italic">borders.</text>
    <text x="72" y="525" font-family="Segoe UI, Arial, sans-serif" font-size="24" fill="#dcd6c8">Attorneys at Law &amp; Security Consultants · Accra, Ghana</text>
  </g>
  <rect x="72" y="560" width="120" height="3" fill="#a34a2a"/>
</svg>`);

await sharp(path.join(root, 'src', 'assets', 'site', 'cencla-house.jpg'))
  .resize(W, H, { fit: 'cover', position: 'centre' })
  .composite([{ input: overlay }])
  .jpeg({ quality: 82, mozjpeg: true })
  .toFile(path.join(root, 'public', 'og-default.jpg'));
console.log('og done');
