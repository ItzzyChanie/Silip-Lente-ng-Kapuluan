/**
 * Automated smoke test: opens the running dev server in a headless browser
 * (Edge or Chrome already installed on the PC), drives the player through the
 * debug hooks, saves screenshots to ./test-shots and reports console errors.
 *
 * Usage:  npm run dev   (in one terminal)
 *         npm run smoke (in another)            optional: URL as first arg
 */
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';

const URL = process.argv[2] ?? 'http://localhost:5173/';
const OUT = 'test-shots';
mkdirSync(OUT, { recursive: true });

async function launch() {
  const args = ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'];
  for (const channel of ['msedge', 'chrome']) {
    try {
      return await chromium.launch({ channel, headless: true, args });
    } catch {
      /* try next */
    }
  }
  throw new Error('No Edge/Chrome found for the smoke test.');
}

const browser = await launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
const warnings = [];
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text());
  if (m.type() === 'warning') warnings.push(m.text());
});
page.on('pageerror', (e) => errors.push(String(e)));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const S = (fn, arg) => page.evaluate(fn, arg);

// First load can be slow while Vite pre-bundles dependencies.
await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 180000 });
await page.waitForFunction(() => window.__silip && window.__silip.perf.frames > 30, null, { timeout: 180000 });
await page.evaluate(() => window.__silip.quickStart());
await page.waitForFunction(() => window.__silip.game.getState().screen === 'game', null, { timeout: 30000 });
await new Promise((r) => setTimeout(r, 800));
await sleep(1500);
await page.screenshot({ path: `${OUT}/01-click-to-play.png` });

// "Lock" the pointer and play.
await S(() => window.__silip.input.forceLocked(true));
await sleep(500);
await page.screenshot({ path: `${OUT}/02-third-person.png` });

const pos = () => S(() => ({ ...window.__silip.playerState.position, grounded: window.__silip.playerState.grounded }));
const p0 = await pos();
await S(() => window.__silip.input.simulate('KeyW', true));
await sleep(1200);
await S(() => window.__silip.input.simulate('KeyW', false));
const p1 = await pos();
console.log('walk  dz =', (p1.z - p0.z).toFixed(2), 'grounded', p1.grounded);

await S(() => {
  window.__silip.input.simulate('ShiftLeft', true);
  window.__silip.input.simulate('KeyW', true);
});
await sleep(800);
await S(() => {
  window.__silip.input.simulate('ShiftLeft', false);
  window.__silip.input.simulate('KeyW', false);
});
const p2 = await pos();
console.log('run   dz =', (p2.z - p1.z).toFixed(2));

await S(() => window.__silip.input.simulate('Space', true));
await sleep(50);
await S(() => window.__silip.input.simulate('Space', false));
await sleep(250);
const p3 = await pos();
console.log('jump  dy =', (p3.y - p2.y).toFixed(2), 'grounded', p3.grounded);
await sleep(1200);
const p4 = await pos();
console.log('land  y  =', p4.y.toFixed(2), 'grounded', p4.grounded);

const camBefore = await S(() => window.__silip.game.getState().cameraMode);
await S(() => window.__silip.input.simulate('KeyV', true));
await sleep(50);
await S(() => window.__silip.input.simulate('KeyV', false));
await sleep(800);
const camAfter = await S(() => window.__silip.game.getState().cameraMode);
console.log(`camera mode ${camBefore} → ${camAfter}`);
if (camBefore === camAfter) errors.push('V did not toggle the camera mode');
if (Math.abs(p1.z - p0.z) < 1) errors.push('walking did not move the player');
if (p3.y - p2.y < 0.5) errors.push('jumping did not lift the player');
await page.screenshot({ path: `${OUT}/03-first-person.png` });

// Scenic shots from a few spots.
const shots = [
  ['04-jeepneys', [20, 0.3, 12], 0.35, -0.05],
  ['05-store', [6, 0.3, -4], -0.45, 0.0],
  ['06-pond-bridge', [-18, 0.3, 26], 1.45, -0.12],
  ['07-gap', [-40, 3.5, -16], 0, -0.25],
];
for (const [name, p, yaw, pitch] of shots) {
  await S(([p, yaw, pitch]) => {
    const s = window.__silip;
    s.teleportPlayer({ x: p[0], y: p[1], z: p[2], clone() { return this; } }, yaw);
    s.playerState.pitch = pitch;
  }, [p, yaw, pitch]);
  await sleep(900);
  await page.screenshot({ path: `${OUT}/${name}.png` });
}

// Back to the plaza for lighting + graphics preset checks.
await S(() => {
  const s = window.__silip;
  s.teleportPlayer({ x: 6, y: 0.3, z: 12, clone() { return this; } }, -0.35);
  s.playerState.pitch = 0.02;
});
await sleep(400);
console.log('back at plaza', JSON.stringify(await pos()));
for (const preset of ['sunset', 'night']) {
  await S((p) => window.__silip.game.getState().setLightPreset(p), preset);
  await sleep(2500);
  await page.screenshot({ path: `${OUT}/08-${preset}.png` });
}
await S(() => window.__silip.game.getState().setLightPreset('morning'));
const presetPerf = {};
for (const g of ['low', 'high', 'medium']) {
  await S((g) => window.__silip.settings.getState().set({ graphics: g }), g);
  await sleep(2500);
  presetPerf[g] = await S(() => ({ fps: Math.round(window.__silip.perf.fps), calls: window.__silip.perf.drawCalls }));
  await page.screenshot({ path: `${OUT}/09-gfx-${g}.png` });
}
console.log('presets', JSON.stringify(presetPerf));

const perf = await S(() => ({ fps: window.__silip.perf.fps, calls: window.__silip.perf.drawCalls, tris: window.__silip.perf.triangles, pieces: window.__silip.world.pieces.length }));
console.log('perf', JSON.stringify(perf));
console.log(`console errors: ${errors.length}`);
errors.slice(0, 20).forEach((e) => console.log('  ERR', e.slice(0, 300)));
console.log(`console warnings: ${warnings.length}`);
warnings.slice(0, 10).forEach((e) => console.log('  WARN', e.slice(0, 200)));
await browser.close();
process.exit(errors.length ? 1 : 0);
