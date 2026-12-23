// Visual check: screenshot the built site so it can be compared with docs/design/screenshots/v3/.
//
// Usage:
//   npm run build && npm run preview      (in one terminal; serves http://localhost:4321)
//   npm run shots                         (in another; writes to .shots/, which is git-ignored)
//   npm run shots -- /education/          (only one page)
//
// Each page is captured whole, light and dark, at the two widths of the design captures (1440 and 390).
// A file has the name of its v3 counterpart: .shots/home-light-1440.png next to v3/home-light-1440.jpg.
// SHOTS_BASE sets another address, e.g. SHOTS_BASE=http://localhost:4816 for a preview on that port.

import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const BASE = process.env.SHOTS_BASE ?? 'http://localhost:4321';
const OUT = '.shots';
const PAGES = process.argv.slice(2).length
  ? process.argv.slice(2)
  : ['/', '/research/', '/experience/', '/education/', '/projects/', '/writing/', '/reading/'];

const VIEWPORTS = [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
];
const THEMES = ['light', 'dark'];

const slug = (p) => (p === '/' ? 'home' : p.replaceAll('/', '')).replace(/[^a-z0-9-]/gi, '');

// A whole-page capture keeps the viewport at its normal size, so the fixed layers would be drawn once, on the
// first screen. As in the v3 captures: the background is spread over the whole page (stretched downwards), and the
// dock and the back-to-top button sit where they are once the page is scrolled to its end.
const fitToPage = () => {
  const image = document.querySelector('.bg-image');
  const cover = getComputedStyle(image).backgroundSize === 'cover';
  const boxW = innerWidth * 1.08; // .bg-image is 8% larger than the viewport (inset: -4%)
  const boxH = innerHeight * 1.08;
  const ratio = 1.6; // the background files are 16:10
  const height = cover ? Math.max(boxH, boxW / ratio) : boxH * 2; // portrait screens use `auto 200%`
  const stretch = document.documentElement.scrollHeight / innerHeight;
  const style = document.createElement('style');
  style.textContent = `
    body { position: relative; }
    .bg, .dock-wrap, .back-to-top { position: absolute; }
    .bg-image { background-size: ${height * ratio}px ${height * stretch}px; }
    .back-to-top { animation: none; }`;
  document.head.append(style);
};

await mkdir(OUT, { recursive: true });
// CHROMIUM_PATH lets you reuse an installed Chrome/Chromium instead of `npx playwright install chromium`.
const browser = await chromium.launch(
  process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {},
);

for (const viewport of VIEWPORTS) {
  for (const theme of THEMES) {
    const context = await browser.newContext({ viewport, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    await context.addInitScript((t) => {
      try { localStorage.setItem('theme', t); } catch {}
    }, theme);
    const page = await context.newPage();

    for (const path of PAGES) {
      await page.goto(BASE + path, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      await page.evaluate(fitToPage);
      const file = `${OUT}/${slug(path)}-${theme}-${viewport.width}.png`;
      await page.screenshot({ path: file, fullPage: true });
      console.log('saved', file);
    }
    await context.close();
  }
}

await browser.close();
