/**
 * Path/route validator: loads the lobby and every world and lists where a
 * traffic route, NPC path or ride path runs into a building or other solid
 * piece. Usage: npm run dev, then: node scripts/validate-levels.mjs [levelId]
 */
import { chromium } from 'playwright-core';

const LEVELS = process.argv[2] ? [process.argv[2]] : ['lobby', 'intramuros', 'vigan', 'banaue', 'bohol', 'mayon', 'underground', 'boracay', 'manila'];
const browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
const S = (fn, a) => page.evaluate(fn, a);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await page.goto('http://localhost:5173/', { waitUntil: 'domcontentloaded', timeout: 180000 });
await page.waitForFunction(() => window.__silip && window.__silip.perf.frames > 30, null, { timeout: 180000 });
let total = 0;
for (const id of LEVELS) {
  await S((l) => window.__silip.quickStart(l, 'normal'), id);
  await page.waitForFunction((l) => window.__silip.game.getState().screen === 'game' && window.__silip.game.getState().levelId === l, id, { timeout: 90000 });
  await sleep(2500);
  const issues = await S(() => window.__silip.validate());
  const floats = await S(() => window.__silip.floating());
  total += issues.length + floats.length;
  console.log(`${id}: ${issues.length + floats.length ? `${issues.length} overlap(s), ${floats.length} floating` : 'OK'}`);
  for (const i of issues) console.log(`  ${i.what} at (${i.at.join(', ')}): ${i.hits.join(', ')}`);
  for (const f of floats) console.log(`  floating ${f.name} by ${f.gap} m at (${f.at.join(', ')})`);
}
console.log(`total ${total}`);
await browser.close();
