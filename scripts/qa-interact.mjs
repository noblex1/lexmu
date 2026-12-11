import { chromium } from 'playwright-core';

const base = 'http://localhost:4321';
const browser = await chromium.launch({
  executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  headless: true,
});

const results = [];
function check(name, ok, detail = '') {
  results.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
}

const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  permissions: ['clipboard-read', 'clipboard-write'],
});
const page = await context.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text());
});

// ---------- Mega menu ----------
await page.goto(`${base}/`, { waitUntil: 'networkidle' });
await page.hover('[data-nav-item="people"]');
await page.waitForTimeout(350);
check(
  'mega menu opens on hover',
  (await page.getAttribute('[data-nav-trigger="people"]', 'aria-expanded')) === 'true' &&
    (await page.locator('[data-nav-panel="people"]').evaluate((el) => el.classList.contains('is-open')))
);
check(
  'mega menu panel is visible',
  await page.locator('[data-nav-panel="people"] .nav-panel__intro').isVisible()
);
await page.keyboard.press('Escape');
await page.waitForTimeout(250);
check(
  'mega menu closes on Escape',
  (await page.getAttribute('[data-nav-trigger="people"]', 'aria-expanded')) === 'false'
);

// ---------- Search ----------
await page.click('[data-search-open]');
await page.waitForTimeout(250);
check('search dialog opens', await page.locator('#site-search').evaluate((el) => el.open));
await page.fill('[data-search-input]', 'arbitration');
await page.waitForTimeout(300);
const searchCount = await page.locator('.search-result').count();
check('search returns results', searchCount > 0, `${searchCount} results`);
await page.keyboard.press('Escape');
await page.waitForTimeout(200);
check('search closes on Escape', !(await page.locator('#site-search').evaluate((el) => el.open)));

await page.keyboard.press('Control+k');
await page.waitForTimeout(250);
check('Ctrl+K opens search', await page.locator('#site-search').evaluate((el) => el.open));
await page.keyboard.press('Escape');

// ---------- Testimonials ----------
const tabs = page.locator('[data-testimonial-tab]');
await tabs.nth(1).click();
await page.waitForTimeout(200);
check(
  'testimonial tab switches panel',
  (await page.locator('[data-testimonial-panel]').nth(1).isVisible()) &&
    (await page.locator('[data-testimonial-panel]').nth(0).isHidden())
);

// ---------- People filters ----------
await page.goto(`${base}/people`, { waitUntil: 'networkidle' });
await page.click('[data-filter="lawyers"]');
await page.waitForTimeout(200);
const lawyerCount = await page.locator('[data-filter-item]:not([hidden])').count();
check('people lawyer filter', lawyerCount === 8, `${lawyerCount} visible`);
await page.fill('[data-filter-input]', 'dickson');
await page.waitForTimeout(250);
const searchPeople = await page.locator('[data-filter-item]:not([hidden])').count();
check('people search narrows to one', searchPeople === 1, `${searchPeople} visible`);
await page.fill('[data-filter-input]', 'zzzzzz');
await page.waitForTimeout(250);
check(
  'people empty state appears',
  await page.locator('[data-filter-empty]').isVisible(),
  `${await page.locator('[data-filter-item]:not([hidden])').count()} visible`
);
await page.fill('[data-filter-input]', '');
await page.click('[data-filter="all"]');

// ---------- Insight filters/sort ----------
await page.goto(`${base}/insights`, { waitUntil: 'networkidle' });
await page.click('[data-filter="Commentary"]');
await page.waitForTimeout(250);
const commentaryCount = await page.locator('[data-filter-item]:not([hidden])').count();
check('insights commentary filter', commentaryCount === 11, `${commentaryCount} visible`);
await page.fill('[data-filter-input]', 'surrogacy');
await page.waitForTimeout(300);
const surrogacyCount = await page.locator('[data-filter-item]:not([hidden])').count();
const surrogacyText = await page
  .locator('[data-filter-item]:not([hidden])')
  .allTextContents();
check(
  'insights search narrows results',
  surrogacyCount > 0 && surrogacyText.every((t) => /surrogacy|adoption/i.test(t)),
  `${surrogacyCount} results`
);
await page.fill('[data-filter-input]', '');
await page.click('[data-filter="all"]');
await page.selectOption('[data-filter-sort]', 'oldest');
await page.waitForTimeout(300);
const dates = await page
  .locator('[data-filter-grid] [data-filter-item]')
  .evaluateAll((els) => els.map((el) => el.dataset.date));
const sorted = [...dates].sort((a, b) => a.localeCompare(b));
check('insights sort oldest first', JSON.stringify(dates) === JSON.stringify(sorted));

// ---------- Contact validation ----------
await page.goto(`${base}/contact`, { waitUntil: 'networkidle' });
await page.click('button[type="submit"]');
await page.waitForTimeout(250);
check(
  'contact empty submit shows errors',
  (await page.locator('[data-form-status]').innerText()).length > 0 &&
    (await page.locator('#name').getAttribute('aria-invalid')) === 'true' &&
    (await page.locator('#consent').getAttribute('aria-invalid')) === 'true'
);
await page.fill('#name', 'Test Person');
await page.fill('#email', 'not-an-email');
await page.fill('#message', 'This is a sufficiently long test enquiry message.');
await page.check('#consent');
await page.click('button[type="submit"]');
await page.waitForTimeout(250);
check(
  'contact invalid email blocked',
  (await page.getAttribute('#email', 'aria-invalid')) === 'true'
);
await page.fill('#email', 'test@example.com');
await page.click('button[type="submit"]');
await page.waitForTimeout(400);
const mailto = await page.locator('[data-contact-form]').getAttribute('data-last-mailto');
check(
  'contact valid submit builds mailto',
  Boolean(mailto && mailto.startsWith('mailto:info@lexmunduslaw.com')),
  mailto ? mailto.slice(0, 80) : 'none'
);

// ---------- Article copy link ----------
await page.goto(
  `${base}/insights/understanding-international-arbitration-a-lex-mundus-cencla-overview`,
  { waitUntil: 'networkidle' }
);
await page.click('[data-copy-link]');
await page.waitForTimeout(300);
check(
  'article copy link feedback',
  (await page.getAttribute('[data-copy-link]', 'aria-label')) === 'Link copied'
);

// ---------- Mobile menu ----------
const mobile = await browser.newContext({ viewport: { width: 390, height: 844 } });
const mpage = await mobile.newPage();
mpage.on('pageerror', (e) => errors.push(`mobile: ${e.message}`));
await mpage.goto(`${base}/`, { waitUntil: 'networkidle' });
await mpage.click('[data-menu-open]');
await mpage.waitForTimeout(300);
check(
  'mobile menu opens',
  (await mpage.locator('[data-mobile-menu]').isVisible()) &&
    (await mpage.evaluate(() => document.body.classList.contains('is-locked')))
);
await mpage.locator('.mobile-menu__primary details summary').first().click();
await mpage.waitForTimeout(250);
check(
  'mobile submenu expands',
  await mpage.locator('.mobile-menu__primary details').first().evaluate((el) => el.open)
);
await mpage.keyboard.press('Escape');
await mpage.waitForTimeout(250);
check('mobile menu closes', await mpage.locator('[data-mobile-menu]').isHidden());
await mobile.close();

await context.close();
await browser.close();

console.log('\nRuntime errors:', errors.length ? errors : 'none');
const failures = results.filter((r) => !r.ok);
console.log(`\n${results.length - failures.length}/${results.length} checks passed`);
if (failures.length) process.exitCode = 1;
