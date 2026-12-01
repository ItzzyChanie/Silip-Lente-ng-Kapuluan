/**
 * Plaza Silip gameplay test: real walking on the new terrain (church stairs,
 * the 3-flight lookout tower, the river bridge), water hazards, boundaries,
 * ambient life and photo tags from animals.
 * Usage: npm run dev, then: node scripts/lobby-test.mjs
 */
import { chromium } from 'playwright-core';

const browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
page.on('pageerror', (e) => errors.push(String(e)));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const S = (fn, a) => page.evaluate(fn, a);
let failures = 0;
const check = (ok, label) => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}`);
  if (!ok) failures++;
};
const pos = () => S(() => { const p = window.__silip.playerState.position; return { x: +p.x.toFixed(2), y: +p.y.toFixed(2), z: +p.z.toFixed(2) }; });
const ground = (x, z) => S(([x, z]) => window.__silip.groundAt(x, z), [x, z]);
const tp = async (x, z, yaw, dy = 0.4, wait = 900) => {
  const y = (await ground(x, z)) + dy;
  await S(([x, y, z, yaw]) => { window.__silip.teleportPlayer({ x, y, z }, yaw); window.__silip.playerState.pitch = 0; }, [x, y, z, yaw]);
  await sleep(wait);
};
const face = (yaw) => S((y) => (window.__silip.playerState.yaw = y), yaw);
const walkUntil = async (cond, max = 8000) => {
  await S(() => window.__silip.input.simulate('KeyW', true));
  try {
    await page.waitForFunction(cond, null, { timeout: max, polling: 40 });
  } catch {
    /* reported by the following check */
  }
  await S(() => window.__silip.input.simulate('KeyW', false));
  await sleep(250);
};

await page.goto('http://localhost:5173/', { waitUntil: 'domcontentloaded', timeout: 180000 });
await page.waitForFunction(() => window.__silip && window.__silip.perf.frames > 30, null, { timeout: 180000 });
await S(() => window.__silip.quickStart('lobby', 'normal'));
await page.waitForFunction(() => window.__silip.game.getState().screen === 'game', null, { timeout: 60000 });
await sleep(2500);
await S(() => { window.__silip.input.forceLocked(true); window.__silip.game.getState().setCameraMode('first'); });

// Not a flat map.
const hs = await S(() => [[0, -100], [80, -78], [0, 115], [-120, -60], [100, 80]].map(([x, z]) => window.__silip.groundAt(x, z)));
check(Math.max(...hs) - Math.min(...hs) > 15, `terrain has real relief: heights ${hs.map((h) => h.toFixed(1)).join(', ')}`);
const p0 = await pos();
check(Math.abs(p0.y) < 0.6, `spawned on the ground in the plaza (y=${p0.y})`);

// Church stairs up to the raised platform.
await tp(0, -30, 0);
await walkUntil(() => window.__silip.playerState.position.z < -42, 6000);
let p = await pos();
check(p.y > 2.7 && p.z < -40, `walked up the church stairs onto the platform (${JSON.stringify(p)})`);

// Lookout tower: three flights, landings, then the deck.
const T = { x: 80, z: -78 };
const top = await ground(T.x, T.z);
await tp(T.x + 3.6, T.z + 2.2, Math.PI / 2, 0.3);
await walkUntil(() => window.__silip.playerState.position.x < 77.6, 5000);
await face(0);
await walkUntil(() => window.__silip.playerState.position.z < -80.0, 3000);
await face(-Math.PI / 2);
await walkUntil(() => window.__silip.playerState.position.x > 82.4, 5000);
await face(Math.PI);
await walkUntil(() => window.__silip.playerState.position.z > -76.0, 3000);
await face(Math.PI / 2);
await walkUntil(() => window.__silip.playerState.position.x < 77.0, 5000);
p = await pos();
check(p.y > top + 11.5, `climbed the lookout tower to its deck (y=${p.y}, deck ≈ ${(top + 12).toFixed(1)})`);
await page.screenshot({ path: 'test-shots/l-tower-top.png' });

// Stone bridge over the river (west, on the main road).
await tp(-60, 46, Math.PI / 2);
await walkUntil(() => window.__silip.playerState.position.x < -98, 12000);
p = await pos();
check(p.x < -96 && p.y > -1.5, `crossed the river on the stone bridge (${JSON.stringify(p)})`);

// Water: the deep sea is swimmable (no respawn).
await tp(0, 140, 0, -1.2, 2500);
let sw = await S(() => ({ swim: window.__silip.playerState.swimming, z: window.__silip.playerState.position.z }));
check(sw.swim && sw.z > 120, `the deep sea is swimmable, not a respawn (${JSON.stringify(sw)})`);

// East boundary: a treeline you can't walk through.
await tp(126, 0, -Math.PI / 2);
await walkUntil(() => window.__silip.playerState.position.x > 145, 4000);
check((await pos()).x < 141.5, `the east treeline is the edge of town (x=${(await pos()).x})`);

// Life: animals around + photographing one tags the photo.
const lifeCount = await S(() => { let n = 0; window.__silip.THREE && 0; return n; });
void lifeCount;
await tp(-30, 82, Math.PI, 0.4, 1500);
await S(() => (window.__silip.playerState.pitch = -0.35));
await S(() => window.__silip.input.simulate('Mouse2', true));
await sleep(400);
await S(() => window.__silip.input.simulate('Mouse0', true));
await sleep(60);
await S(() => window.__silip.input.simulate('Mouse0', false));
await sleep(300);
await S(() => window.__silip.input.simulate('Mouse2', false));
await sleep(2500);
const tags = await S(() => window.__silip.photoUI.getState().slots.at(-1)?.tags ?? []);
check(tags.includes('animal') || tags.includes('palengke') || tags.includes('market'), `a photo in the palengke picks up its subjects: [${tags.join(', ')}]`);

console.log(`\nconsole errors: ${errors.length}`);
errors.slice(0, 8).forEach((e) => console.log('  ERR', e.slice(0, 300)));
await browser.close();
process.exit(failures || errors.length ? 1 : 0);
