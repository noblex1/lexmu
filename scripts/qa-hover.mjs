import { chromium } from 'playwright-core';

const browser = await chromium.launch({
  executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  headless: true,
});

const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto('http://localhost:4321/', { waitUntil: 'networkidle' });

for (const name of ['people', 'expertise', 'insights']) {
  await page.hover(`[data-nav-trigger="${name}"]`);
  await page.waitForTimeout(500);
  await page.screenshot({ path: `qa/panel-${name}.png` });
  const data = await page.evaluate((n) => {
    const panel = document.querySelector(`[data-nav-panel="${n}"]`);
    const rect = (el) => {
      const r = el.getBoundingClientRect();
      return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) };
    };
    return {
      panel: rect(panel),
      overflow: [...panel.querySelectorAll('*')]
        .filter((el) => el.scrollWidth > el.clientWidth + 1)
        .slice(0, 5)
        .map((el) => ({ cls: String(el.className).slice(0, 60), sw: el.scrollWidth, cw: el.clientWidth })),
    };
  }, name);
  console.log(name, data);
}

await browser.close();
