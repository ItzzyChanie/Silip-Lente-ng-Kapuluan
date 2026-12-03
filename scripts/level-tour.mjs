/**
 * Visual tour of a rebuilt level: screenshots from key spots + FPS + errors.
 * Usage: npm run dev, then: node scripts/level-tour.mjs <levelId>
 * Spots: [name, x, z, yaw, pitch, camera, extraHeight]
 */
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';

const SPOTS = {
  lobby: [
    ['spawn', 0, 30, 0, -0.05, 'third'],
    ['church-stairs', 0, -26, 0, 0.12, 'first'],
    ['lookout-deck', 80, -80.5, Math.PI * 0.8, -0.22, 'first', 12.3],
    ['beach', 20, 100, Math.PI, 0, 'first'],
    ['paddies', -90, -40, Math.PI / 2, -0.1, 'first'],
    ['palengke', -25, 58, Math.PI, -0.05, 'first'],
    ['river', -68, -10, Math.PI / 2 - 0.5, -0.2, 'first'],
    ['river-rapids', -82, -70, Math.PI, -0.15, 'first', 3],
  ],
  intramuros: [
    ['spawn', 0, 130, 0, 0.02, 'first'],
    ['puerta-real', 0, 106, 0, 0.05, 'first'],
    ['calle-real', 0, 74, 0, 0.02, 'first'],
    ['plaza-de-roma', 0, -4, 0, 0.12, 'first'],
    ['san-agustin', 40, 30, -Math.PI / 2, 0.15, 'first'],
    ['plaza-san-luis', 25, 40, 0, -0.2, 'first'],
    ['wall-walk', -50, 83, Math.PI * 0.9, -0.12, 'first', 7.1],
    ['gate-tower', -10, 76, Math.PI * 1.1, -0.15, 'first', 9.2],
    ['fort-santiago', -65, -96, 0, 0.1, 'first'],
    ['fort-courtyard', -65, -112, Math.PI * 0.9 + Math.PI, 0.05, 'first'],
    ['north-wall-pasig', 30, -95, 0, -0.12, 'first', 7.1],
    ['west-beach', -132, 20, Math.PI / 2, 0, 'first'],
    ['palacio', 2, -20, -Math.PI / 2, 0.15, 'first'],
    ['museo', 75, -47, 0, 0.2, 'first'],
    ['casa-manila', 25, 73, 0, 0.1, 'first'],
    ['calle-cabildo', -80, 12, -Math.PI / 2, 0.02, 'first'],
    ['calle-norte', 48, -20, 0, 0.02, 'first'],
    ['kalesa-stand', -46, 11, -Math.PI / 2, 0, 'first'],
    ['rooftops', -100, 30, -Math.PI / 2 - 0.4, -0.25, 'first', 7.1],
    ['cathedral-front', 0, -24, 0, 0.3, 'first'],
    ['fort-moat-gap', -65, -80, 0, -0.12, 'first'],
    ['yapak-church', -22, -20, 0, -0.35, 'first'],
    ['rampa-east', 93, -64, -2.75, 0.12, 'first'],
    ['rampa-top', 97, -14.6, -Math.PI / 2, -0.15, 'first', 7.1],
  ],
};

SPOTS.vigan = [
  ['spawn', 0, 132, 0, 0, 'first'],
  ['gap-tulay', 0, 97, 0, -0.18, 'first'],
  ['crisologo', 0, 44, 0, 0.02, 'first'],
  ['gap-calle', 0, 23, 0, -0.24, 'first'],
  ['plaza-salcedo', 0, -44, 0, 0.12, 'first'],
  ['plaza-burgos', -96, -44, 0, 0, 'first'],
  ['pagburnayan', -76, 12, Math.PI / 2, -0.05, 'first'],
  ['bantay-foot', 45, -96, 0, 0.3, 'first'],
  ['hilltop', 45, -152, Math.PI, -0.15, 'first', 16],
  ['mansion', 74, 10, -Math.PI / 2, 0.1, 'first'],
  ['abelan', -68, 46, Math.PI / 2 + 0.5, -0.1, 'first'],
  ['tobacco', -86, 106, Math.PI / 2, -0.1, 'first'],
  ['ditch-bridge', 38, 110, Math.PI / 2, -0.15, 'first'],
  ['mirador', 64, 48, -2.6, -0.15, 'first', 6.2],
  ['canal-junction', -84, 96, 2.6, -0.25, 'first'],
];

