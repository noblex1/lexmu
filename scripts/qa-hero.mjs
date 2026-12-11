import { chromium } from 'playwright-core';

const browser = await chromium.launch({
  executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  headless: true,
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
await page.goto('http://localhost:4321/', { waitUntil: 'networkidle' });
await page.waitForTimeout(600);

for (let i = 0; i < 3; i += 1) {
  await page.locator('[data-hero-dot]').nth(i).click();
  await page.waitForTimeout(1100);
  const state = await page.evaluate(() => ({
    current: [...document.querySelectorAll('[data-hero-dot]')].findIndex(
      (d) => d.getAttribute('aria-current') === 'true'
    ),
    active: [...document.querySelectorAll('[data-hero-slide]')].findIndex((s) =>
      s.classList.contains('is-active')
    ),
    visibleTitles: [...document.querySelectorAll('[data-hero-slide].is-active .home-hero__title')].map(
      (el) => el.textContent.trim()
    ),
    focusableInactive: [...document.querySelectorAll('[data-hero-slide]:not(.is-active) a')].length,
  }));
  console.log(`slide ${i + 1}`, state);
  await page.screenshot({ path: `qa/hero-slide-${i + 1}.png` });
}

console.log('errors', errors);
await browser.close();
