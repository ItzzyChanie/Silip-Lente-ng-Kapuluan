/**
 * Menu & save flow test: title → menu → new game (slot + difficulty) → loading
 * → game → pause → settings → album → level complete → menu → continue → load.
 * Usage: npm run dev, then: node scripts/menu-test.mjs
 */
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';

const URL = process.argv[2] ?? 'http://localhost:5173/';
const OUT = 'test-shots';
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
page.on('pageerror', (e) => errors.push(String(e)));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const S = (fn, arg) => page.evaluate(fn, arg);
const screen = () => S(() => window.__silip.game.getState().screen);
let failures = 0;
const check = (ok, label) => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}`);
  if (!ok) failures++;
};
const shot = (n) => page.screenshot({ path: `${OUT}/m-${n}.png` });
const clickText = async (t) => {
  await page.getByText(t, { exact: false }).first().click();
  await sleep(450);
};

await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 180000 });
await page.evaluate(() => localStorage.removeItem('silip-saves'));
await page.reload({ waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__silip && window.__silip.perf.frames > 30, null, { timeout: 180000 });
await sleep(1200);
check((await screen()) === 'title', 'boots to title screen');
await shot('01-title');

await page.keyboard.press('Enter');
await sleep(700);
check((await screen()) === 'menu', 'any key → main menu');
await shot('02-menu');

await clickText('New Game');
check((await screen()) === 'newGame', 'new game screen');
await clickText('Empty slot');
await page.locator('input').fill('Juan');
await clickText('Mahirap');
await shot('03-newgame');
await clickText('Simulan!');
check((await screen()) === 'loading', 'loading screen');
await sleep(600);
await shot('04-loading');
await page.waitForFunction(() => window.__silip.game.getState().screen === 'game', null, { timeout: 20000 });
await sleep(800);
await shot('05-click-to-play');
const film = await S(() => window.__silip.photoUI.getState().film);
check(film === 14, `Mahirap difficulty gives 14 film (got ${film})`);

// Play, then pause.
await S(() => window.__silip.input.forceLocked(true));
await sleep(400);
await S(() => window.__silip.input.forceLocked(false));
await sleep(500);
check(await S(() => window.__silip.game.getState().paused), 'unlock → paused');
await shot('06-pause');
await clickText('Settings');
check((await screen()) === 'settings', 'pause → settings');
await clickText('Key Bindings');
await shot('07-settings-keys');
await clickText('Controls');
await shot('08-settings-controls');
await page.keyboard.press('Escape');
await sleep(500);
check((await screen()) === 'game', 'Esc from settings → back to game');

// Snap a photo so the album has something.
await S(() => window.__silip.input.forceLocked(true));
await S(() => window.__silip.input.simulate('Mouse2', true));
await sleep(400);
await S(() => window.__silip.input.simulate('Mouse0', true));
await sleep(60);
await S(() => window.__silip.input.simulate('Mouse0', false));
await sleep(300);
await S(() => window.__silip.input.simulate('Mouse2', false));
await sleep(1200);
const album = await S(() => window.__silip.save.getState().slots[0]?.album.length ?? 0);
check(album === 1, `photo saved to album (${album})`);
await S(() => window.__silip.input.forceLocked(true));

// Lobby: we should be in Plaza Silip in third person with NPCs around.
check((await S(() => window.__silip.game.getState().levelId)) === 'lobby', 'new game starts in Plaza Silip');
const spawnPos = await S(() => window.__silip.playerState.position);
check(spawnPos.z > 25, `player spawns at the plaza entrance, not inside the fountain (z=${spawnPos.z.toFixed(1)})`);
await S(() => {
  window.__silip.teleportPlayer({ x: 2, y: 0.5, z: 22 }, 0.3);
  window.__silip.playerState.pitch = -0.15;
});
await sleep(1500);
await shot('09a-lobby');
await sleep(1500);
console.log('lobby perf', JSON.stringify(await S(() => ({ fps: Math.round(window.__silip.perf.fps), calls: window.__silip.perf.drawCalls, tris: window.__silip.perf.triangles }))));
await S(() => window.__silip.input.simulate('KeyG', true));
await sleep(60);
await S(() => window.__silip.input.simulate('KeyG', false));
await sleep(500);
await shot('09b-emote');
// Emote wheel: hold G, flick, release.
await S(() => window.__silip.input.simulate('KeyG', true));
await sleep(200);
await page.mouse.move(640, 300);
await S(() => { window.__silip.input.mouseDX = 0; });
await sleep(100);
await shot('09b1-wheel');
await S(() => window.__silip.input.simulate('KeyG', false));
await sleep(300);

// Talk to Mang Kanor at the terminal → level select → jeepney ride.
await S(() => window.__silip.teleportPlayer({ x: 4, y: 0.5, z: 32.6 }, 0));
await sleep(900);
await S(() => window.__silip.input.simulate('KeyE', true));
await sleep(60);
await S(() => window.__silip.input.simulate('KeyE', false));
await sleep(2500);
await shot('09b2-dialogue');
await S(() => window.__silip.input.simulate('Digit1', true));
await sleep(60);
await S(() => window.__silip.input.simulate('Digit1', false));
await sleep(800);
check((await S(() => window.__silip.lobby.getState().panel)) === 'terminal', 'E on Mang Kanor → dialogue → "Sakay na!" opens the jeepney terminal');
await shot('09c-terminal');
await clickText('Pagsubok');
await sleep(900);
await shot('09d-ride');
await page.waitForFunction(() => window.__silip.game.getState().levelId === 'test-plaza' && window.__silip.game.getState().screen === 'game', null, { timeout: 20000 });
await sleep(800);
await S(() => window.__silip.input.forceLocked(true));

// Reach the Liwanag Portal (main mission marked done by the debug hook).
await S(() => window.__silip.debugCompleteMain());
await S(() => window.__silip.teleportPlayer({ x: -40, y: 3.4, z: -27.5 }, 0));
await sleep(600);
await S(() => window.__silip.teleportPlayer({ x: -40, y: 3.4, z: -29 }, 0));
await sleep(2600);
const res = await S(() => window.__silip.game.getState().result);
check(!!res && res.stars >= 1, `level complete (${res && res.stars} stars, +₱${res && res.piso})`);
await shot('09-complete');
await clickText('Continue');
await page.waitForFunction(() => window.__silip.game.getState().levelId === 'lobby' && window.__silip.game.getState().screen === 'game', null, { timeout: 20000 });
check(true, 'continue → back to Plaza Silip');
await S(() => window.__silip.input.forceLocked(false));
await page.evaluate(() => window.__silip.game.getState().go('menu'));
await sleep(500);
const saved = await S(() => window.__silip.save.getState().slots[0]);
check(saved && saved.levels['test-plaza']?.completed && saved.piso > 0, `progress saved (₱${saved?.piso}, stars ${saved?.levels['test-plaza']?.stars})`);
await clickText('Album');
await sleep(300);
await shot('10-album');
await page.keyboard.press('Escape');
await sleep(500);
await clickText('Load Game');
await shot('11-load');
await page.keyboard.press('Escape');
await sleep(400);
await clickText('Credits');
await shot('12-credits');
await page.keyboard.press('Escape');
await sleep(400);

// Persistence across reload.
await page.reload({ waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__silip && window.__silip.perf.frames > 30, null, { timeout: 180000 });
const persisted = await S(() => window.__silip.save.getState().slots[0]?.name);
check(persisted === 'Juan', `save persisted across reload (${persisted})`);
await page.keyboard.press('Enter');
await sleep(600);
await shot('13-menu-continue');
await clickText('Continue');
check((await screen()) === 'loading', 'Continue starts the saved game');

console.log(`console errors: ${errors.length}`);
errors.slice(0, 10).forEach((e) => console.log('  ERR', e.slice(0, 300)));
await browser.close();
process.exit(failures || errors.length ? 1 : 0);
