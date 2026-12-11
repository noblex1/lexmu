import { chromium } from 'playwright-core';

const browser = await chromium.launch({
  executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  headless: true,
});
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page.goto('http://localhost:4321/', { waitUntil: 'networkidle' });
await page.waitForTimeout(800);
quad();
await page.screenshot({ path: 'qa/debug-mobile-fresh.png' });

await page.evaluate(async () => {
  const step = window.innerHeight * 0.8;
  for (let y = 0; y < document.body.scrollHeight; y += step) {
    window.scrollTo(0, y);
    await new Promise((r) => setTimeout(r, 120));
  }
  window.scrollTo(0, 0);
});
await page.waitForTimeout(700);
await quad();
await page.screenshot({ path: 'qa/debug-mobile-after.png' });
await browser.close();

async function quad() {
  const info = await page.evaluate(() => {
    const header = document.querySelector('[data-site-header]');
    const rect = header.getBoundingClientRect();
    return {
      scrollY: window.scrollY,
      headerTop: rect.top,
      headerHeight: rect.height,
      classes: header.className,
      scrollBehavior: getComputedStyle(document.documentElement).scrollBehavior,
    };
  });
  console.log(info);
}
