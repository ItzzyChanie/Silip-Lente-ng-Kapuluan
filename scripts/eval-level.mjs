// Dev tool: load a level headless and print the result of a JS expression (window.__silip is `g`).
// node scripts/eval-level.mjs <level> "<expression>"
import { chromium } from 'playwright-core';
const [level, expr] = process.argv.slice(2);
const browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--use-angle=d3d11'] });
const page = await browser.newPage();
await page.goto('http://localhost:5173/', { waitUntil: 'domcontentloaded', timeout: 180000 });
await page.waitForFunction(() => window.__silip && window.__silip.perf.frames > 10, null, { timeout: 180000 });
await page.evaluate((l) => window.__silip.quickStart(l, 'normal'), level);
await page.waitForFunction((l) => window.__silip.game.getState().levelId === l && window.__silip.game.getState().screen === 'game', level, { timeout: 120000 });
const out = await page.evaluate(async (e) => { const g = window.__silip; return JSON.stringify(await new Function('g', `return (${e});`)(g)); }, expr);
console.log(out);
await browser.close();
