import { chromium } from 'playwright-core';

const browser = await chromium.launch({
  executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  headless: true,
});

for (const width of [1920, 1536, 1440, 1280, 1180, 1025, 1024, 900, 768, 600, 521, 520, 430, 390, 360]) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  await page.goto('http://localhost:4321/', { waitUntil: 'networkidle' });
  const data = await page.evaluate(() => {
    const r = (el) => {
      const x = el.getBoundingClientRect();
      return { x: Math.round(x.x), y: Math.round(x.y), w: Math.round(x.width), h: Math.round(x.height) };
    };
    const brand = r(document.querySelector('.brand'));
    const actions = r(document.querySelector('.header-actions'));
    const contact = document.querySelector('.header-contact');
    const contactVisible = contact && getComputedStyle(contact).display !== 'none';
    return {
      headerH: r(document.querySelector('.site-header')).h,
      brand,
      actions,
      gap: actions.x - (brand.x + brand.w),
      contactVisible,
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    };
  });
  console.log(width, JSON.stringify(data));
  await page.close();
}

await browser.close();
