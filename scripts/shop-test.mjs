/**
 * Phase 7 test: Sari-sari Store, Photo Studio, Lola's Workshop (skill tree)
 * and every cosmetic / skill effect in gameplay.
 * Usage: npm run dev, then: node scripts/shop-test.mjs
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
const S = (fn, arg) => page.evaluate(fn, arg);
let failures = 0;
const check = (ok, label) => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}`);
  if (!ok) failures++;
};
const shot = (n) => page.screenshot({ path: `test-shots/s-${n}.png` });
const save = () => S(() => { const s = window.__silip.save.getState(); return s.slots[s.active]; });
/** Piso spent between two saves, ignoring achievement rewards earned meanwhile. */
const spent = (a, b) =>
  S(async ([a, b]) => {
    const { ACHIEVEMENTS } = await import('/src/game/achievements.ts');
    const fresh = b.achievements.filter((x) => !a.achievements.includes(x));
    const rewards = fresh.reduce((n, id) => n + (ACHIEVEMENTS.find((q) => q.id === id)?.reward ?? 0), 0);
    return a.piso - b.piso + rewards;
  }, [a, b]);
const click = async (sel) => {
  await page.locator(sel).first().click();
  await sleep(350);
};
const clickText = async (t) => {
  await page.getByRole('button', { name: t }).first().click();
  await sleep(350);
};
const tap = async (code, hold = 60) => {
  await S((c) => window.__silip.input.simulate(c, true), code);
  await sleep(hold);
  await S((c) => window.__silip.input.simulate(c, false), code);
};
const tp = async (p, yaw, pitch = 0) => {
  await S(([p, yaw, pitch]) => {
    window.__silip.teleportPlayer({ x: p[0], y: p[1], z: p[2] }, yaw);
    window.__silip.playerState.pitch = pitch;
  }, [p, yaw, pitch]);
  await sleep(700);
};
const openPanel = async (p) => {
  await S((p) => window.__silip.lobby.getState().open(p), p);
  await sleep(900);
};
const closePanel = async () => {
  await S(() => window.__silip.lobby.getState().close());
  await sleep(500);
};

