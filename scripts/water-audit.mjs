/**
 * Numeric water audit for every level (complements the screenshots of water-check.mjs):
 *  - river ribbons: rebuilds the surface exactly like terrain/Rivers.tsx and reports stair steps
 *    (drops > STEP m between neighbouring 1.5 m samples) and edges that never meet a bank (a
 *    floating sheet edge);
 *  - flat water areas (fluids): walks each rectangle's border and reports where the ground under
 *    the edge is well below the water (the water plane's edge hangs in the air).
 * Usage: npm run dev, then: node scripts/water-audit.mjs [levelId|all]   (exit 1 on problems)
 */
import { chromium } from 'playwright-core';

const ONLY = process.argv[2] && process.argv[2] !== 'all' ? process.argv[2] : null;
const LEVELS = ['lobby', 'intramuros', 'vigan', 'banaue', 'bohol', 'mayon', 'underground', 'boracay', 'manila'].filter((l) => !ONLY || l === ONLY);
const browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--use-angle=d3d11'] });
const page = await browser.newPage();
const S = (fn, a) => page.evaluate(fn, a);
let problems = 0;
for (const level of LEVELS) {
  await page.goto('http://localhost:5173/', { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.waitForFunction(() => window.__silip && window.__silip.perf.frames > 10, null, { timeout: 180000 });
  await S((l) => window.__silip.quickStart(l, 'normal'), level);
  await page.waitForFunction((l) => window.__silip.game.getState().screen === 'game' && window.__silip.game.getState().levelId === l, level, { timeout: 120000 });
  const rep = await S(() => {
    const g = window.__silip;
    const lv = g.currentLevel();
    const STEP = 0.3;
    const out = [];
    (lv.rivers ?? []).forEach((r, ri) => {
      // The game's own ribbon samples (terrain/Rivers.tsx sampleRiver).
      const pts = g.sampleRiver(r);
      let steps = 0, maxDrop = 0, at = null, floating = 0, fAt = null;
      for (let i = 1; i < pts.length; i++) {
        const d = Math.abs(pts[i - 1].y - pts[i].y);
        if (d > STEP) { steps++; if (d > maxDrop) { maxDrop = d; at = [Math.round(pts[i].x), Math.round(pts[i].z)]; } }
      }
      // An edge that never met a bank floats, unless it lies in another river's water at the same level (a junction).
      const others = (lv.rivers ?? []).filter((o) => o !== r).map((o) => g.sampleRiver(o));
      const coplanar = (x, z, y) => others.some((os) => os.some((o) => Math.hypot(o.x - x, o.z - z) < Math.max(o.hl, o.hr) && Math.abs(o.y - y) < 0.15));
      for (const s of pts) for (const [half, side] of [[s.hl, 1], [s.hr, -1]]) {
        if (!s.open?.[side > 0 ? 0 : 1] && half < r.width / 2 + 10) continue;
        const ex = s.x + s.nx * half * side, ez = s.z + s.nz * half * side;
        if (coplanar(ex, ez, s.y)) continue;
        if (lv.scenery?.sea && Math.abs(s.y - lv.scenery.sea.y) < 0.15) continue; // flush with the sea: seamless
        floating++;
        fAt ??= [Math.round(ex), Math.round(ez)];
      }
      out.push({ what: `river ${ri}`, samples: pts.length, steps, maxDrop: +maxDrop.toFixed(2), at, floating, fAt });
    });
    const b = lv.terrain?.bounds;
    (lv.fluids ?? []).forEach((f, fi) => {
      if (f.hidden || !b) return;
      // A sea at the scenery sea's level continues seamlessly into it: its edges never show.
      if (lv.scenery?.sea && Math.abs(lv.scenery.sea.y - f.y) < 0.15) return;
      const x0 = Math.max(f.min[0], b[0]), x1 = Math.min(f.max[0], b[2]);
      const z0 = Math.max(f.min[1], b[1]), z1 = Math.min(f.max[1], b[3]);
      if (x0 >= x1 || z0 >= z1) return;
      let bad = 0, worst = 0, at = null, n = 0;
      const edge = (x, z, onMapEdge) => {
        if (onMapEdge) return; // the water continues past the map (sea)
        // Continues into another water area at the same level (lagoon → cave channel): seamless.
        if ((lv.fluids ?? []).some((o) => o !== f && !o.hidden && Math.abs(o.y - f.y) < 0.15 && x >= o.min[0] - 0.5 && x <= o.max[0] + 0.5 && z >= o.min[1] - 0.5 && z <= o.max[1] + 0.5)) return;
        n++;
        // The solid under/at the edge: terrain, or a world piece (cave floor or wall, quay, deck) near the water line.
        const piece = g.world.surfaceBelow(x, f.y + 1.5, z, 2.5);
        // ...or the edge runs inside a solid (a wall or bank piece) at the water line. Colliders are
        // hollow meshes, so the probe box must be big enough to cross the solid's faces.
        if (g.world.overlapping({ x, y: f.y + 0.3, z }, { x: 1.1, y: 0.3, z: 1.1 }, 0, []).length) return;
        const gap = f.y - Math.max(g.groundAt(x, z), piece ?? -Infinity);
        if (gap > 0.5) { bad++; if (gap > worst) { worst = gap; at = [Math.round(x), Math.round(z)]; } }
      };
      for (let x = x0; x <= x1; x += 2) { edge(x, z0, z0 <= b[1] + 0.01); edge(x, z1, z1 >= b[3] - 0.01); }
      for (let z = z0; z <= z1; z += 2) { edge(x0, z, x0 <= b[0] + 0.01); edge(x1, z, x1 >= b[2] - 0.01); }
      out.push({ what: `fluid ${fi} ${f.kind} y=${f.y}`, edgePts: n, hanging: bad, worst: +worst.toFixed(2), at });
    });
    // Land below the scenery sea outside any water: the sea plane would show over dry ground.
    const sea = lv.scenery?.sea?.y;
    if (sea !== undefined && b) {
      const inFluid = (x, z) => (lv.fluids ?? []).some((f) => x >= f.min[0] - 1 && x <= f.max[0] + 1 && z >= f.min[1] - 1 && z <= f.max[1] + 1);
      const rivers = (lv.rivers ?? []).map((r) => g.sampleRiver(r));
      const inRiver = (x, z) => rivers.some((ss) => ss.some((s) => Math.hypot(s.x - x, s.z - z) < Math.max(s.hl, s.hr) + 1));
      let low = 0, at = null, worst = 0, n = 0;
      for (let x = b[0] + 1; x < b[2]; x += 2)
        for (let z = b[1] + 1; z < b[3]; z += 2) {
          n++;
          const h = g.groundAt(x, z);
          if (h >= sea - 0.02 || inFluid(x, z) || inRiver(x, z)) continue;
          // Covered by something solid above the sea (a cave floor, wall or ceiling, a deck)? Then the plane is hidden.
          const top = g.world.surfaceBelow(x, sea + 40, z, 40);
          if (top !== null && top > sea) continue;
          low++;
          if (sea - h > worst) { worst = sea - h; at = [x, z]; }
        }
      out.push({ what: `land under the sea plane (y=${sea})`, samples: n, hanging: low, worst: +worst.toFixed(2), at });
      // Water drawn below the sea plane would sit under a second, higher water layer (the plane).
      const under = (lv.fluids ?? []).filter((f) => !f.hidden && f.kind === 'water' && f.y < sea - 0.05);
      out.push({ what: 'water areas below the sea plane', hanging: under.length, at: under.map((f) => [f.min, f.max, f.y]) });
    }
    return out;
  });
  for (const r of rep) {
    const bad = (r.steps ?? 0) > 0 || (r.floating ?? 0) > 0 || (r.hanging ?? 0) > 0;
    if (bad) problems++;
    console.log(`${bad ? 'BAD ' : 'ok  '} ${level}: ${JSON.stringify(r)}`);
  }
}
await browser.close();
console.log(`\nproblems: ${problems}`);
process.exit(problems ? 1 : 0);
