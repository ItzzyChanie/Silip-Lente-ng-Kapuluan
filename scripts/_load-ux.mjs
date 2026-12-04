// Temporary: watch the staged loader (stage log, freezes, loading-screen shots).
import { chromium } from 'playwright-core';
const level = process.argv[2] || 'manila';
const out = process.argv[3] || '.';
const browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const logs = [];
page.on('console', (m) => {
  const t = m.text();
  if (t.startsWith('[load]') || m.type() === 'error') logs.push(`${m.type()}: ${t}`);
});
page.on('pageerror', (e) => logs.push('pageerror: ' + e.message));
await page.goto('http://localhost:5173/', { waitUntil: 'domcontentloaded', timeout: 180000 });
await page.waitForFunction(() => window.__silip && window.__silip.perf.frames > 30, null, { timeout: 180000 });
await page.evaluate(() => {
  window.__gaps = [];
  let last = performance.now();
  const f = () => {
    const n = performance.now();
    if (n - last > 200) window.__gaps.push([Math.round(last), Math.round(n - last)]);
    last = n;
    requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
  window.__silip.game.subscribe((g) => { if (g.screen === 'game' && !window.__gameAt) window.__gameAt = Math.round(performance.now()); });
});
const t0 = Date.now();
await page.evaluate((l) => window.__silip.quickStart(l, 'normal'), level);
let shot = 0;
const seen = new Set();
const line = (t) => t.split('\n').slice(0, 9).join(' / ');
for (;;) {
  const tq = Date.now();
  const st = await page.evaluate(() => ({ screen: window.__silip.game.getState().screen, text: document.querySelector('[role=status]')?.innerText ?? '' }));
  if (Date.now() - tq > 1000) console.log('blocked', Date.now() - tq, 'ms, then at', Date.now() - t0, 'ms:', line(st.text));
  if (st.screen === 'game') break;
  const key = (st.text.split('\n')[0] ?? '') + '|' + (st.text.match(/(\d+) \/ (\d+)/)?.[0] ?? '') + '|' + (st.text.match(/\n([^\n]*)…/)?.[1] ?? '');
  if (!seen.has(key) && shot < 10 && st.text) {
    seen.add(key);
    await page.screenshot({ path: `${out}/load-${level}-${shot++}.png`, timeout: 90000 }).catch((e) => console.log('shot failed', e.message.split('\n')[0]));
  }
  if (Date.now() - t0 > 170000) break;
  await new Promise((r) => setTimeout(r, 150));
}
const tGame = Date.now() - t0;
await new Promise((r) => setTimeout(r, 4000));
const y = await page.evaluate(() => window.__silip.player?.position?.y ?? null).catch(() => null);
console.log('t0', await page.evaluate(() => [window.__gameAt])), console.log(level, 'to game ms', tGame, 'freezes', JSON.stringify(await page.evaluate(() => window.__gaps)), 'shots', shot, 'playerY', y);
console.log(logs.join('\n'));
await browser.close();
