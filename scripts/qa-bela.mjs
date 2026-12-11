import { chromium } from 'playwright-core';

const browser = await chromium.launch({
  executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  headless: true,
});

const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto('https://bentsienchill.com/', { waitUntil: 'domcontentloaded', timeout: 90000 });
await page.waitForTimeout(6000);

const data = await page.evaluate(() => {
  const info = (el) => {
    if (!el) return null;
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    return {
      tag: el.tagName,
      cls: String(el.className).slice(0, 70),
      bg: cs.backgroundColor,
      color: cs.color,
      fontFamily: cs.fontFamily,
      fontSize: cs.fontSize,
      fontWeight: cs.fontWeight,
      rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) },
    };
  };
  const h1 = document.querySelector('h1');
  const h2 = document.querySelector('h2');
  const h3 = document.querySelector('h3');
  const p = document.querySelector('p');
  // Walk up from body collecting distinct background colors
  const all = [...document.querySelectorAll('body *')];
  const bgCounts = {};
  for (const el of all) {
    const bg = getComputedStyle(el).backgroundColor;
    if (bg && bg !== 'rgba(0, 0, 0, 0)') bgCounts[bg] = (bgCounts[bg] ?? 0) + 1;
  }
  // Font families in use across headings and paragraphs
  const fonts = {};
  for (const el of all.slice(0, 3000)) {
    const cs = getComputedStyle(el);
    if (el.tagName.match(/^H[1-6]$/) || el.tagName === 'P' || el.tagName === 'A') {
      const key = `${cs.fontFamily} @ ${cs.fontSize}/${cs.fontWeight}`;
      fonts[key] = (fonts[key] ?? 0) + 1;
    }
  }
  const link = document.querySelector('link[rel="stylesheet"]');
  return {
    body: info(document.body),
    html: info(document.documentElement),
    h1: info(h1),
    h2: info(h2),
    h3: info(h3),
    p: info(p),
    bgCounts: Object.entries(bgCounts).sort((a, b) => b[1] - a[1]).slice(0, 12),
    fonts: Object.entries(fonts).sort((a, b) => b[1] - a[1]).slice(0, 15),
    stylesheet: link ? link.href : null,
    title: document.title,
  };
});

console.log(JSON.stringify(data, null, 2));
await page.screenshot({ path: 'qa/bela-home.png' });
await browser.close();
