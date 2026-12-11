import { chromium } from 'playwright-core';
import fs from 'node:fs';

const base = process.env.QA_BASE ?? 'http://localhost:4322';
const sitemap = fs.readFileSync('dist/sitemap-0.xml', 'utf8');
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

const normalize = (path) => {
  const { pathname } = new URL(path, base);
  const trimmed = pathname.replace(/\/+$/, '');
  return trimmed || '/';
};

const paths = [...new Set(urls.map((u) => normalize(u)))];
const pathSet = new Set(paths);
console.log(`Sitemap: ${paths.length} pages`);

const browser = await chromium.launch({
  executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  headless: true,
});
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();

const problems = [];
const internalLinks = new Set();
const externalLinks = new Set();
const checkedImages = new Map();

for (const path of paths) {
  const url = `${base}${path}`;
  const consoleErrors = [];
  const onConsole = (m) => {
    if (m.type() === 'error') consoleErrors.push(m.text());
  };
  page.on('console', onConsole);

  const response = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForTimeout(250);

  if (!response || response.status() !== 200) {
    problems.push(`${path} — HTTP ${response?.status()}`);
  }

  // Load lazy images.
  await page.evaluate(async () => {
    const step = window.innerHeight * 0.9;
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(250);

  const data = await page.evaluate(() => {
    const meta = (name) =>
      document.querySelector(`meta[name="${name}"]`)?.getAttribute('content') ?? '';
    const prop = (name) =>
      document.querySelector(`meta[property="${name}"]`)?.getAttribute('content') ?? '';
    const ids = [...document.querySelectorAll('[id]')].map((el) => el.id);
    const duplicateIds = ids.filter((id, i) => ids.indexOf(id) !== i);
    const jsonLd = [...document.querySelectorAll('script[type="application/ld+json"]')].map(
      (s) => s.textContent
    );
    const anchors = [...document.querySelectorAll('a[href]')].map((a) => ({
      href: a.getAttribute('href'),
      target: a.getAttribute('target'),
      rel: a.getAttribute('rel'),
      text: (a.textContent || '').trim().slice(0, 60),
    }));
    const images = [...document.querySelectorAll('img')].map((img) => ({
      src: img.getAttribute('src'),
      alt: img.getAttribute('alt'),
    }));
    const h1s = [...document.querySelectorAll('h1')].map((h) => h.textContent.trim());
    return {
      title: document.title,
      description: meta('description'),
      canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? '',
      ogImage: prop('og:image'),
      h1s,
      duplicateIds,
      jsonLd,
      anchors,
      images,
      lang: document.documentElement.lang,
    };
  });

  const fail = (msg) => problems.push(`${path} — ${msg}`);

  if (!data.title || data.title.length > 110) fail(`title length ${data.title.length}`);
  if (!data.description || data.description.length < 50) fail('short/missing description');
  if (!data.canonical.startsWith('https://lexmunduslaw.com')) fail(`canonical ${data.canonical}`);
  if (!data.ogImage.startsWith('https://lexmunduslaw.com')) fail('og:image');
  if (data.h1s.length !== 1) fail(`${data.h1s.length} h1 elements`);
  if (data.duplicateIds.length) fail(`duplicate ids: ${data.duplicateIds.slice(0, 5).join(', ')}`);
  if (data.lang !== 'en-GB') fail(`lang ${data.lang}`);

  data.jsonLd.forEach((raw, i) => {
    try {
      JSON.parse(raw);
    } catch {
      fail(`invalid JSON-LD #${i + 1}`);
    }
  });

  for (const img of data.images) {
    if (img.alt === null) fail(`img missing alt: ${img.src}`);
    const src = img.src || '';
    if (!src || src.startsWith('data:')) continue;
    const absolute = new URL(src, base).href;
    if (!checkedImages.has(absolute)) {
      let status = 0;
      try {
        const imageResponse = await context.request.get(absolute, { timeout: 15000 });
        status = imageResponse.status();
        await imageResponse.dispose();
      } catch {
        status = 0;
      }
      checkedImages.set(absolute, status);
    }
    const status = checkedImages.get(absolute);
    if (status >= 400 || status === 0) fail(`image ${status || 'unreachable'}: ${src}`);
  }

  data.anchors.forEach((a) => {
    const href = a.href || '';
    if (href.startsWith('/')) internalLinks.add(normalize(href));
    else if (href.startsWith('http')) externalLinks.add(href);
    if (a.target === '_blank' && !(a.rel || '').includes('noopener')) {
      fail(`_blank without noopener: ${a.text}`);
    }
  });

  // Check in-page anchors.
  const badHashes = await page.evaluate(() =>
    [...document.querySelectorAll('a[href^="#"]')]
      .map((a) => a.getAttribute('href'))
      .filter((h) => h.length > 1 && !document.getElementById(h.slice(1)))
  );
  if (badHashes.length) fail(`missing anchor targets: ${badHashes.join(', ')}`);

  if (consoleErrors.length) fail(`console: ${consoleErrors.join(' | ').slice(0, 200)}`);
  page.off('console', onConsole);
}

console.log(`\nInternal link targets: ${internalLinks.size}`);
const missing = [...internalLinks].filter((href) => !pathSet.has(href));
if (missing.length) console.log('Not in sitemap:\n' + missing.join('\n'));

// Check key non-sitemap routes/files.
for (const extra of ['/robots.txt', '/site.webmanifest', '/sitemap-index.xml']) {
  const r = await page.goto(`${base}${extra}`, { waitUntil: 'domcontentloaded' });
  if (!r || r.status() !== 200) {
    problems.push(`${extra} — HTTP ${r?.status()}`);
  }
}

// Unknown paths must return a real 404.
const notFoundResponse = await page.goto(`${base}/this-page-does-not-exist-qa`, {
  waitUntil: 'domcontentloaded',
});
if (notFoundResponse?.status() !== 404) {
  problems.push(`unknown path — expected 404, got ${notFoundResponse?.status()}`);
}

await browser.close();

// Validate external links.
const externalStatuses = [];
const queue = [...externalLinks];
const workers = Array.from({ length: 8 }, async () => {
  while (queue.length) {
    const href = queue.shift();
    let status = 0;
    try {
      const response = await fetch(href, {
        redirect: 'follow',
        signal: AbortSignal.timeout(10000),
        headers: { 'user-agent': 'Mozilla/5.0 (compatible; LexMuLinkCheck/1.0)' },
      });
      status = response.status;
    } catch {
      status = 0;
    }
    externalStatuses.push({ href, status });
  }
});
await Promise.all(workers);

const externalIssues = externalStatuses.filter(({ status }) => status === 0 || status >= 400);
console.log(`\nExternal links: ${externalLinks.size}`);
if (externalIssues.length) {
  console.log(
    'External links needing review:\n' +
      externalIssues
        .map(({ href, status }) => `${status || 'unreachable'} — ${href}`)
        .join('\n')
  );
}

console.log(`\nProblems (${problems.length}):`);
console.log(problems.length ? problems.join('\n') : 'none');
