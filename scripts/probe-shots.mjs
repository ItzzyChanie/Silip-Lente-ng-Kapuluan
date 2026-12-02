// Probe shots: node probe.mjs <level> "<x,z,yaw,pitch,cam,dy>;..." <prefix>
import { chromium } from 'playwright-core';
const [level, spec, prefix = 'probe'] = process.argv.slice(2);
const spots = spec.split(';').map((s) => s.split(','));
const browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const S = (fn, a) => page.evaluate(fn, a);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await page.goto('http://localhost:5173/', { waitUntil: 'domcontentloaded', timeout: 180000 });
await page.waitForFunction(() => window.__silip && window.__silip.perf.frames > 30, null, { timeout: 180000 });
await S((l) => window.__silip.quickStart(l, 'normal'), level);
await page.waitForFunction((l) => window.__silip.game.getState().screen === 'game' && window.__silip.game.getState().levelId === l, level, { timeout: 90000 });
await sleep(2500);
await S(() => window.__silip.input.forceLocked(true));
let i = 0;
for (const [x, z, yaw, pitch, cam = 'first', dy = '0'] of spots) {
  const info = await S(([x, z, yaw, pitch, cam, dy]) => {
    const g = window.__silip;
    const gy = g.groundAt(x, z);
    g.teleportPlayer({ x, y: gy + dy + 0.4, z }, yaw);
    g.playerState.pitch = pitch;
    g.game.getState().setCameraMode(cam);
    return gy;
  }, [+x, +z, +yaw, +pitch, cam, +dy]);
  await sleep(2000);
  const p = await S(() => Object.values(window.__silip.playerState.position).map((v) => +v.toFixed(2)));
  console.log(`${prefix}-${i}: ground ${info.toFixed(2)} pos ${JSON.stringify(p)}`);
  await page.screenshot({ path: `test-shots/${prefix}-${i}.png` });
  i++;
}
await browser.close();
