/**
 * Swimming test: jump into the Intramuros moat, swim, stay in the water (no
 * respawn), climb out at the outer steps; then fall out of the world and come
 * back at the last safe ground. Usage: npm run dev, then: node scripts/swim-test.mjs
 */
import { S, start, tpG, sleep, check, runAll, walkUntil, page, shot } from './lib/worldHarness.mjs';

await runAll([['swim', async () => {
  await start('intramuros');
  await tpG(30, 106, 0, 0);
  await sleep(800);
  // Walk off the bank into the moat (south moat z 90..100).
  await S(() => (window.__silip.playerState.yaw = 0));
  await walkUntil(() => window.__silip.playerState.swimming, 6000);
  let st = await S(() => ({ swim: window.__silip.playerState.swimming, p: window.__silip.playerState.position.toArray().map((v) => +v.toFixed(2)) }));
  check(st.swim, `swim: fell into the moat and started swimming (${JSON.stringify(st.p)})`);
  await sleep(2500);
  st = await S(() => ({ swim: window.__silip.playerState.swimming, p: window.__silip.playerState.position.toArray().map((v) => +v.toFixed(2)) }));
  check(st.swim && st.p[2] > 89 && st.p[2] < 101 && st.p[1] > -3.2, `swim: floating in the moat, not sent back to spawn (${JSON.stringify(st.p)})`);
  await shot('swim-moat');
  // Swim east along the moat to the steps at x 36 and climb out (Space + forward).
  await S(() => (window.__silip.playerState.yaw = -Math.PI / 2));
  await S(() => (window.__silip.playerState.yaw = Math.PI - 0.5)); // drift toward the outer bank first
  await walkUntil(() => window.__silip.playerState.position.z > 98.2, 4000);
  await S(() => (window.__silip.playerState.yaw = -Math.PI / 2));
  await page.keyboard.down('Space');
  await walkUntil(() => !window.__silip.playerState.swimming, 9000);
  await page.keyboard.up('Space');
  await walkUntil(() => window.__silip.playerState.position.x > 39.2, 5000);
  await S(() => (window.__silip.playerState.yaw = Math.PI));
  await walkUntil(() => window.__silip.playerState.position.z > 101, 4000);
  st = await S(() => ({ swim: window.__silip.playerState.swimming, p: window.__silip.playerState.position.toArray().map((v) => +v.toFixed(2)) }));
  check(!st.swim && st.p[1] > -0.5, `swim: climbed out of the moat at the steps (${JSON.stringify(st.p)})`);
  // Fall out of the world: back to the last safe ground (not the level spawn).
  await sleep(1500);
  const safe = await S(() => window.__silip.playerState.safe?.toArray());
  await S(() => window.__silip.teleportPlayer({ x: 500, y: -50, z: 500 }));
  await sleep(1500);
  st = await S(() => window.__silip.playerState.position.toArray().map((v) => +v.toFixed(1)));
  check(safe && Math.hypot(st[0] - safe[0], st[2] - safe[2]) < 3, `swim: fell out of the world and came back at the last safe ground (${JSON.stringify(st)} vs ${JSON.stringify(safe?.map((v) => +v.toFixed(1)))})`);
}]]);
