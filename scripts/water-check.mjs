/**
 * Visual water check: for every level, screenshot each river ribbon (3 points
 * along it, from the bank) and each visible fluid area (from its edges), so
 * floating / cut-off / stepped water is easy to spot.
 * Usage: npm run dev, then: node scripts/water-check.mjs [levelId|all]
 * Shots: test-shots/water-<level>-<n>.png
 */
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';

const ONLY = process.argv[2] && process.argv[2] !== 'all' ? process.argv[2] : null;
const LEVELS = ['lobby', 'intramuros', 'vigan', 'banaue', 'bohol', 'mayon', 'underground', 'boracay', 'manila'].filter((l) => !ONLY || l === ONLY);
mkdirSync('test-shots', { recursive: true });
const browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const S = (fn, a) => page.evaluate(fn, a);
await page.goto('http://localhost:5173/', { waitUntil: 'domcontentloaded', timeout: 180000 });
await page.waitForFunction(() => window.__silip && window.__silip.perf.frames > 30, null, { timeout: 180000 });
for (const level of LEVELS) {
  await S((l) => window.__silip.quickStart(l, 'normal'), level);
  await page.waitForFunction((l) => window.__silip.game.getState().screen === 'game' && window.__silip.game.getState().levelId === l, level, { timeout: 90000 });
  await S(() => { window.__silip.input.forceLocked(true); window.__silip.game.getState().setCameraMode('first'); });
  await sleep(4000);
  // Viewpoints: [camX, camZ, lookX, lookZ]
  const views = await S(() => {
    const lv = window.__silip.currentLevel();
    const out = [];
    for (const r of lv.rivers ?? []) {
      const pts = r.line;
      for (const t of [0.2, 0.5, 0.8]) {
        const f = t * (pts.length - 1);
        const i = Math.min(pts.length - 2, Math.floor(f));
        const k = f - i;
        const x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k;
        const z = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k;
        const dx = pts[i + 1][0] - pts[i][0];
        const dz = pts[i + 1][1] - pts[i][1];
        const l = Math.hypot(dx, dz) || 1;
        const off = r.width / 2 + 8;
        out.push([x + (dz / l) * off, z - (dx / l) * off, x, z]);
      }
    }
    const b = lv.terrain?.bounds;
    for (const f of lv.fluids ?? []) {
      if (f.hidden) continue;
      const x0 = b ? Math.max(f.min[0], b[0] + 4) : f.min[0];
      const x1 = b ? Math.min(f.max[0], b[2] - 4) : f.max[0];
      const z0 = b ? Math.max(f.min[1], b[1] + 4) : f.min[1];
      const z1 = b ? Math.min(f.max[1], b[3] - 4) : f.max[1];
      const cx = (x0 + x1) / 2;
      const cz = (z0 + z1) / 2;
      // From outside two edges, looking at the middle; and along one edge.
      out.push([cx, z1 + 6, cx, cz], [x0 - 6, cz, cx, cz], [x1 - 2, z1 + 4, x0, z1]);
    }
    return out.slice(0, 12);
  });
  let n = 0;
  for (const [cx, cz, lx, lz] of views) {
    await S(([cx, cz, lx, lz]) => {
      const g = window.__silip;
      const y = Math.max(g.groundAt(cx, cz), -50) + 3.5;
      const yaw = Math.atan2(-(lx - cx), -(lz - cz));
      g.teleportPlayer({ x: cx, y, z: cz }, yaw);
      g.playerState.pitch = -0.35;
      g.playerState.velocity?.set?.(0, 0, 0);
    }, [cx, cz, lx, lz]);
    await sleep(500);
    await S(() => { window.__silip.playerState.frozen = true; });
    await sleep(900);
    await page.screenshot({ path: `test-shots/water-${level}-${n++}.png` });
    await S(() => { window.__silip.playerState.frozen = false; });
  }
  console.log(`${level}: ${n} water shots`);
}
await browser.close();