SPOTS.banaue = [
  ['spawn', 8, 140, 0, 0.05, 'first'],
  ['gap-tulay', 10, 124, 0, -0.1, 'first'],
  ['terraces-up', 2, 70, 0, 0.25, 'first'],
  ['terraces-side', 40, 40, Math.PI / 2, 0.1, 'first'],
  ['top-tier', -30, -60, -Math.PI / 2, 0.15, 'first'],
  ['village', -10, -76, Math.PI, -0.25, 'first'],
  ['gorge', -40, 118, 0, -0.4, 'first'],
  ['ukitan', 36, 149, 0, 0.05, 'first'],
  ['market', -26, 130, Math.PI, 0, 'first'],
  ['falls-face', 124, 125.5, Math.PI, 0.05, 'first'],
  ['hidden-falls', 124, 136, Math.PI, 0.25, 'first', 2.6],
  ['golden-rice', 0, 84, 0, -0.12, 'first', 0.4],
];

SPOTS.manila = [
  ['spawn', -116, 23, -Math.PI / 2, 0.02, 'first', 4.6],
  ['esp-gap', -70, 23, -Math.PI / 2, -0.1, 'first', 4.6],
  ['terminal', 0, 56, 0, -0.05, 'first'],
  ['jones-gap', 0, 14, 0, -0.2, 'first', 7],
  ['lrt-gap', 24, -97, Math.PI, -0.05, 'first', 7.4],
  ['plaza', 0, -124, 0, 0.1, 'first'],
  ['museum-gap', 0, -146, 0, 0.15, 'first'],
];
SPOTS.boracay = [
  ['spawn', 84, 60, Math.PI / 2 + 0.6, 0.05, 'first'],
  ['deck-gap', 43.5, -28, Math.PI / 2, -0.1, 'first', 4.8],
  ['white-beach', 0, 40, 0, -0.05, 'first'],
  ['sandbar-gap', 0, -0.5, 0, -0.15, 'first', 2.3],
  ['trail', -72, 70, Math.PI / 2, 0.1, 'first'],
  ['gully-gap', -91, 70, Math.PI / 2, -0.1, 'first'],
  ['viewpoint', -80, 36, -2.4, -0.05, 'first'],
  ['beach-west', 8, 26, Math.PI / 2, 0, 'first'],
  ['beachfront', -16, 48, Math.PI, 0.05, 'first'],
  ['beachfront-night', -16, 38, Math.PI, 0.1, 'third'],
  ['alley', -8, 64, Math.PI, 0.05, 'first'],
  ['puka', -76, 22, Math.PI / 2, -0.05, 'first'],
  ['willys', 4, 18, 0, 0.15, 'first'],
  ['ridge-face', 18, 30, -Math.PI / 2, 0.15, 'first'],
  ['hill-face', -60, 26, Math.PI / 2 - 0.3, 0.2, 'first'],
];
SPOTS.underground = [
  ['spawn', 10, 174, 0, 0.05, 'first'],
  ['pier-gap', 10, 141, 0, -0.12, 'first', 0.6],
  ['boardwalk-gap', -10, 112.5, 0, -0.12, 'first', 0.4],
  ['jungle', -4, 80, 0.3, 0, 'first'],
  ['lagoon', 0, 52, 0, -0.05, 'first'],
  ['cave-fissure', 0, -72, 0, -0.2, 'first', 4.1],
  ['chamber', 2, -90, 2.4, 0, 'first', 4.1],
  ['beach', 58, 160, -Math.PI / 2, -0.05, 'first'],
  ['beach-third', 70, 150, -2.3, -0.05, 'third'],
  ['karst-mouth', 0, 50, 0, 0.3, 'first'],
  ['karst-shelf', -30, 84, 0.2, 0.25, 'first'],
  ['jungle-dense', 30, 72, Math.PI / 2, 0.05, 'first'],
  ['monkey-rock', -3, 67, 0.98, 0.25, 'first'],
  ['joy-stand', 17.4, 64, -Math.PI / 2, 0, 'first'],
  ['katedral-entry', -61, -84, Math.PI / 2, 0.05, 'first', 4.1],
  ['katedral-far', -99, -88, -2.2, 0.2, 'third', 4.1],
  ['grotto-wall', -45, -86, Math.PI / 2, 0.05, 'first', 4.1],
];
SPOTS.mayon = [
  ['spawn', 0, 140, 0, 0.05, 'first'],
  ['lahar-gap', 0, 97.5, 0, -0.1, 'first'],
  ['lava-gap', 0, 38, 0, -0.12, 'first'],
  ['cagsawa', 4, -2, -0.98, 0.1, 'first'],
  ['hill-foot', 0, -62, 0, 0.3, 'first'],
  ['hilltop', 6, -98, Math.PI, -0.1, 'first', 0.1],
  ['barrio-road', 4, 112, Math.PI / 2, 0, 'first'],
  ['palengke', 26, 121, -Math.PI / 2, -0.05, 'first'],
  ['school', 84, 127, Math.PI, 0, 'first'],
  ['paddies', -70, 124, Math.PI / 2, -0.05, 'first'],
  ['farm-crossing', -60, 97, 0, -0.1, 'first'],
  ['pasture', -48, 52, Math.PI / 2, -0.05, 'first'],
  ['plantation', 36, 50, -Math.PI / 2, 0, 'first'],
  ['photo-spot', 40, 4, 0, 0.32, 'first'],
  ['atv', -10, -6, Math.PI / 2 + 0.4, 0, 'first'],
  ['trail', -56, -60, Math.PI / 2 + 0.3, 0.1, 'first'],
  ['tanaw-top', -95, -102, 0.1, 0.12, 'first'],
  ['tanaw-tower', -92.5, -92.5, Math.PI - 0.5, -0.2, 'first', 8],
  ['creek-bridge', 86, -70, -Math.PI / 2, -0.05, 'first'],
  ['east-coast', 140, 56, -Math.PI / 2, 0, 'first'],
  ['tanaw-far', -60, -40, 2.4, 0.12, 'first'],
  ['tanaw-third', -84, -112, -0.6, 0.05, 'third'],
  ['daraga', 5, -96, 0.15, 0.3, 'first', 0.1],
];
SPOTS.bohol = [
  ['spawn', 20, 120, 0, 0.05, 'first'],
  ['table', 20, 65.4, 0, -0.22, 'first'],
  ['river', 20, 55, 0, -0.1, 'first'],
  ['sanctuary', -30, 0, Math.PI / 2, 0, 'first'],
  ['boardwalk-gap', -44.4, 0, Math.PI / 2, -0.08, 'first', 2.3],
  ['hill-foot', 0, -52, 0, 0.35, 'first'],
  ['stair-gap', 0, -66.4, 0, 0.1, 'first', 0.6],
  ['deck', 0, -92, Math.PI, -0.15, 'first', 0.1],
  ['hills-many', 20, -30, -2.2, 0.05, 'first', 1],
  ['mahogany', 26, 14, -Math.PI / 2, 0.08, 'first'],
  ['log-sample', 92.2, 3, -Math.PI / 2, -0.08, 'first'],
  ['creek', 114, 14, -Math.PI / 2, -0.15, 'first'],
  ['church', 128, 20, -Math.PI / 2 + 0.3, 0.12, 'first'],
  ['garden', 84, -6, -Math.PI / 2, 0, 'first'],
  ['loboc-raft', -24, 58, 0, -0.1, 'first'],
];

