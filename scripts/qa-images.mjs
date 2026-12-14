import { chromium } from 'playwright-core';

const browser = await chromium.launch({
  executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  headless: true,
});

const base = process.env.QA_BASE ?? 'http://localhost:4321';
const pages = [
  ['home', '/'],
  ['firm', '/firm'],
  ['people', '/people'],
  ['person', '/people/osei-bonsu-dickson'],
  ['expertise', '/expertise'],
  ['insights', '/insights'],
  ['article', '/insights/understanding-international-arbitration-a-lex-mundus-cencla-overview'],
  ['events', '/events'],
  ['contact', '/contact'],
];

const errors = [];
let filtered = 0;
let images = 0;

for (const [name, path] of pages) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.on('console', (m) => m.type() === 'error' && errors.push(`${name}: ${m.text()}`));
  page.on('pageerror', (e) => errors.push(`${name}: ${e.message}`));
  await page.goto(base + path, { waitUntil: 'networkidle' });

  const res = await page.evaluate(() => {
    const out = [];
    for (const img of document.querySelectorAll('img')) {
      if (!img.getAttribute('src')?.trim()) continue;
      const cs = getComputedStyle(img);
      out.push({
        src: (img.currentSrc || img.src).split('/').slice(-2).join('/').slice(0, 70),
        filter: cs.filter,
        opacity: cs.opacity,
        blend: cs.mixBlendMode,
      });
    }
    return out;
  });

  images += res.length;
  // Brand crests are intentionally 90% opacity; that is not an image filter.
  const bad = res.filter((r) => r.filter !== 'none' || r.blend !== 'normal');
  filtered += bad.length;
  console.log(name.padEnd(10), `imgs=${res.length}`, bad.length ? JSON.stringify(bad, null, 1) : 'clean');
  await page.close();
}

console.log(`\nTotal images: ${images}, with filter/opacity/blend: ${filtered}`);
console.log('Console errors:', errors.length ? errors : 'none');

// Screenshots
for (const [name, width, height] of [
  ['nofilter-1440', 1440, 900],
  ['nofilter-390', 390, 800],
]) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);
  await page.screenshot({ path: `qa/${name}.png` });
  await page.close();
}

await browser.close();
process.exit(filtered ? 1 : 0);
