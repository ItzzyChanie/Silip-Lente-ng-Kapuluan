/** Screenshots of the title screen and the How to Play pages. */
import { chromium } from 'playwright-core';
const browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
page.on('pageerror', (e) => errors.push(String(e)));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await page.goto('http://localhost:5173/', { waitUntil: 'domcontentloaded', timeout: 180000 });
await page.waitForFunction(() => window.__silip && window.__silip.perf.frames > 30, null, { timeout: 180000 });
await sleep(1500);
await page.screenshot({ path: 'test-shots/howto-title.png' });
await page.click('[data-howto]');
await sleep(1200);
const screen = await page.evaluate(() => window.__silip.game.getState().screen);
console.log('screen after click:', screen);
for (const n of [1, 3, 5]) {
  await page.screenshot({ path: `test-shots/howto-page${n}.png` });
  await page.keyboard.press('ArrowRight');
  await sleep(400);
  await page.keyboard.press('ArrowRight');
  await sleep(700);
}
console.log(`errors ${errors.length}`);
errors.slice(0, 5).forEach((e) => console.log('  ERR', e.slice(0, 300)));
await browser.close();
