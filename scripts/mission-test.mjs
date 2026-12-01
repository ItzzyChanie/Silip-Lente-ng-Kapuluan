/**
 * Missions & economy test: portal gating, poster-bridge solution, challenge
 * scoring, stars, rewards, coins and achievements.
 * Usage: npm run dev, then: node scripts/mission-test.mjs
 */
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';

const URL = process.argv[2] ?? 'http://localhost:5173/';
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
const tap = async (code) => {
  await S((c) => window.__silip.input.simulate(c, true), code);
  await sleep(60);
  await S((c) => window.__silip.input.simulate(c, false), code);
};
const tp = (p, yaw, pitch = 0) => S(([p, yaw, pitch]) => { window.__silip.teleportPlayer({ x: p[0], y: p[1], z: p[2] }, yaw); window.__silip.playerState.pitch = pitch; }, [p, yaw, pitch]);

await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 180000 });
await page.evaluate(() => localStorage.removeItem('silip-saves'));
await page.reload({ waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__silip && window.__silip.perf.frames > 30, null, { timeout: 180000 });
await S(() => window.__silip.quickStart('test-plaza', 'normal'));
await page.waitForFunction(() => window.__silip.game.getState().screen === 'game', null, { timeout: 30000 });
await sleep(800);
await S(() => { window.__silip.input.forceLocked(true); window.__silip.game.getState().setCameraMode('first'); });
await sleep(400);

const missions = await S(() => window.__silip.missions.getState().missions.map((m) => `${m.kind}:${m.id}`));
check(missions.length === 4, `missions loaded (${missions.join(', ')})`);
await page.screenshot({ path: 'test-shots/x-01-tracker.png' });

// Portal is closed before the bridge.
await tp([-40, 3.4, -27.5], 0);
await sleep(500);
await tp([-40, 3.4, -29], 0);
await sleep(1500);
check(!(await S(() => window.__silip.game.getState().result)), 'portal stays closed until the main mission is done');
await page.screenshot({ path: 'test-shots/x-02-portal-closed.png' });

// Collect 2 coins (progress on Kolektor).
for (const p of [[-12, 0.5, -6], [12.5, 0.5, -10]]) {
  await tp(p, 0);
  await sleep(700);
}
const coins = await S(() => window.__silip.missions.getState().missions.find((m) => m.id === 'kolektor').objectives[0].progress);
check(coins === 2, `coin pickups advance the collect challenge (${coins}/5)`);

// Poster route: pick up, place across the gap.
await tp([-37.5, 3.4, -10.3], 0, -0.05);
await sleep(900);
await tap('KeyE');
await sleep(600);
await tp([-40, 3.4, -15.5], 0, -0.3);
await sleep(900);
await tap('Mouse0');
await sleep(200);
await page.waitForFunction(() => !window.__silip.photoUI.getState().busy, null, { timeout: 30000 });
await sleep(400);
const bridgeDone = await S(() => window.__silip.missions.getState().missions.find((m) => m.id === 'main').objectives[0].done);
check(bridgeDone, 'placing the bridge poster in the gap completes the objective');

// Walk to the portal.
await S(() => { window.__silip.playerState.pitch = 0; window.__silip.input.simulate('KeyW', true); });
await page.waitForFunction(() => !!window.__silip.game.getState().result, null, { timeout: 25000 }).catch(() => {});
await S(() => window.__silip.input.simulate('KeyW', false));
console.log('  after walk:', JSON.stringify(await S(() => ({ p: window.__silip.playerState.position, frozen: window.__silip.playerState.frozen, open: window.__silip.missions.getState().missions[0].objectives.map((o) => o.done) }))));
await page.screenshot({ path: 'test-shots/x-02b-walk.png' });
const res = await S(() => window.__silip.game.getState().result);
check(!!res, `level complete by walking across (stars ${res?.stars}, +₱${res?.piso})`);
check(res && res.stars === 2, 'stars: 2 (Matipid + Walang Tulong done, Kolektor not)');
await sleep(2500);
await page.screenshot({ path: 'test-shots/x-03-complete.png' });
const save = await S(() => window.__silip.save.getState().slots[2]);
check(save.levels['test-plaza'].challenges.length === 2, `challenges saved (${save.levels['test-plaza'].challenges.join(', ')})`);
check(['unang-lagay', 'unang-biyahe', 'matipid', 'walang-hint'].every((a) => save.achievements.includes(a)), `achievements unlocked (${save.achievements.join(', ')})`);
check(save.piso > 300, `piso rewarded (₱${save.piso})`);

// Retry: missions reset, collected coins come back as ghosts (count, but no money).
await page.getByText('Retry').first().click();
await sleep(1200);
await S(() => window.__silip.input.forceLocked(true));
const reset = await S(() => window.__silip.missions.getState().missions.every((m) => !m.done && m.objectives.every((o) => !o.done)));
check(reset, 'Retry resets all missions');
const before = await S(() => window.__silip.save.getState().slots[2].piso);
await tp([-12, 0.5, -6], 0);
await sleep(800);
const after = await S(() => ({ piso: window.__silip.save.getState().slots[2].piso, prog: window.__silip.missions.getState().missions.find((m) => m.id === 'kolektor').objectives[0].progress, coins: window.__silip.save.getState().slots[2].stats.coins }));
check(after.piso === before && after.prog === 1, `ghost coin counts for the challenge (${after.prog}/5) without paying again (₱${before}→₱${after.piso})`);
check(after.coins === 2, `ghost coin doesn't inflate the coin achievement stat (${after.coins})`);

// Timed challenge: force a 1-second timer and let it run out.
await S(() => window.__silip.missions.getState().patch('kolektor', (m) => ({ ...m, timeLeft: 1 })));
await sleep(1800);
const failed = await S(() => window.__silip.missions.getState().missions.find((m) => m.id === 'kolektor').failed);
check(failed === true, 'timed challenge fails cleanly when time runs out');
await page.screenshot({ path: 'test-shots/x-04-timer-failed.png' });

// Back to the plaza: a new player gets only the first-steps tutorial; once done, the hub has no missions.
await S(() => window.__silip.game.getState().startLevel('lobby'));
await page.waitForFunction(() => window.__silip.game.getState().screen === 'game', null, { timeout: 20000 });
await sleep(600);
const hubMissions = await S(() => window.__silip.missions.getState().missions.map((m) => m.title));
check(hubMissions.length <= 1 && (hubMissions.length === 0 || hubMissions[0].includes('Unang Hakbang')), `hub only has the first-steps tutorial (${JSON.stringify(hubMissions)})`);
await S(() => window.__silip.save.getState().update((s) => ({ stats: { ...s.stats, lobbyTour: 1 } })));
await S(() => window.__silip.game.getState().startLevel('lobby'));
await page.waitForFunction(() => window.__silip.game.getState().screen === 'game', null, { timeout: 20000 });
await sleep(600);
check((await S(() => window.__silip.missions.getState().missions.length)) === 0, 'after the tutorial the hub has no missions');
console.log(`console errors: ${errors.length}`);
errors.slice(0, 10).forEach((e) => console.log('  ERR', e.slice(0, 300)));
await browser.close();
process.exit(failures || errors.length ? 1 : 0);
