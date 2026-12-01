/**
 * Visual check of the guidance UI: welcome card, map (M), Gabay (H).
 * Usage: npm run dev, then: node scripts/guide-check.mjs <levelId>
 */
import { chromium } from 'playwright-core';

const level = process.argv[2] ?? 'intramuros';
const browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
page.on('pageerror', (e) => errors.push(String(e)));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const S = (fn, a) => page.evaluate(fn, a);
await page.goto('http://localhost:5173/', { waitUntil: 'domcontentloaded', timeout: 180000 });
await page.waitForFunction(() => window.__silip && window.__silip.perf.frames > 30, null, { timeout: 180000 });
await S((l) => window.__silip.quickStart(l, 'normal'), level);
await page.waitForFunction((l) => window.__silip.game.getState().screen === 'game' && window.__silip.game.getState().levelId === l, level, { timeout: 90000 });
await sleep(5000);
await page.screenshot({ path: `test-shots/guide-${level}-welcome.png` });
await S(() => window.__silip.input.forceLocked(true));
await sleep(1500);
await page.screenshot({ path: `test-shots/guide-${level}-banner.png` });
await page.keyboard.press('KeyM');
await sleep(1500);
await page.screenshot({ path: `test-shots/guide-${level}-map.png` });
await page.keyboard.press('Escape');
await sleep(500);
await S(() => window.__silip.input.forceLocked(true));
await sleep(300);
await page.keyboard.press('KeyH');
await sleep(1200);
await page.screenshot({ path: `test-shots/guide-${level}-gabay.png` });
console.log(`errors ${errors.length}`);
errors.slice(0, 8).forEach((e) => console.log('  ERR', e.slice(0, 300)));
await browser.close();
