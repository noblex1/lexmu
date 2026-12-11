import { chromium } from 'playwright-core';

const exe = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const browser = await chromium.launch({ executablePath: exe, headless: true });
const url = 'https://www.cliffordchance.com/home.html';

const sizes = [
  { name: 'cc-desktop', width: 1440, height: 900 },
  { name: 'cc-laptop', width: 1280, height: 800 },
  { name: 'cc-mobile', width: 390, height: 844 },
];

for (const size of sizes) {
  const context = await browser.newContext({
    viewport: { width: size.width, height: size.height },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(2500);

  // Dismiss cookie banner if present.
  for (const label of ['Reject All', 'Accept All']) {
    const btn = page.getByRole('button', { name: label });
    if (await btn.count().catch(() => 0)) {
      await btn.first().click({ timeout: 3000 }).catch(() => {});
      break;
    }
  }
  await page.waitForTimeout(800);

  const info = await page.evaluate(() => {
    const rect = (el) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) };
    };
    const cs = (el) => (el ? getComputedStyle(el) : null);
    const navLink = [...document.querySelectorAll('nav a')].find((a) => /Expertise|People/i.test(a.textContent));
    const heroImg = [...document.querySelectorAll('img')].find((i) => {
      const r = i.getBoundingClientRect();
      return r.width > innerWidth * 0.7 && r.height > 200;
    });
    const heading = [...document.querySelectorAll('h1,h2,h3')].find((h) => {
      const r = h.getBoundingClientRect();
      return r.width > 300 && /Opportunities|private credit|Find out/i.test(h.textContent) && r.height > 20;
    });
    const cta = [...document.querySelectorAll('a')].find((a) => /Find out more/i.test(a.textContent));
    const header = document.querySelector('header');
    const logo = document.querySelector('header img');
    return {
      viewport: { w: innerWidth, h: innerHeight },
      bodyBg: cs(document.body).backgroundColor,
      header: {
        rect: rect(header),
        bg: cs(header)?.backgroundColor,
        position: cs(header)?.position,
        z: cs(header)?.zIndex,
        border: cs(header)?.borderBottom,
      },
      logo: { rect: rect(logo), src: logo?.currentSrc || logo?.src },
      navLink: navLink
        ? {
            text: navLink.textContent.trim(),
            rect: rect(navLink),
            size: cs(navLink).fontSize,
            weight: cs(navLink).fontWeight,
            color: cs(navLink).color,
            font: cs(navLink).fontFamily,
            spacing: cs(navLink).letterSpacing,
            line: cs(navLink).lineHeight,
          }
        : null,
      heroImg: heroImg ? { rect: rect(heroImg), src: heroImg.currentSrc || heroImg.src, fit: cs(heroImg).objectFit } : null,
      heading: heading
        ? {
            tag: heading.tagName,
            text: heading.textContent.trim().slice(0, 80),
            rect: rect(heading),
            size: cs(heading).fontSize,
            line: cs(heading).lineHeight,
            weight: cs(heading).fontWeight,
            family: cs(heading).fontFamily,
            color: cs(heading).color,
            letter: cs(heading).letterSpacing,
          }
        : null,
      cta: cta
        ? {
            rect: rect(cta),
            bg: cs(cta).backgroundColor,
            color: cs(cta).color,
            radius: cs(cta).borderRadius,
            pad: cs(cta).padding,
            size: cs(cta).fontSize,
            line: cs(cta).lineHeight,
            weight: cs(cta).fontWeight,
          }
        : null,
      menuButton: rect(document.querySelector('header button')),
      navHeight: rect(document.querySelector('nav')),
    };
  });

  await page.screenshot({ path: `qa/${size.name}.png` });
  console.log(JSON.stringify({ name: size.name, info }, null, 2));
  await context.close();
}

await browser.close();
