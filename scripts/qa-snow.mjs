import { chromium } from 'playwright-core';

const browser = await chromium.launch({
  executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  headless: true,
});

const pages = [
  ['home', 'http://localhost:4321/'],
  ['firm', 'http://localhost:4321/firm'],
  ['article', 'http://localhost:4321/insights/what-is-international-arbitration'],
  ['contact', 'http://localhost:4321/contact'],
  ['person', 'http://localhost:4321/people/osei-bonsu-dickson'],
];

for (const [name, url] of pages) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);

  const data = await page.evaluate(() => {
    const bgOf = (el) => {
      let node = el;
      while (node && node !== document.documentElement) {
        const bg = getComputedStyle(node).backgroundColor;
        if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') return bg;
        node = node.parentElement;
      }
      return getComputedStyle(document.body).backgroundColor;
    };
    const lum = (rgbStr) => {
      const m = rgbStr.match(/(\d+(?:\.\d+)?)/g);
      if (!m) return null;
      const [r, g, b] = m.map(Number);
      return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    };

    // text elements that may be invisible (light text on light bg)
    const suspects = [];
    for (const el of document.querySelectorAll('h1,h2,h3,h4,p,a,span,button,li')) {
      const cs = getComputedStyle(el);
      if (!cs.color || !el.textContent.trim()) continue;
      const textLum = lum(cs.color);
      const bgLum = lum(bgOf(el));
      if (textLum === null || bgLum === null) continue;
      if (Math.abs(textLum - bgLum) < 0.08 && textLum > 0.85) {
        suspects.push({
          tag: el.tagName,
          cls: String(el.className).slice(0, 50),
          color: cs.color,
          bg: bgOf(el),
          text: el.textContent.trim().slice(0, 40),
        });
      }
    }

    // distinct section backgrounds
    const secs = [...document.querySelectorAll('section, .site-footer, .home-hero, .page-hero, .profile-hero, .article-hero')]
      .map((el) => ({ cls: String(el.className).slice(0, 60), bg: getComputedStyle(el).backgroundColor }))
      .filter((s) => s.bg && s.bg !== 'rgba(0, 0, 0, 0)');

    return {
      bodyBg: getComputedStyle(document.body).backgroundColor,
      fontsLoaded: [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family).filter((v, i, a) => a.indexOf(v) === i),
      suspects: suspects.slice(0, 12),
      sections: secs.slice(0, 14),
    };
  });

  console.log('=== ' + name);
  console.log(JSON.stringify(data, null, 2));
  await page.close();
}

await browser.close();
