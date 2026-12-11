import { chromium } from 'playwright-core';

const browser = await chromium.launch({
  executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  headless: true,
});

const page = await browser.newPage({ viewport: { width: 1920, height: 1200 } });
await page.goto('https://www.cliffordchance.com/home.html', {
  waitUntil: 'domcontentloaded',
  timeout: 90000,
});
await page.waitForTimeout(5000);

const data = await page.evaluate(() => {
  const info = (el) => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return {
      tag: el.tagName,
      cls: String(el.className.baseVal ?? el.className).slice(0, 90),
      text: el.textContent.trim().slice(0, 40),
      rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) },
      fontSize: cs.fontSize,
      fontWeight: cs.fontWeight,
      letterSpacing: cs.letterSpacing,
      lineHeight: cs.lineHeight,
      fontFamily: cs.fontFamily,
      fill: cs.fill,
    };
  };
  const header = document.querySelector('header');
  const top = [...header.querySelectorAll('*')].filter((e) => {
    const r = e.getBoundingClientRect();
    return r.width > 100 && r.height > 20 && r.y < 100 && r.x < 400;
  });
  const logos = [...document.querySelectorAll('header a, header svg, header img')]
    .filter((e) => {
      const r = e.getBoundingClientRect();
      return r.x >= 0 && r.x < 400 && r.y >= 0 && r.y < 175 && r.width > 50 && r.height > 10;
    })
    .map(info);
  return { top: top.slice(0, 15).map(info), logos };
});

console.log(JSON.stringify(data, null, 2));
await browser.close();
