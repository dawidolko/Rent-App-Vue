/*
 * Clicks through the finished site in a headless browser, on a desktop and on a phone, in both themes. It also looks for sideways
 * scroll, small touch targets, console errors, requests to other servers, accessibility faults (axe-core) and slow or jumping pages.
 * Usage: npm run build, then PLAYWRIGHT=/path/to/playwright-core/index.mjs CHROME=/path/to/chrome AXE=/path/to/axe.min.js npm run test:browser
 * The three tools are not dependencies of the site, so the workflow does not run this file.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { serve } from './serve.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT ?? 'playwright-core');
const axe = process.env.AXE && readFileSync(process.env.AXE, 'utf8');
const base = 'http://localhost:4177';
const server = await serve(4177);
const browser = await chromium.launch({ executablePath: process.env.CHROME });
const faults = [];
let passed = 0;

const DESKTOP = { viewport: { width: 1440, height: 900 } };
const PHONE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };
const PAGES = ['/', '/#3-02', '/pl/#floor-4', '/flats/', '/flats/1-03/', '/flats/6-01/', '/pl/mieszkania/4-04/', '/compare/?flats=3-02.4-01.6-01', '/pl/porownanie/', '/saved/', '/mortgage-calculator/', '/pl/kalkulator-kredytu-hipotecznego/', '/guides/', '/guides/how-to-read-a-floor-plan/', '/pl/poradniki/strony-swiata-i-naslonecznienie-mieszkania/', '/pl/poradniki/koszty-zakupu-mieszkania/', '/guides/renting-a-flat-in-poland-checklist/', '/pl/o-projekcie/', '/nothing-here/'];

async function check(name, options, run) {
  const context = await browser.newContext({ serviceWorkers: 'block', ...options });
  await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: base });
  const page = await context.newPage();
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on('console', (message) => { if (['error', 'warning'].includes(message.type()) && !/blocked by Playwright|status of 404/.test(message.text())) errors.push(message.text()); });
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('request', (request) => { if (!request.url().startsWith(base) && !/^(data|blob):/.test(request.url())) errors.push(`request to ${request.url()}`); });
  try {
    await run(page, context);
    assert.deepEqual(errors, [], 'console');
    passed += 1;
  } catch (error) {
    faults.push(`${name}: ${String(error.message).split('\n').slice(0, 14).join('\n   ')}`);
  }
  await context.close();
}
const go = async (page, path) => { await page.goto(base + path, { waitUntil: 'load' }); await page.waitForTimeout(400); };

for (const path of PAGES) {
  for (const colorScheme of ['light', 'dark']) await check(`${path} ${colorScheme}`, { ...DESKTOP, colorScheme, reducedMotion: 'reduce' }, async (page) => {
    await go(page, path);
    for (const width of [320, 360, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.waitForTimeout(60);
      const [wide, head] = await page.evaluate(() => [document.documentElement.scrollWidth - innerWidth, document.querySelector('header').getBoundingClientRect().height]);
      assert.ok(wide <= 0, `${width} px wide page scrolls sideways by ${wide}`);
      assert.ok(head <= (width < 960 ? 65 : 73), `header is ${head} px high at ${width}`);
      if (axe && (width === 390 || width === 1440)) {
        await page.evaluate(axe);
        const found = await page.evaluate(() => window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] }));
        assert.deepEqual(found.violations.map((item) => `${item.id}: ${item.nodes.slice(0, 3).map((node) => node.target.join(' ')).join(' | ')}`), [], `axe at ${width}`);
      }
    }
  });
  await check(`${path} touch`, PHONE, async (page) => {
    await go(page, path);
    const small = await page.evaluate(() => [...document.querySelectorAll('button, input, a.btn, .headend a, summary, .foot li a, .contents a, .sheetnav a')].filter((item) => {
      const box = item.getBoundingClientRect();
      if (!box.width || !item.checkVisibility() || item.closest('.sr, .a11yp, .supb')) return false;
      return Math.max(box.height, item.closest('label')?.getBoundingClientRect().height ?? 0) < 43.5;
    }).map((item) => `${item.className} ${item.textContent.trim().slice(0, 24)} ${Math.round(item.getBoundingClientRect().height)}`));
    assert.deepEqual([...new Set(small)], [], 'touch targets under 44 px');
  });
}

for (const [device, options] of [['desktop', DESKTOP], ['phone', PHONE]]) {
  const phone = device === 'phone';
  await check(`${device}: from the building to a flat`, options, async (page) => {
    await go(page, '/');
    // The upper floor is chosen on the picture itself, the next one with the button of the lift.
    await page.locator('.scene .floor').nth(4).locator('.glass:not(.plain)').first().dispatchEvent('click');
    await page.waitForTimeout(500);
    const summary = page.locator(phone ? 'dialog[open] .summary' : '.panel .summary');
    assert.match(await summary.locator('h2').innerText(), /^Flat 4\.\d\d$/);
    assert.match(page.url(), /#4-\d\d$/);
    if (phone) await page.keyboard.press('Escape');
    await page.locator('.lift .stop', { hasText: '3' }).click();
    await page.waitForTimeout(500);
    assert.equal(await page.locator('.panel h2').innerText(), 'Third floor');
    assert.equal(await page.locator('.flatlist li').count(), 6);
    await page.locator('.flatlist button').nth(1).click();
    await summary.getByRole('link', { name: 'Plan and details' }).click();
    await page.waitForURL(/\/flats\/3-02\/$/);
    assert.match(await page.locator('h1').innerText(), /3\.02/);
  });
  await check(`${device}: offer, sun and the other side of the building`, options, async (page) => {
    await go(page, '/');
    const lit = () => page.locator('.scene .glass.sale').count();
    assert.ok(await lit() > 0);
    await page.locator('.panel .bar label', { hasText: 'To rent' }).click();
    assert.equal(await lit(), 0);
    const [shade, wall] = [() => page.locator('.scene .shadow').getAttribute('d'), () => page.locator('.scene .wall').first().getAttribute('style')];
    const [before, light] = [await shade(), await wall()];
    await page.locator('#sun-hour').fill('15');
    assert.notEqual(await shade(), before);
    assert.notEqual(await wall(), light);
    await page.locator('#sun-hour').fill('21');
    assert.equal(await page.locator('.scene .shadow').count(), 0);
    await page.getByRole('button', { name: 'Turn the building' }).click();
    assert.match(await page.locator('.sceneend [role=status]').textContent(), /north-west/);
  });
  await check(`${device}: filters, address and order`, options, async (page) => {
    await go(page, '/flats/');
    const cards = page.locator('.flatcard');
    const all = await cards.count();
    if (phone) await page.locator('.filteropen').click();
    const form = page.locator(phone ? 'dialog[open]' : '.filters');
    await form.locator('label', { hasText: 'To rent' }).click();
    await form.locator('.chip', { hasText: '3' }).first().click();
    await form.locator('.selectbutton').click();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    if (phone) await page.locator('.sheetend .btn.main').click();
    await page.waitForTimeout(200);
    const some = await cards.count();
    assert.ok(some > 0 && some < all, `${some} of ${all}`);
    assert.match(page.url(), /offer=rent&rooms=3/);
    await page.reload();
    await page.waitForTimeout(400);
    assert.equal(await cards.count(), some);
    await page.locator('.activelist .active').first().click();
    assert.ok(await cards.count() >= some);
    await page.locator('.listbar .selectbutton').click();
    await page.keyboard.press('End');
    await page.keyboard.press('Enter');
    assert.match(page.url(), /order=high/);
    await go(page, '/flats/?floor=6-6&offer=rent');
    assert.equal(await cards.count(), 0);
    assert.ok(await page.locator('.empty button').isVisible());
  });
  await check(`${device}: save and compare`, options, async (page) => {
    await go(page, '/flats/');
    for (const index of [0, 1, 2]) await page.locator('.flatcard').nth(index).locator('.actions button').nth(1).click();
    await page.locator('.flatcard').nth(3).locator('.actions button').nth(1).click();
    assert.match(await page.locator('.notice').innerText(), /three/i);
    await page.locator('.flatcard .heart').first().click();
    await go(page, '/saved/');
    assert.equal(await page.locator('.flatcard').count(), 1);
    await go(page, '/compare/');
    assert.equal(await page.locator('.comparetable thead th').count(), 3);
    await page.getByRole('button', { name: /^Remove/ }).first().click();
    assert.equal(await page.locator('.comparetable thead th').count(), 2);
    await page.getByRole('button', { name: 'Copy the address' }).click();
    const sent = await page.evaluate(() => navigator.clipboard.readText());
    assert.match(sent, /\?flats=\d-\d\d\.\d-\d\d$/);
    await page.evaluate(() => localStorage.clear());
    await page.goto(sent);
    await page.waitForTimeout(400);
    assert.equal(await page.locator('.comparetable thead th').count(), 2);
  });
  await check(`${device}: calculator`, options, async (page) => {
    await go(page, '/mortgage-calculator/?price=650000');
    const result = () => page.locator('.bigresult strong').innerText().then((text) => text.replace(/\s/g, ' '));
    assert.equal(await result(), 'PLN 3,675.25');
    const rate = page.getByRole('textbox', { name: 'Yearly rate' });
    await rate.fill('6,5');
    await rate.press('Enter');
    assert.equal(await result(), 'PLN 3,511.08');
    await page.locator('.loanform label', { hasText: 'Falling' }).click();
    assert.notEqual(await result(), 'PLN 3,511.08');
    await page.locator('.plotarea').focus();
    await page.keyboard.press('ArrowRight');
    assert.match(await page.locator('.charttip').innerText(), /Year 1/);
    await page.getByRole('button', { name: 'Show the table' }).click();
    assert.equal(await page.locator('.loanresult tbody tr').count(), 25);
    await page.locator('.costs .switch').first().click();
    assert.match(await page.locator('.costs').innerText(), /13,000/);
  });
  await check(`${device}: menus, language, theme, accessibility panel`, options, async (page) => {
    await go(page, '/flats/2-03/');
    if (phone) await page.getByRole('button', { name: 'Menu' }).click();
    else await page.getByRole('button', { name: 'Tools and guides' }).click();
    const link = page.locator(phone ? '.sheetnav a' : '.mega a', { hasText: 'Mortgage calculator' }).first();
    assert.ok(await link.isVisible());
    await page.keyboard.press('Escape');
    await page.waitForTimeout(100);
    assert.equal(await link.isVisible().catch(() => false), false);
    if (phone) await page.getByRole('button', { name: 'Menu' }).click();
    await page.getByRole('button', { name: 'Dark theme' }).locator('visible=true').click();
    await page.getByRole('link', { name: 'Polski' }).locator('visible=true').first().click();
    await page.waitForURL(/\/pl\/mieszkania\/2-03\/$/);
    await page.waitForTimeout(400);
    assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'dark');
    await page.locator('.headend [data-a11y-open]').locator('visible=true').click();
    await page.waitForTimeout(300);
    assert.ok(await page.locator('.a11yp__panel').isVisible());
  });
}

await check('text and links without scripts', { ...PHONE, javaScriptEnabled: false }, async (page) => {
  await page.goto(`${base}/pl/poradniki/koszty-zakupu-mieszkania/`);
  assert.ok((await page.locator('.prose').innerText()).length > 2000);
  assert.ok(await page.locator('.foot a').count() > 12);
  await page.goto(`${base}/flats/`);
  assert.ok(await page.locator('.flatcard h2 a').count() > 20);
});
await check('notice about a new version', DESKTOP, async (page) => {
  await go(page, '/');
  await page.evaluate(() => dispatchEvent(new Event('rentapp:update')));
  assert.ok(await page.getByRole('button', { name: 'Reload' }).isVisible());
});

for (const path of ['/', '/flats/', '/guides/costs-of-buying-a-flat-in-poland/']) await check(`speed of ${path}`, PHONE, async (page, context) => {
  const client = await context.newCDPSession(page);
  // The slow phone profile of Lighthouse: 1.6 Mbit/s, 150 ms, processor four times slower.
  await client.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * 128, uploadThroughput: 750 * 128 });
  await client.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.addInitScript(() => {
    window.seen = { lcp: 0, cls: 0 };
    new PerformanceObserver((list) => { window.seen.lcp = list.getEntries().at(-1).startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((list) => { for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.seen.cls += entry.value; }).observe({ type: 'layout-shift', buffered: true });
  });
  await page.goto(base + path, { waitUntil: 'load' });
  await page.waitForTimeout(2500);
  const { lcp, cls } = await page.evaluate(() => window.seen);
  console.log(`${path} LCP ${Math.round(lcp)} ms, CLS ${cls.toFixed(4)}`);
  assert.ok(lcp > 0 && lcp < 2000, `LCP ${lcp}`);
  assert.ok(cls < 0.02, `CLS ${cls}`);
});

await browser.close();
server.close();
if (faults.length) { console.error(`${faults.join('\n')}\n${faults.length} failed, ${passed} passed`); process.exit(1); }
console.log(`${passed} browser checks passed`);
