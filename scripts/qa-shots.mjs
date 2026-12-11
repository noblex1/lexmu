import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

const outDir = path.join(process.cwd(), 'qa');
fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({
  executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  headless: true,
});

const targets = process.argv.slice(2);
const pages = targets.length
  ? targets.map((t) => t.split('='))
  : [
      ['home', '/'],
      ['firm', '/firm'],
      ['people', '/people'],
      ['person', '/people/osei-bonsu-dickson'],
      ['expertise', '/expertise'],
      ['practice', '/expertise/litigation-mediation-arbitration'],
      ['insights', '/insights'],
      ['article', '/insights/understanding-international-arbitration-a-lex-mundus-cencla-overview'],
      ['events', '/events'],
      ['event', '/events/oxfordshire-africa-forum-2025'],
      ['contact', '/contact'],
      ['notfound', '/404'],
    ];

const viewports = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 390, height: 844 },
];

for (const [name, url] of pages) {
  for (const vp of viewports) {
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();
    const errors = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));
    await page.goto(`http://localhost:4321${url}`, { waitUntil: 'networkidle' });
    await page.addStyleTag({
      content:
        'html.js [data-reveal]{opacity:1!important;transform:none!important;transition:none!important} html{scroll-behavior:auto!important}',
    });
    await page.evaluate(async () => {
      const step = window.innerHeight * 0.8;
      for (let y = 0; y < document.body.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 120));
      }
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(900);
    await page.screenshot({
      path: path.join(outDir, `${name}-${vp.name}.png`),
      fullPage: vp.name === 'desktop',
    });
    const overflow = await page.evaluate(() => ({
      scrollW: document.documentElement.scrollWidth,
      clientW: document.documentElement.clientWidth,
      title: document.title,
      h1: document.querySelector('h1')?.textContent?.trim().replace(/\s+/g, ' '),
    }));
    console.log(JSON.stringify({ name, vp: vp.name, ...overflow, errors }));
    await context.close();
  }
}

await browser.close();
