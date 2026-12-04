/**
 * Shared harness for the world tests (browser, input, photo and walking helpers).
 * Worlds 1–8 solvability test: plays each world's intended solution on the
 * strictest difficulty (Batikan: 8 film, no hints), checks every objective,
 * walks/climbs the photo-built structures and finishes through the portal.
 * Usage: npm run dev, then: node scripts/world-test.mjs [worldId] [difficulty]
 */
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';

export const ONLY = process.argv[2] && process.argv[2] !== 'all' ? process.argv[2] : null;
export const DIFF = process.argv[3] ?? 'batikan';
mkdirSync('test-shots', { recursive: true });
export const browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
export const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
export const errors = [];
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
page.on('pageerror', (e) => errors.push(String(e)));
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const S = (fn, arg) => page.evaluate(fn, arg);
let failures = 0;
export const failureCount = () => failures;
export const check = (ok, label) => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}`);
  if (!ok) failures++;
};
export const tap = async (code, hold = 60) => {
  await S((c) => window.__silip.input.simulate(c, true), code);
  await sleep(hold);
  await S((c) => window.__silip.input.simulate(c, false), code);
};
export const tp = async (p, yaw, pitch = 0, wait = 700) => {
  await S(([p, yaw, pitch]) => {
    window.__silip.teleportPlayer({ x: p[0], y: p[1], z: p[2] }, yaw);
    window.__silip.playerState.pitch = pitch;
  }, [p, yaw, pitch]);
  await sleep(wait);
};
/** Teleport onto the ground (terrain-aware): dy = height above the ground. */
export const tpG = async (x, z, yaw, pitch = 0, dy = 0.3, wait = 800) => {
  const y = (await S(([x, z]) => window.__silip.groundAt(x, z), [x, z])) + dy;
  await tp([x, y, z], yaw, pitch, wait);
};
export const lens = (l, zoom = 1) => S(([l, z]) => window.__silip.photoUI.setState({ lens: l, zoom: z }), [l, zoom]);
export const idle = () => page.waitForFunction(() => !window.__silip.photoUI.getState().busy, null, { timeout: 30000 });
export const snap = async () => {
  const before = await S(() => window.__silip.photoUI.getState().slots.length);
  await S(() => window.__silip.input.simulate('Mouse2', true));
  await sleep(400);
  await tap('Mouse0');
  await sleep(350);
  await S(() => window.__silip.input.simulate('Mouse2', false));
  await sleep(250);
  // wait for the background capture so tags are known
  await page.waitForFunction((n) => window.__silip.photoUI.getState().slots.length > n || window.__silip.photoUI.getState().slots.length === 5, before, { timeout: 10000 });
  await sleep(900);
};
export const selectByTag = async (tag) => {
  const i = await S((t) => window.__silip.photoUI.getState().slots.findIndex((m) => (m.tags ?? []).includes(t)), tag);
  if (i < 0) throw new Error(`no photo with tag ${tag}`);
  await S((i) => window.__silip.photoUI.setState({ selected: i, mode: 'hold' }), i);
  await sleep(500);
};
export const selectLast = async () => {
  await S(() => { const n = window.__silip.photoUI.getState().slots.length; window.__silip.photoUI.setState({ selected: n - 1, mode: 'hold' }); });
  await sleep(500);
};
export const place = async () => {
  await tap('Mouse0');
  await sleep(150);
  await idle();
  await sleep(700);
};
export const walk = async (ms, key = 'KeyW') => {
  await S((k) => window.__silip.input.simulate(k, true), key);
  await sleep(ms);
  await S((k) => window.__silip.input.simulate(k, false), key);
  await sleep(300);
};
/** Hold a key until `cond(playerPos)` is true in the page (or `max` ms pass). */
export const walkUntil = async (cond, max = 8000, key = 'KeyW') => {
  await S((k) => window.__silip.input.simulate(k, true), key);
  try {
    await page.waitForFunction(cond, null, { timeout: max, polling: 50 });
  } catch {
    /* timed out: the check that follows reports it */
  }
  await S((k) => window.__silip.input.simulate(k, false), key);
  await sleep(300);
};
export const pos = () => S(() => { const p = window.__silip.playerState.position; return { x: +p.x.toFixed(2), y: +p.y.toFixed(2), z: +p.z.toFixed(2) }; });
export const objDone = (mission, obj) => S(([m, o]) => !!window.__silip.missions.getState().missions.find((x) => x.id === m)?.objectives.find((x) => x.id === o)?.done, [mission, obj]);
export const talkThrough = async () => {
  await tap('KeyE');
  await sleep(500);
  for (let i = 0; i < 40; i++) {
    const open = await S(() => window.__silip.playerState.frozen);
    if (!open) break;
    await tap('KeyE');
    await sleep(350);
  }
};
export const shot = (n) => page.screenshot({ path: `test-shots/w-${n}.png` });

export async function start(level) {
  await S(([l, d]) => window.__silip.quickStart(l, d), [level, DIFF]);
  // Manila has a much larger build and a staged loading screen; allow its
  // terrain + 682 pieces + shader warm-up to complete on slower test machines.
  await page.waitForFunction((l) => window.__silip.game.getState().screen === 'game' && window.__silip.game.getState().levelId === l, level, { timeout: 60000 });
  await sleep(1500);
  await S(() => { window.__silip.input.forceLocked(true); window.__silip.game.getState().setCameraMode('first'); });
  await sleep(500);
  console.log(`\n=== ${level} (${DIFF}) film=${await S(() => window.__silip.photoUI.getState().film)}`);
}
export async function finish(level, portal, yaw = 0) {
  await tp(portal, yaw, 0, 2500);
  const res = await S(() => window.__silip.game.getState().result);
  check(!!res, `${level}: level complete through the portal (stars ${res?.stars}, photos ${res?.photosUsed})`);
  await shot(`${level}-complete`);
  await S(() => window.__silip.game.getState().setResult(null));
}

export const flagOn = (f) => S((f) => window.__silip.levelFlags.getState().flags.includes(f), f);
export const waitFor = (fn, arg, timeout = 60000) => page.waitForFunction(fn, arg, { timeout });
/** Snap attempt that may be refused (no new photo expected). */
export const trySnap = async () => {
  await S(() => window.__silip.input.simulate('Mouse2', true));
  await sleep(400);
  await tap('Mouse0');
  await sleep(350);
  await S(() => window.__silip.input.simulate('Mouse2', false));
  await sleep(600);
};
export const look = (yaw, pitch) => S(([y, p]) => { window.__silip.playerState.yaw = y; window.__silip.playerState.pitch = p; }, [yaw, pitch]);


/** Run the given worlds, report console errors and exit with a status code. */
export async function runAll(worlds) {
  await page.goto('http://localhost:5173/', { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.evaluate(() => localStorage.removeItem('silip-saves'));
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__silip && window.__silip.perf.frames > 30, null, { timeout: 180000 });
  for (const [id, fn] of worlds) {
    if (ONLY && ONLY !== id) continue;
    try {
      await fn();
    } catch (e) {
      failures++;
      console.log(`FAIL  ${id}: crashed — ${String(e).slice(0, 300)}`);
      await shot(`${id}-crash`);
    }
  }
  console.log(`\nconsole errors: ${errors.length}`);
  errors.slice(0, 10).forEach((e) => console.log('  ERR', e.slice(0, 300)));
  await browser.close();
  process.exit(failures || errors.length ? 1 : 0);

}