await page.goto('http://localhost:5173/', { waitUntil: 'domcontentloaded', timeout: 180000 });
await page.evaluate(() => localStorage.removeItem('silip-saves'));
await page.reload({ waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__silip && window.__silip.perf.frames > 30, null, { timeout: 180000 });
await S(() => window.__silip.quickStart('lobby', 'normal'));
await page.waitForFunction(() => window.__silip.game.getState().screen === 'game', null, { timeout: 30000 });
await sleep(2500);
await S(() => window.__silip.save.getState().update(() => ({ piso: 3000, liwanag: 13 })));

// ---------------- Sari-sari Store ----------------
await openPanel('store');
check(await page.locator('[data-preview] canvas').count() === 1, 'store: live 3D preview canvas is shown');
let before = await save();
await clickText(/Buy Film Roll/);
let sv = await save();
check(sv.inventory.film === 1 && (await spent(before, sv)) === 60, `store: bought a Film Roll for ₱60 (bag ${sv.inventory.film})`);
await clickText('Outfits');
await click('[data-item="outfit:barong"]');
await sleep(800);
await shot('store-tryon-barong');
before = await save();
await clickText(/Buy · ₱300/);
sv = await save();
check(sv.owned.includes('outfit:barong') && (await spent(before, sv)) === 300, 'store: bought the Barong Tagalog (₱300)');
await clickText('Wear it now');
sv = await save();
check(sv.equipped.outfit === 'barong', 'store: wearing the barong right away');
check(sv.achievements.includes('unang-bili') && sv.achievements.includes('pormado'), 'achievements: Suki ni Aling Nena + Pormado');

const buyAndWear = async (tab, key, price) => {
  await clickText(tab);
  await click(`[data-item="${key}"]`);
  await clickText(new RegExp(`Buy · ₱${price}`));
  await clickText('Wear it now');
};
before = await save();
await buyAndWear('Camera', 'camera:chrome', 350);
await click('[data-item="camera:golden"]');
check(await page.getByRole('button', { name: /Unlock: Finish the campaign/ }).isDisabled(), 'store: Golden Batikan camera is earned, not sold (button disabled)');
await click('[data-item="camera:parol"]');
const parolBlocked = await page.getByRole('button', { name: /Paskong Pinoy only/ }).count();
const inDecember = new Date().getMonth() === 11;
check(inDecember ? parolBlocked === 0 : parolBlocked === 1, `store: Parol camera ${inDecember ? 'sold during Paskong Pinoy' : 'locked outside December'}`);
await buyAndWear('Frames', 'frame:polaroid', 120);
await buyAndWear('Shutter', 'shutter:rooster', 100);
await buyAndWear('Tarsi', 'tarsi:salakot', 150);
await shot('store-tarsi');
sv = await save();
check(
  sv.equipped.camera === 'chrome' && sv.equipped.frame === 'polaroid' && sv.equipped.shutter === 'rooster' && sv.equipped.tarsi === 'salakot' && (await spent(before, sv)) === 350 + 120 + 100 + 150,
  'store: chrome camera, polaroid frame, rooster shutter, salakot for Tarsi bought (₱720) & worn',
);
await clickText('Outfits');
await click('[data-item="outfit:jersey"]');
await S(() => window.__silip.save.getState().update(() => ({ piso: 10 })));
await sleep(300);
check(await page.getByRole('button', { name: /Need ₱190 more/ }).isDisabled(), 'store: not enough Piso → "Need ₱190 more" (disabled)');
await S(() => window.__silip.save.getState().update(() => ({ piso: 2000 })));
await closePanel();

// ---------------- Photo Studio ----------------
await openPanel('studio');
await click('[aria-label="Skin tone 3"]');
await click('[aria-label="Hair color 4"]');
await clickText('Long');
sv = await save();
check(sv.equipped.skin === '2' && sv.equipped.hair === '3' && sv.equipped.hairStyle === 'long', 'studio: skin tone, hair color and hairstyle saved');
await clickText('Outfits');
await click('[data-item="outfit:default"]');
check((await save()).equipped.outfit === 'default', 'studio: owned outfit equips instantly');
await click('[data-item="outfit:barong"]');
await click('[data-item="outfit:sakada"]');
check((await save()).equipped.outfit === 'barong', 'studio: an unowned outfit is only previewed, not equipped');
check((await page.getByText('Mabibili mo kay Aling Nena').count()) > 0, 'studio: tells you where to buy it');
await shot('studio');
await closePanel();

// ---------------- Lola's Workshop ----------------
await openPanel('workshop');
await click('[data-skill="lens-zoom2"]');
check(await page.getByRole('button', { name: /Requires:/ }).isDisabled(), 'workshop: skills unlock top to bottom (Super Zoom needs the one above)');
const order = ['lens-zoom1', 'lens-wide', 'lens-zoom2', 'film-1', 'film-2', 'film-refill', 'body-steady', 'body-ghost', 'body-slowmo'];
for (const id of order) {
  await click(`[data-skill="${id}"]`);
  await clickText(/Learn · /);
}
sv = await save();
check(sv.skills.length === 9 && sv.liwanag === 0, `workshop: learned all 9 skills with 13 Liwanag (left ${sv.liwanag})`);
check(sv.achievements.includes('unang-skill') && sv.achievements.includes('maestro'), 'achievements: Apprentice ni Lola + Maestro ng Kamera');
await shot('workshop');
await closePanel();

// ---------------- Effects in gameplay ----------------
const fx = await S(async () => {
  const sk = await import('/src/game/skills.ts');
  return { zoom: sk.zoomRange(), wide: sk.lensDef('wide').vFov, pano: sk.lensDef('panorama').aspect };
});
check(Math.abs(fx.zoom[0] - 1 / 3) < 1e-6 && fx.zoom[1] === 4 && fx.wide === 84 && fx.pano === 3.8, `skills: zoom ${fx.zoom.map((z) => z.toFixed(2)).join('–')}×, wide ${fx.wide}°, panorama ${fx.pano}:1`);

await S(() => window.__silip.game.getState().startLevel('intramuros'));
await page.waitForFunction(() => window.__silip.game.getState().screen === 'game' && window.__silip.game.getState().levelId === 'intramuros', null, { timeout: 30000 });
await sleep(2500);
await S(() => { window.__silip.input.forceLocked(true); window.__silip.game.getState().setCameraMode('first'); });
let film = await S(() => window.__silip.photoUI.getState().filmMax);
check(film === 30 + 2 + 3, `film: 30 (Normal) + 2 (skills) + 3 (Film Roll) = ${film}`);
check(((await save()).inventory.film ?? 0) === 0, 'film: the Film Roll was used up');
await S(() => window.__silip.restartLevel());
await sleep(2500);
film = await S(() => window.__silip.photoUI.getState().filmMax);
check(film === 35, `film: restarting keeps the roll's bonus without using another (${film})`);

await tp([18, 0.3, -14], 0, -0.15);
await shot('fp-chrome-camera');
await S(() => window.__silip.input.simulate('Mouse2', true));
await sleep(900);
const ts = await S(() => window.__silip.timeScale.value);
check(ts < 0.5, `slow-mo: world time ×${ts.toFixed(2)} while aiming`);
await shot('aim-slowmo');
await tap('Mouse0');
await sleep(500);
await S(() => window.__silip.input.simulate('Mouse2', false));
await sleep(900);
check((await S(() => window.__silip.timeScale.value)) > 0.95, 'slow-mo: back to normal speed after lowering the camera');
const corner = await S(async () => {
  const src = window.__silip.photoUI.getState().slots[0].thumb;
  const img = new Image();
  img.src = src;
  await img.decode();
  const c = document.createElement('canvas');
  c.width = img.width;
  c.height = img.height;
  const ctx = c.getContext('2d');
  ctx.drawImage(img, 0, 0);
  return [...ctx.getImageData(4, 4, 1, 1).data].slice(0, 3);
});
check(corner.every((v) => v > 235), `frame: photo has the Polaroid white border (corner rgb ${corner})`);
await sleep(1200);
await tp([0, 0.3, -6], 0, -0.15);
await S(() => window.__silip.photoUI.setState({ selected: 0, mode: 'hold' }));
await sleep(800);
const ghost = await S(() => ({ ...window.__silip.ghostState }));
check(ghost.visible && ghost.pieces > 0, `ghost preview: showing ${ghost.pieces} pieces where the photo will land`);
await shot('ghost-preview');
await S(() => window.__silip.photoUI.setState({ selected: null, mode: 'idle' }));
await sleep(400);
check(!(await S(() => window.__silip.ghostState.visible)), 'ghost preview: hidden when the photo is put away');

// Back to the hub: the avatar and Tarsi wear their outfits (third person).
await S(() => window.__silip.game.getState().startLevel('lobby'));
await page.waitForFunction(() => window.__silip.game.getState().levelId === 'lobby' && window.__silip.game.getState().screen === 'game', null, { timeout: 30000 });
await sleep(2500);
await S(() => { window.__silip.input.forceLocked(true); window.__silip.game.getState().setCameraMode('third'); window.__silip.playerState.pitch = -0.1; });
await sleep(1200);
await shot('hub-outfit');
await sleep(2500);
check((await page.getByText('Nasaan si Tarsi?').count()) === 0, 'hub: no stray "Nasaan si Tarsi?" toast carried over from the last level');

console.log(`\nconsole errors: ${errors.length}`);
errors.slice(0, 10).forEach((e) => console.log('  ERR', e.slice(0, 300)));
await browser.close();
process.exit(failures || errors.length ? 1 : 0);
