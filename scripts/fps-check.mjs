/**
 * Frame-rate check on the Medium graphics preset: for each world, after a
 * warm-up, turn the camera a full circle at the spawn and at every gap's
 * viewpoint, sampling the smoothed FPS. Reports average and lowest per world.
 * Usage: npm run dev, then: node scripts/fps-check.mjs [levelId|all]
 */
import { chromium } from 'playwright-core';

const ONLY = process.argv[2] && process.argv[2] !== 'all' ? process.argv[2] : null;
const LEVELS = ['lobby', 'intramuros', 'vigan', 'banaue', 'bohol', 'mayon', 'underground', 'boracay', 'manila'].filter((l) => !ONLY || l === ONLY);
const browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const S = (fn, a) => page.evaluate(fn, a);

await page.goto('http://localhost:5173/', { waitUntil: 'domcontentloaded', timeout: 180000 });
await page.waitForFunction(() => window.__silip && window.__silip.perf.frames > 30, null, { timeout: 180000 });
await S(() => window.__silip.settings.setState({ graphics: 'medium' }));
const rows = [];
for (const level of LEVELS) {
  await S((l) => window.__silip.quickStart(l, 'normal'), level);
  await page.waitForFunction((l) => window.__silip.game.getState().screen === 'game' && window.__silip.game.getState().levelId === l, level, { timeout: 90000 });
  await S(() => { window.__silip.input.forceLocked(true); window.__silip.game.getState().setCameraMode('first'); });
  await sleep(6000); // shader compile + streaming warm-up
  const views = await S(() => {
    const g = window.__silip;
    const lv = g.currentLevel();
    const out = [{ pos: [g.playerState.position.x, g.playerState.position.y, g.playerState.position.z] }];
    for (const gp of lv.gaps ?? []) out.push({ pos: [gp.view.pos[0], gp.view.pos[1] - g.playerState.eyeHeight + 0.3, gp.view.pos[2]] });
    return out;
  });
  const samples = [];
  for (const v of views) {
    await S((p) => window.__silip.teleportPlayer({ x: p[0], y: p[1], z: p[2] }, 0), v.pos);
    await sleep(1500);
    for (let i = 0; i < 16; i++) {
      await S((y) => { window.__silip.playerState.yaw = y; window.__silip.playerState.pitch = 0; }, (i / 16) * Math.PI * 2);
      await sleep(250);
      samples.push(await S(() => window.__silip.perf.fps));
    }
  }
  const avg = samples.reduce((a, b) => a + b, 0) / samples.length;
  const min = Math.min(...samples);
  const draw = await S(() => window.__silip.perf.drawCalls);
  rows.push({ level, avg: +avg.toFixed(1), min: +min.toFixed(1), drawCalls: draw, views: views.length });
  console.log(`${level.padEnd(12)} avg ${avg.toFixed(1)}  min ${min.toFixed(1)}  draw calls ${draw}  (${views.length} viewpoints)`);
}
await browser.close();
const below = rows.filter((r) => r.avg < 55);
console.log(below.length ? `\nBelow 55 FPS average: ${below.map((r) => r.level).join(', ')}` : '\nAll worlds average ≥ 55 FPS on Medium.');
