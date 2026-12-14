import { chromium } from 'playwright-core';

const browser = await chromium.launch({
  executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  headless: true,
});

const errors = [];

for (const [name, width, height] of [
  ['hero-1920', 1920, 900],
  ['hero-1440', 1440, 900],
  ['hero-390', 390, 800],
]) {
  const page = await browser.newPage({ viewport: { width, height } });
  page.on('console', (msg) => msg.type() === 'error' && errors.push(`${name}: ${msg.text()}`));
  page.on('pageerror', (err) => errors.push(`${name}: ${err.message}`));
  await page.goto('http://localhost:4321/', { waitUntil: 'networkidle' });

  const dots = page.locator('[data-hero-dot]');
  const count = await dots.count();

  for (let i = 0; i < count; i++) {
    await dots.nth(i).click();
    await page.waitForTimeout(700);
    const data = await page.evaluate(() => {
      const active = document.querySelector('.home-hero__slide.is-active');
      const img = active?.querySelector('img');
      const cs = img ? getComputedStyle(img) : null;
      return {
        title: active?.querySelector('.home-hero__title')?.textContent,
        alt: img?.alt,
        src: img?.currentSrc?.split('/').pop(),
        complete: img?.complete && img?.naturalWidth > 0,
        objectFit: cs?.objectFit,
        position: cs?.objectPosition,
        ariaHidden: active?.getAttribute('aria-hidden'),
      };
    });
    console.log(name, 'slide', i + 1, JSON.stringify(data));
    await page.screenshot({ path: `qa/${name}-slide${i + 1}.png` });
  }
  await page.close();
}

console.log('console errors:', errors.length ? errors : 'none');
await browser.close();
