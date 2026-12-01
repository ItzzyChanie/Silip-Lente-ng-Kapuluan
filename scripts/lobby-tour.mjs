/**
 * Visual tour of Plaza Silip: screenshots from key spots + FPS + errors.
 * Usage: npm run dev, then: node scripts/lobby-tour.mjs
 */
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';

mkdirSync('test-shots', { recursive: true });
const browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
page.on('pageerror', (e) => errors.push(String(e)));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const S = (fn, a) => page.evaluate(fn, a);

const t0 = Date.now();
await page.goto('http://localhost:5173/', { waitUntil: 'domcontentloaded', timeout: 180000 });
await page.waitForFunction(() => window.__silip && window.__silip.perf.frames > 30, null, { timeout: 180000 });
console.log(`boot ${(Date.now() - t0) / 1000}s`);
await page.screenshot({ path: 'test-shots/t-title.png' });
const t1 = Date.now();
await S(() => window.__silip.quickStart('lobby', 'normal'));
await page.waitForFunction(() => window.__silip.game.getState().screen === 'game', null, { timeout: 60000 });
console.log(`lobby load ${(Date.now() - t1) / 1000}s, pieces ${await S(() => window.__silip.world.pieces.length)}`);
await sleep(2500);
await S(() => window.__silip.input.forceLocked(true));

const spots = [
  ['spawn', [0, 0.5, 30], 0, -0.05, 'third'],
  ['church-stairs', [0, 0.5, -26], 0, 0.12, 'first'],
  ['lookout-deck', [80, 0, -80.5], Math.PI * 0.8, -0.22, 'first', 12.3],
  ['beach', [20, 0, 100], Math.PI, 0, 'first'],
  ['paddies', [-90, 0, -40], Math.PI / 2, -0.1, 'first'],
  ['palengke', [-25, 0, 58], Math.PI, -0.05, 'first'],
  ['east-street', [70, 0, 40], 0, -0.02, 'first'],
  ['river-bridge', [-62, 0, 52], Math.PI / 2, -0.08, 'first'],
];
for (const [name, p, yaw, pitch, cam, dy = 0] of spots) {
  await S(([p, yaw, pitch, cam, dy]) => {
    const g = window.__silip;
    const y = (g.groundAt ? g.groundAt(p[0], p[2]) : 0) + dy + 0.4;
    g.teleportPlayer({ x: p[0], y: Math.max(p[1], y), z: p[2] }, yaw);
    g.playerState.pitch = pitch;
    g.game.getState().setCameraMode(cam);
  }, [p, yaw, pitch, cam, dy]);
  await sleep(2200);
  const fps = await S(() => window.__silip.perf.fps ?? 0);
  console.log(`${name}: pos ${await S(() => JSON.stringify(Object.values(window.__silip.playerState.position).map((v) => +v.toFixed(1))))} fps ${fps}`);
  await page.screenshot({ path: `test-shots/t-${name}.png` });
}
console.log(`errors ${errors.length}`);
errors.slice(0, 8).forEach((e) => console.log('  ERR', e.slice(0, 300)));
await browser.close();