const level = process.argv[2] ?? 'lobby';
const spots = SPOTS[level];
mkdirSync('test-shots', { recursive: true });
const browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
page.on('pageerror', (e) => errors.push(String(e)));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const S = (fn, a) => page.evaluate(fn, a);

await page.goto('http://localhost:5173/', { waitUntil: 'domcontentloaded', timeout: 180000 });
await page.waitForFunction(() => window.__silip && window.__silip.perf.frames > 30, null, { timeout: 180000 });
const t1 = Date.now();
await S((l) => window.__silip.quickStart(l, 'normal'), level);
await page.waitForFunction((l) => window.__silip.game.getState().screen === 'game' && window.__silip.game.getState().levelId === l, level, { timeout: 90000 });
console.log(`${level} load ${(Date.now() - t1) / 1000}s, pieces ${await S(() => window.__silip.world.pieces.length)}`);
await sleep(2500);
await S(() => window.__silip.input.forceLocked(true));
for (const [name, x, z, yaw, pitch, cam, dy = 0] of spots) {
  await S(([x, z, yaw, pitch, cam, dy]) => {
    const g = window.__silip;
    g.teleportPlayer({ x, y: g.groundAt(x, z) + dy + 0.4, z }, yaw);
    g.playerState.pitch = pitch;
    g.game.getState().setCameraMode(cam);
  }, [x, z, yaw, pitch, cam, dy]);
  await sleep(2200);
  const fps = await S(() => window.__silip.perf.fps ?? 0);
  console.log(`${name}: pos ${await S(() => JSON.stringify(Object.values(window.__silip.playerState.position).map((v) => +v.toFixed(1))))} fps ${fps.toFixed(0)}`);
  await page.screenshot({ path: `test-shots/tour-${level}-${name}.png` });
}
console.log(`errors ${errors.length}`);
errors.slice(0, 8).forEach((e) => console.log('  ERR', e.slice(0, 300)));
await browser.close();
