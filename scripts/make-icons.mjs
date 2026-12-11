import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const crest = path.join(root, 'src', 'assets', 'site', 'crest-white.png');
const outDir = path.join(root, 'public');

const sizes = [32, 180, 512];

for (const size of sizes) {
  const inner = Math.round(size * 0.66);
  const glyph = await sharp(crest).resize(inner, inner, { fit: 'contain' }).png().toBuffer();

  const background = Buffer.from(
    `<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg"><rect width="${size}" height="${size}" fill="#101612"/></svg>`
  );

  const name =
    size === 32 ? 'favicon-32.png' : size === 180 ? 'apple-touch-icon.png' : 'icon-512.png';

  await sharp(background)
    .composite([{ input: glyph, gravity: 'centre' }])
    .png()
    .toFile(path.join(outDir, name));
}

const icon512 = fs.readFileSync(path.join(outDir, 'icon-512.png')).toString('base64');
fs.writeFileSync(
  path.join(outDir, 'icon.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="#101612"/><image href="data:image/png;base64,${icon512}" width="512" height="512"/></svg>`
);

fs.writeFileSync(
  path.join(outDir, 'site.webmanifest'),
  JSON.stringify(
    {
      name: 'Lex Mundus & Cencla',
      short_name: 'LexMu',
      description: 'Attorneys at Law and Security Consultants — Accra, Ghana.',
      start_url: '/',
      display: 'standalone',
      background_color: '#ffffff',
      theme_color: '#101612',
      icons: [
        { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
        { src: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
      ],
    },
    null,
    2
  )
);

fs.writeFileSync(
  path.join(outDir, 'robots.txt'),
  `User-agent: *\nAllow: /\n\nSitemap: https://lexmunduslaw.com/sitemap-index.xml\n`
);

console.log('brand icons written');
