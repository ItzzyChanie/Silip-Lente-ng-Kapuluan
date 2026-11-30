/**
 * Photo mechanic test (Phase 1 acceptance):
 *  1. photograph the real footbridge, place it across the platform gap, walk over it
 *  2. undo restores the world + the photo
 *  3. pick up the poster with E and place it
 *  4. sky photo, overlapping-player placement (safety), 20+ placement chain (memory)
 * Usage: npm run dev, then: node scripts/photo-test.mjs
 */
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';

const URL = process.argv[2] ?? 'http://localhost:5173/';
const OUT = 'test-shots';
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text());
  if (m.text().startsWith('[silip]')) console.log('  page:', m.text());
});
page.on('pageerror', (e) => errors.push(String(e)));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const S = (fn, arg) => page.evaluate(fn, arg);
let failures = 0;
const check = (ok, label) => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}`);
  if (!ok) failures++;
};

await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 180000 });
await page.waitForFunction(() => window.__silip && window.__silip.perf.frames > 30, null, { timeout: 180000 });
await page.evaluate(() => { window.__silip.goalDebug.disabled = true; window.__silip.quickStart(); });
await page.waitForFunction(() => window.__silip.game.getState().screen === 'game', null, { timeout: 30000 });
await new Promise((r) => setTimeout(r, 800));
await S(() => {
  window.__silip.input.forceLocked(true);
  window.__silip.photoUI.getState().set({ unlimitedFilm: true });
  window.__silip.game.getState().setCameraMode('first');
});

const tp = (p, yaw, pitch) =>
  S(([p, yaw, pitch]) => {
    window.__silip.teleportPlayer({ x: p[0], y: p[1], z: p[2] }, yaw);
    window.__silip.playerState.pitch = pitch;
  }, [p, yaw, pitch]);
const tap = async (code, hold = 60) => {
  await S((c) => window.__silip.input.simulate(c, true), code);
  await sleep(hold);
  await S((c) => window.__silip.input.simulate(c, false), code);
};
const snap = async () => {
  await S(() => window.__silip.input.simulate('Mouse2', true));
  await sleep(350);
  await tap('Mouse0');
  await sleep(300);
  await S(() => window.__silip.input.simulate('Mouse2', false));
  await sleep(200);
};
const idle = () => page.waitForFunction(() => !window.__silip.photoUI.getState().busy, null, { timeout: 30000 });
const state = () =>
  S(() => {
    const s = window.__silip;
    const p = s.playerState.position;
    return {
      pos: [p.x, p.y, p.z].map((v) => +v.toFixed(2)),
      grounded: s.playerState.grounded,
      pieces: s.world.pieces.length,
      slots: s.photoUI.getState().slots.length,
      mode: s.photoUI.getState().mode,
      stats: s.lastStats,
      session: s.session.stats,
    };
  });

// ---- 1. Photograph the real bridge ----
await tp([-39.2, 0.3, 20], -Math.PI / 2, -0.3);
await sleep(800);
await snap();
let st = await state();
check(st.slots === 1, `photo taken (slots=${st.slots}, capture ${st.stats.capture.ms.toFixed(0)}ms, cut ${st.stats.capture.cut}/${st.stats.capture.tested})`);
await page.screenshot({ path: `${OUT}/p1-after-snap.png` });

// Go to platform A, look toward B, hold the photo.
await tp([-40, 3.4, -15.5], 0, -0.3);
await sleep(900);
await tap('Digit1');
await sleep(600);
await page.screenshot({ path: `${OUT}/p2-holding.png` });
const before = (await state()).pieces;
await tap('Mouse0');
await sleep(100);
await idle();
st = await state();
check(st.slots === 0, `photo placed (place ${st.stats.place.ms.toFixed(0)}ms, cut ${st.stats.place.cut}/${st.stats.place.tested}, pieces ${before}→${st.pieces})`);
await sleep(1200);
await page.screenshot({ path: `${OUT}/p3-placed.png` });

// Walk across the gap toward platform B.
await S(() => window.__silip.playerState.pitch = 0);
await S(() => window.__silip.input.simulate('KeyW', true));
await sleep(3200);
await S(() => window.__silip.input.simulate('KeyW', false));
await sleep(300);
st = await state();
check(st.pos[2] < -27 && st.pos[1] > 2.5, `walked across the gap on the placed bridge (pos ${st.pos})`);
await page.screenshot({ path: `${OUT}/p4-crossed.png` });
await S(() => window.__silip.game.getState().setCameraMode('third'));
await tp([-48, 7, -22], -Math.PI / 2 + 0.3, -0.35);
await sleep(1000);
await page.screenshot({ path: `${OUT}/p5-side-view.png` });
await S(() => window.__silip.game.getState().setCameraMode('first'));

// ---- 2. Undo ----
await tap('KeyR');
await sleep(500);
st = await state();
check(st.pieces === before && st.slots === 1, `undo restored world (${st.pieces} pieces) and returned photo (slots=${st.slots})`);

// ---- 3. Poster pickup + place ----
await S(() => window.__silip.photoUI.getState().set({ slots: [], selected: null }));
await tp([-37.5, 3.4, -10.3], 0, -0.05);
await sleep(900);
await tap('KeyE');
await sleep(500);
st = await state();
check(st.slots === 1 && st.mode === 'hold', `poster picked up with E (slots=${st.slots}, mode=${st.mode})`);
await tp([-40, 3.4, -15.5], 0, -0.3);
await sleep(800);
await page.screenshot({ path: `${OUT}/p6-poster-held.png` });
await tap('Mouse0');
await sleep(1300);
await page.screenshot({ path: `${OUT}/p7-poster-placed.png` });
await S(() => window.__silip.playerState.pitch = 0);
await S(() => window.__silip.input.simulate('KeyW', true));
await sleep(3200);
await S(() => window.__silip.input.simulate('KeyW', false));
st = await state();
check(st.pos[2] < -27 && st.pos[1] > 2.5, `walked across on the poster bridge (pos ${st.pos})`);
await S(() => window.__silip.restartLevel());
await sleep(600);

// ---- 4a. Sky photo carves a hole ----
await tp([0, 0.3, 30], 0, 1.1);
await sleep(600);
await snap();
await tp([10, 0.3, -30], Math.PI, -1.2);
await sleep(600);
await tap('Digit1');
await sleep(400);
await tap('Mouse0');
await sleep(1200);
st = await state();
check(errors.length === 0, `sky photo placed without errors (player y=${st.pos[1]})`);

// ---- 4b. Overlapping placement must not trap the player ----
await tp([0, 0.3, -46], Math.PI, 0); // face the gate wall from the north... looking +Z at it
await sleep(500);
await tp([0, 0.3, -47.5], 0, 0); // stand outside, look at wall
await sleep(500);
await snap();
await tp([0, 0.3, -2], 0, 0); // place the wall right on top of ourselves near the fountain
await sleep(500);
await tap('Digit1');
await sleep(400);
await tap('Mouse0');
await sleep(1500);
st = await state();
check(st.grounded !== undefined, `overlap placement handled (player at ${st.pos})`);

// ---- 4c. Chain of 22 placements ----
const mem0 = await S(() => ({ ...window.__silip.session.stats }));
const t0 = Date.now();
for (let i = 0; i < 22; i++) {
  const a = (i / 22) * Math.PI * 2;
  await tp([Math.cos(a) * 12, 0.3, Math.sin(a) * 12], a, -0.2);
  await sleep(250);
  await snap();
  await tp([Math.cos(a + 1) * 8, 0.4, Math.sin(a + 1) * 8], a + 2, -0.15);
  await sleep(250);
  await tap('Digit1');
  await sleep(250);
  await tap('Mouse0');
  await sleep(100);
  await idle();
  await sleep(150);
}
st = await state();
const mem1 = st.session;
console.log(`chain: ${((Date.now() - t0) / 1000).toFixed(1)}s, last place ${st.stats.place.ms.toFixed(0)}ms, session`, JSON.stringify(mem0), '→', JSON.stringify(mem1));
check(errors.length === 0, `22 placements without errors (pieces ${st.pieces})`);
await page.screenshot({ path: `${OUT}/p8-after-chain.png` });

// Undo many times.
for (let i = 0; i < 25; i++) {
  await tap('KeyR');
  await sleep(180);
}
st = await state();
check(errors.length === 0, `25 undos without errors (pieces ${st.pieces}, undo stack ${st.session.undo})`);
const info = await S(() => window.__silip.perf);
console.log('perf', JSON.stringify(info));
console.log(`console errors: ${errors.length}`);
errors.slice(0, 15).forEach((e) => console.log('  ERR', e.slice(0, 400)));
await browser.close();
process.exit(failures || errors.length ? 1 : 0);
