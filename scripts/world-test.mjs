/**
 * Worlds 1–4 solvability test: plays each world's intended solution on the
 * strictest difficulty (Batikan: 8 film, no hints), checks every objective,
 * walks/climbs the photo-built structures and finishes through the portal.
 * Usage: npm run dev, then: node scripts/world-test.mjs [worldId] [difficulty]
 */
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';

const ONLY = process.argv[2] && process.argv[2] !== 'all' ? process.argv[2] : null;
const DIFF = process.argv[3] ?? 'batikan';
mkdirSync('test-shots', { recursive: true });
const browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
page.on('pageerror', (e) => errors.push(String(e)));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const S = (fn, arg) => page.evaluate(fn, arg);
let failures = 0;
const check = (ok, label) => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}`);
  if (!ok) failures++;
};
const tap = async (code, hold = 60) => {
  await S((c) => window.__silip.input.simulate(c, true), code);
  await sleep(hold);
  await S((c) => window.__silip.input.simulate(c, false), code);
};
const tp = async (p, yaw, pitch = 0, wait = 700) => {
  await S(([p, yaw, pitch]) => {
    window.__silip.teleportPlayer({ x: p[0], y: p[1], z: p[2] }, yaw);
    window.__silip.playerState.pitch = pitch;
  }, [p, yaw, pitch]);
  await sleep(wait);
};
const lens = (l, zoom = 1) => S(([l, z]) => window.__silip.photoUI.setState({ lens: l, zoom: z }), [l, zoom]);
const idle = () => page.waitForFunction(() => !window.__silip.photoUI.getState().busy, null, { timeout: 30000 });
const snap = async () => {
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
const selectByTag = async (tag) => {
  const i = await S((t) => window.__silip.photoUI.getState().slots.findIndex((m) => (m.tags ?? []).includes(t)), tag);
  if (i < 0) throw new Error(`no photo with tag ${tag}`);
  await S((i) => window.__silip.photoUI.setState({ selected: i, mode: 'hold' }), i);
  await sleep(500);
};
const selectLast = async () => {
  await S(() => { const n = window.__silip.photoUI.getState().slots.length; window.__silip.photoUI.setState({ selected: n - 1, mode: 'hold' }); });
  await sleep(500);
};
const place = async () => {
  await tap('Mouse0');
  await sleep(150);
  await idle();
  await sleep(700);
};
const walk = async (ms, key = 'KeyW') => {
  await S((k) => window.__silip.input.simulate(k, true), key);
  await sleep(ms);
  await S((k) => window.__silip.input.simulate(k, false), key);
  await sleep(300);
};
const pos = () => S(() => { const p = window.__silip.playerState.position; return { x: +p.x.toFixed(2), y: +p.y.toFixed(2), z: +p.z.toFixed(2) }; });
const objDone = (mission, obj) => S(([m, o]) => !!window.__silip.missions.getState().missions.find((x) => x.id === m)?.objectives.find((x) => x.id === o)?.done, [mission, obj]);
const talkThrough = async () => {
  await tap('KeyE');
  await sleep(500);
  for (let i = 0; i < 40; i++) {
    const open = await S(() => window.__silip.playerState.frozen);
    if (!open) break;
    await tap('KeyE');
    await sleep(350);
  }
};
const shot = (n) => page.screenshot({ path: `test-shots/w-${n}.png` });

async function start(level) {
  await S(([l, d]) => window.__silip.quickStart(l, d), [level, DIFF]);
  await page.waitForFunction((l) => window.__silip.game.getState().screen === 'game' && window.__silip.game.getState().levelId === l, level, { timeout: 30000 });
  await sleep(1500);
  await S(() => { window.__silip.input.forceLocked(true); window.__silip.game.getState().setCameraMode('first'); });
  await sleep(500);
  console.log(`\n=== ${level} (${DIFF}) film=${await S(() => window.__silip.photoUI.getState().film)}`);
}
async function finish(level, portal, yaw = 0) {
  await tp(portal, yaw, 0, 2500);
  const res = await S(() => window.__silip.game.getState().result);
  check(!!res, `${level}: level complete through the portal (stars ${res?.stars}, photos ${res?.photosUsed})`);
  await shot(`${level}-complete`);
  await S(() => window.__silip.game.getState().setResult(null));
}

async function intramuros() {
  await start('intramuros');
  await shot('intramuros-start');
  await tp([-27, 0.3, -33.5], 0, -0.2);
  await tap('KeyE');
  await sleep(600);
  check(await S(() => { const s = window.__silip.save.getState(); const sv = s.slots[s.active]; return !!sv?.levels?.intramuros?.tarsiFound; }), 'intramuros: found the hidden Tarsi (+₱50, saved)');
  await tp([8, 0.3, 18.3], 0, -0.05);
  await tap('KeyE');
  await sleep(800);
  check((await S(() => window.__silip.photoUI.getState().mode)) === 'hold', 'intramuros: picked up the drawbridge poster');
  await tp([0, 0.3, 15.2], 0, -0.3);
  await place();
  await shot('intramuros-drawbridge');
  await S(() => (window.__silip.playerState.pitch = 0));
  await walk(3800);
  check(await objDone('main', 'enter'), `intramuros: walked over the drawbridge into the city (${JSON.stringify(await pos())})`);
  await tp([18, 0.3, -14], 0, -0.15);
  await snap();
  await tp([0, 0.3, -6], 0, -0.15);
  await selectByTag('fountain');
  await place();
  check(await objDone('main', 'fountain'), 'intramuros: fountain restored on the pedestal');
  await shot('intramuros-fountain');
  await tp([5, 0.3, -7.6], 0, 0);
  await talkThrough();
  check(await objDone('main', 'tess'), 'intramuros: talked to Ate Tess');
  await tp([-24, 0.3, -8], 0, 0);
  await snap();
  await tp([6, 0.3, -18.55], 0, 0);
  await selectByTag('stairs');
  await place();
  await walk(5500);
  const p = await pos();
  check(p.y > 5.8, `intramuros: climbed the copied staircase onto the bastion (y=${p.y})`);
  await shot('intramuros-bastion');
  await finish('intramuros', [0, 6.6, -41.5]);
}

async function banaue() {
  await start('banaue');
  check((await S(() => window.__silip.photoUI.getState().unlockedLenses.join(','))).includes('panorama'), 'banaue: Wide & Panorama lenses unlocked');
  await shot('banaue-start');
  await lens('standard');
  await tp([0, 2.3, 13.7], 0, -0.1);
  await snap();
  await tp([0, 4.3, 3.6], 0, -0.1);
  await selectByTag('stairs');
  await place();
  await walk(2500);
  check(await objDone('main', 'top'), `banaue: climbed the copied stairs to the third terrace (${JSON.stringify(await pos())})`);
  await lens('wide');
  await tp([-9, 2.3, 17.5], 0, -0.45);
  await snap();
  await tp([-9, 4.3, 7.5], 0, -0.45);
  await selectByTag('channel');
  await place();
  check(await objDone('main', 'channel'), 'banaue: irrigation channel fixed (Wide lens)');
  await shot('banaue-channel');
  await tp([-14, 0.3, 38], 0, -0.15);
  await snap();
  check(await objDone('malawak', 'w'), 'banaue: Malawak challenge (carabao with Wide)');
  await selectByTag('carabao');
  await tp([-8, 0.3, 38.2], 0, 0);
  await talkThrough();
  check(await objDone('main', 'carabao'), 'banaue: showed Mang Ambo the carabao photo');
  await S(() => window.__silip.photoUI.setState({ selected: null, mode: 'idle' }));
  await lens('panorama');
  await tp([0, 0.3, 30], 0, 0.05);
  await snap();
  check(await objDone('panorama', 'p'), 'banaue: Panoramiko challenge');
  await lens('standard');
  await tp([45, 0.3, 29.2], 0, -0.3);
  await snap();
  // Walk west along the third terrace to its end, then bridge the gap.
  await tp([0, 6.3, -7], Math.PI / 2, 0);
  await walk(6300);
  const end = await pos();
  check(end.x < -25 && end.y > 5.8, `banaue: walked along the third terrace to its west end (${JSON.stringify(end)})`);
  await tp([-28.8, 6.3, -7], Math.PI / 2, -0.3);
  await selectByTag('bridge');
  await place();
  await S(() => (window.__silip.playerState.pitch = 0));
  await walk(5500);
  const p = await pos();
  check(p.x < -50 && p.y > 5.8, `banaue: crossed the gorge on the hanging bridge (${JSON.stringify(p)})`);
  await shot('banaue-gorge');
  await finish('banaue', [-69, 6.5, 4], Math.PI / 2);
}

async function bohol() {
  await start('bohol');
  check((await S(() => window.__silip.photoUI.getState().lens)) === 'zoom', 'bohol: Zoom lens unlocked and equipped');
  await sleep(3000);
  check(!(await S(() => { const s = window.__silip.save.getState(); return s.slots[s.active].owned.join(','); })).includes('lens:wide'), 'bohol: a fresh save only gets the Zoom lens (no stale Wide unlock)');
  await shot('bohol-start');
  await lens('zoom', 3);
  await tp([0, 0.3, 26.1], 0, -0.22);
  await snap();
  await tp([0, 0.3, 0.3], 0, -0.22);
  await selectByTag('toy_bridge');
  await place();
  check(await objDone('higante', 'g'), 'bohol: Higante challenge (placed at 3×)');
  await shot('bohol-toybridge');
  await S(() => (window.__silip.playerState.pitch = 0));
  await walk(3500);
  check(await objDone('main', 't1'), `bohol: walked the giant toy bridge to the island tarsier (${JSON.stringify(await pos())})`);
  await lens('standard', 1);
  await tp([30, 0.3, 30], 0, -0.2);
  await snap();
  await tp([-30, 0.3, 2], 0, -0.2);
  await selectLast();
  await place();
  check(await objDone('main', 'boulder'), 'bohol: boulder carved away');
  await walk(3500);
  check(await objDone('main', 't2'), `bohol: reached the cave tarsier (${JSON.stringify(await pos())})`);
  await shot('bohol-cave');
  await tp([20, 0.3, 37.5], 0, 0);
  await snap();
  await tp([24, 0.3, 9], 0, 0);
  await selectByTag('stairs');
  await place();
  await walk(3000);
  check(await objDone('main', 't3'), `bohol: climbed the copied porch stairs to the rock tarsier (${JSON.stringify(await pos())})`);
  await shot('bohol-rock');
  await finish('bohol', [0, 0.4, -43.5]);
}

async function vigan() {
  await start('vigan');
  check((await S(() => window.__silip.photoUI.getState().lens)) === 'old', 'vigan: Lumang Litrato lens unlocked and equipped');
  await shot('vigan-start');
  await lens('standard');
  await tp([-22, 0.3, 47], -Math.PI / 2, -0.1);
  await snap();
  await tp([4, 0.3, 46.3], 0, -0.05);
  await tap('KeyE');
  await sleep(800);
  await tp([0, 0.3, 43.2], 0, -0.3);
  await place(); // standard lens: must be refused
  check(await S(() => window.__silip.photoUI.getState().slots.some((m) => m.source === 'lola')), "vigan: Lola's photo refused without the Lumang Litrato lens");
  await lens('old');
  await S(() => { const i = window.__silip.photoUI.getState().slots.findIndex((m) => m.source === 'lola'); window.__silip.photoUI.setState({ selected: i, mode: 'hold' }); });
  await sleep(500);
  await place();
  check(await objDone('main', 'bridge'), 'vigan: old bridge restored with the Lumang Litrato lens');
  await shot('vigan-bridge');
  await S(() => (window.__silip.playerState.pitch = 0));
  await walk(4000);
  check((await pos()).z < 28, `vigan: crossed the restored bridge (${JSON.stringify(await pos())})`);
  // The Tikbalang Loop: walking past z=-4 brings you back.
  await lens('standard');
  await tp([0, 0.3, 0], 0, 0);
  await walk(2000);
  const looped = await pos();
  check(looped.z > 5, `vigan: Tikbalang Loop sends you back (z=${looped.z})`);
  await tp([0, 0.3, 4], 0, 0.05);
  await snap();
  await selectByTag('vigan_exit');
  await place();
  check(await objDone('main', 'loop'), 'vigan: loop broken by placing the exit photo');
  await walk(9000);
  const out = await pos();
  check(out.z < -26, `vigan: walked out through the gate (z=${out.z})`);
  await shot('vigan-fiesta');
  await selectByTag('kalesa');
  await tp([6, 0.3, -32], 0, 0);
  await talkThrough();
  check(await objDone('main', 'kalesa'), 'vigan: showed Kapitana Rosa the kalesa photo');
  await S(() => window.__silip.photoUI.setState({ selected: null, mode: 'idle' }));
  await tp([-10, 0.3, -50], 0.785, 0.05);
  await snap();
  check(await objDone('simbahan', 's'), 'vigan: Simbahan challenge');
  await finish('vigan', [14, 0.4, -45.5]);
}

await page.goto('http://localhost:5173/', { waitUntil: 'domcontentloaded', timeout: 180000 });
await page.evaluate(() => localStorage.removeItem('silip-saves'));
await page.reload({ waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__silip && window.__silip.perf.frames > 30, null, { timeout: 180000 });
for (const [id, fn] of [['intramuros', intramuros], ['banaue', banaue], ['bohol', bohol], ['vigan', vigan]]) {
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
