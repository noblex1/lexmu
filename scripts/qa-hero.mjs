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

/* Auto-advance (3s), pause control, and slide order */
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.on('console', (msg) => msg.type() === 'error' && errors.push(`timing: ${msg.text()}`));
  page.on('pageerror', (err) => errors.push(`timing: ${err.message}`));
  await page.goto('http://localhost:4321/', { waitUntil: 'networkidle' });

  const state = () =>
    page.evaluate(() => {
      const slides = [...document.querySelectorAll('.home-hero__slide')];
      const active = document.querySelector('.home-hero__slide.is-active');
      const pause = document.querySelector('[data-hero-pause]');
      return {
        index: slides.indexOf(active),
        title: active?.querySelector('.home-hero__title')?.textContent,
        paused: pause?.dataset.paused,
        label: pause?.getAttribute('aria-label'),
        pauseVisible: pause ? getComputedStyle(pause).display !== 'none' : false,
      };
    });

  const first = await state();
  console.log('auto: initial', JSON.stringify(first));
  if (first.index !== 0 || first.title !== 'Structured for complexity.') {
    errors.push(`first slide is not the new lead image: ${JSON.stringify(first)}`);
  }

  await page.waitForTimeout(3200);
  const after3s = await state();
  console.log('auto: after 3.2s', JSON.stringify(after3s));
  if (after3s.index !== 1) errors.push('hero did not advance within 3.2s');

  await page.click('[data-hero-pause]');
  const pausedState = await state();
  await page.waitForTimeout(3400);
  const stillPaused = await state();
  console.log('auto: paused', JSON.stringify(stillPaused));
  if (pausedState.paused !== 'true' || pausedState.label !== 'Play slideshow') {
    errors.push('pause button state/label incorrect');
  }
  if (stillPaused.index !== pausedState.index) errors.push('hero advanced while paused');

  await page.click('[data-hero-pause]');
  const resumed = await state();
  await page.waitForTimeout(3200);
  const afterResume = await state();
  console.log('auto: resumed', JSON.stringify(afterResume));
  if (resumed.paused !== 'false' || resumed.label !== 'Pause slideshow') {
    errors.push('resume button state/label incorrect');
  }
  if (afterResume.index === stillPaused.index) errors.push('hero did not resume after unpause');

  await page.screenshot({ path: 'qa/hero-autoplay.png' });
  await page.close();
}

console.log('console errors:', errors.length ? errors : 'none');
await browser.close();
if (errors.length) process.exit(1);
