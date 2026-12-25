/*
 * Draws the pictures that are kept in the repository from the finished site: the icons and the screenshots of the README (docs). Run it after `npm run build` when a title or the look changed.
 * Usage: PLAYWRIGHT=/path/to/playwright-core/index.mjs CHROME=/path/to/chrome PYTHON=python3 npm run images [icons|docs]
 * The pictures of shared links (public/og) are not drawn here:
 * standard/share in github.com/dawidolko/dawidolko photographs the pages and adds the band.
 * The browser and Pillow are not dependencies of the site, so the workflow does not run this file.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { serve } from './serve.mjs';

const wanted = process.argv.slice(2);
const wants = (part) => !wanted.length || wanted.includes(part);
const { chromium } = await import(process.env.PLAYWRIGHT ?? 'playwright-core');
const base = 'http://localhost:4176';
const server = await serve(4176);
const browser = await chromium.launch({ executablePath: process.env.CHROME });
const folder = mkdtempSync(join(tmpdir(), 'rentapp-'));
/** Pillow makes smaller files than the browser does. */
const save = (from, to, quality = 82, width = 0) => execFileSync(process.env.PYTHON ?? 'python3', ['-c', `
import sys
from PIL import Image
source, target, quality, width = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
image = Image.open(source)
image = image.convert('RGB') if not target.endswith(('.png', '.ico')) else image
if width: image = image.resize((width, round(image.height * width / image.width)), Image.LANCZOS)
image.save(target, quality=quality, optimize=True, **({'method': 6} if target.endswith('.webp') else {}))
`, from, to, String(quality), String(width)]);
const quiet = { serviceWorkers: 'block', reducedMotion: 'reduce', colorScheme: 'light' };

if (wants('icons')) {
  const page = await browser.newPage({ viewport: { width: 512, height: 512 } });
  const draw = async (target, size, { full = false } = {}) => {
    const svg = readFileSync('public/favicon.svg', 'utf8');
    // A maskable icon fills the square, and its drawing keeps to the middle, because the phone cuts the shape.
    const inner = full ? svg.replace(' rx="4"', '').replace(/(<path.*)<\/svg>/, '<g transform="translate(4.8 4.8) scale(0.7)">$1</g></svg>') : svg;
    await page.setContent(`<style>body{margin:0}svg{display:block;width:512px;height:512px}</style>${inner}`);
    const file = join(folder, 'icon.png');
    await page.screenshot({ path: file, omitBackground: true });
    save(file, target, 90, size);
  };
  await draw('public/icon-192.png', 192);
  await draw('public/icon-512.png', 512);
  await draw('public/icon-maskable-512.png', 512, { full: true });
  await draw('public/apple-touch-icon.png', 180, { full: true });
  await draw('public/favicon.ico', 48);
  await page.close();
}

if (wants('docs')) {
  mkdirSync('docs/screenshots', { recursive: true });
  const shots = [
    ['home', '/', {}], ['floor', '/#3-02', {}], ['floor-dark', '/#floor-4', { colorScheme: 'dark' }],
    ['flats', '/flats/', {}], ['flat', '/flats/1-03/', {}], ['compare', '/compare/?flats=3-02.4-01.3-04', {}], ['mortgage', '/mortgage-calculator/', {}],
    ['sunlight', '/guides/apartment-orientation-and-sunlight/', { colorScheme: 'dark' }],
    ['phone-home', '/pl/', { phone: true }], ['phone-flat', '/#4-04', { phone: true }], ['phone-dark', '/flats/', { phone: true, colorScheme: 'dark' }],
  ];
  for (const [name, path, { phone, ...options }] of shots) {
    const context = await browser.newContext({ ...quiet, viewport: phone ? { width: 390, height: 844 } : { width: 1440, height: 900 }, deviceScaleFactor: 2, ...options });
    const page = await context.newPage();
    await page.goto(base + path);
    await page.waitForTimeout(700);
    const file = join(folder, 'shot.png');
    await page.screenshot({ path: file });
    save(file, `docs/screenshots/${name}.webp`, 84, phone ? 780 : 1800);
    await context.close();
  }

  // The banner: the name beside the building with one floor open.
  const banner = await browser.newPage({ viewport: { width: 1600, height: 500 }, ...quiet });
  await banner.goto(`${base}/#floor-3`);
  await banner.waitForTimeout(700);
  await banner.evaluate(() => {
    const [logo, building] = [document.querySelector('.head .logo'), document.querySelector('.scene .building')];
    const style = Object.assign(document.createElement('style'), { textContent: `
      body { width: 1600px; height: 500px; overflow: hidden; background: var(--sky); }
      .logo { position: absolute; left: 90px; top: 150px; font-size: 104px; } .logo svg { width: 54px; height: 54px; }
      p { position: absolute; left: 92px; top: 280px; width: 620px; font-size: 34px; line-height: 1.3; font-weight: 500; }
      .building { position: absolute; left: 760px; top: -165px; width: 800px; }` });
    document.body.replaceChildren(style, logo, building, Object.assign(document.createElement('p'), { textContent: 'Choose a flat on the building itself. A demonstration with an invented house.' }));
  });
  await banner.waitForTimeout(100);
  await banner.screenshot({ path: join(folder, 'banner.png') });
  save(join(folder, 'banner.png'), 'docs/readme/banner.webp', 88);
  await banner.close();

  for (const [name, viewport, width] of [['desktop', { width: 1440, height: 900 }, 1440], ['mobile', { width: 390, height: 844 }, 520]]) {
    const page = await browser.newPage({ viewport, deviceScaleFactor: 2, ...quiet });
    await page.goto(`${base}/`);
    await page.waitForTimeout(500);
    await page.screenshot({ path: join(folder, 'shot.png') });
    save(join(folder, 'shot.png'), `docs/readme/${name}.webp`, 84, width);
    await page.close();
  }

  // The demonstration: floors lift off one after another, a flat is chosen, the sun moves, the page of the flat opens.
  const demo = await browser.newPage({ viewport: { width: 1280, height: 800 }, ...quiet });
  const frames = [];
  const frame = async (time) => { const file = join(folder, `frame-${frames.length}.png`); await demo.waitForTimeout(250); await demo.screenshot({ path: file }); frames.push([file, time]); };
  await demo.goto(`${base}/`);
  await demo.waitForTimeout(500);
  await frame(1300);
  for (const hour of ['12', '14', '16', '10']) { await demo.locator('#sun-hour').fill(hour); await frame(450); }
  for (const level of [5, 4, 3]) { await demo.locator('.lift .stop', { hasText: String(level) }).click(); await frame(700); }
  await demo.locator('.flatlist button').nth(1).click();
  await frame(2000);
  await demo.goto(`${base}/flats/3-02/`);
  await frame(1800);
  await demo.goto(`${base}/compare/?flats=3-02.4-01.3-04`);
  await frame(2000);
  await demo.close();
  execFileSync(process.env.PYTHON ?? 'python3', ['-c', `
import sys
from PIL import Image
target, *rest = sys.argv[1:]
images = [Image.open(name).convert('RGB').resize((960, 600), Image.LANCZOS) for name in rest[::2]]
images[0].save(target, save_all=True, append_images=images[1:], duration=[int(time) for time in rest[1::2]], loop=0, quality=74, method=6)
`, 'docs/readme/demo.webp', ...frames.flat().map(String)]);
}
await browser.close();
server.close();
rmSync(folder, { recursive: true });
