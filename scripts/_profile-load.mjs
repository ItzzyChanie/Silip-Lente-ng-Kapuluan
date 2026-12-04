import { chromium } from 'playwright-core';
const level = process.argv[2] || 'manila';
const browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
await page.goto('http://localhost:5173/', { waitUntil: 'domcontentloaded', timeout: 180000 });
await page.waitForFunction(() => window.__silip && window.__silip.perf.frames > 30, null, { timeout: 180000 });
const cdp = await page.context().newCDPSession(page);
await cdp.send('Profiler.enable');
await cdp.send('Profiler.setSamplingInterval', { interval: 2000 });
await cdp.send('Profiler.start');
await page.evaluate((l) => window.__silip.quickStart(l, 'normal'), level);
await page.waitForFunction(() => window.__silip.game.getState().screen === 'game', null, { timeout: 170000 });
await new Promise((r) => setTimeout(r, 6000));
const { profile } = await cdp.send('Profiler.stop');
// Total (inclusive) time per function, by walking parent chains of each sample.
const byId = new Map(profile.nodes.map((n) => [n.id, n]));
const parent = new Map();
for (const n of profile.nodes) for (const c of n.children ?? []) parent.set(c, n.id);
const dt = profile.timeDeltas;
const incl = new Map();
profile.samples.forEach((id, i) => {
  const seen = new Set();
  let cur = id;
  while (cur) {
    const n = byId.get(cur);
    const f = n.callFrame;
    const key = `${f.functionName || '(anon)'} ${f.url.split('/src/')[1] ?? f.url.split('/').pop()}:${f.lineNumber}`;
    if (!seen.has(key)) { seen.add(key); incl.set(key, (incl.get(key) ?? 0) + (dt[i] ?? 0)); }
    cur = parent.get(cur);
  }
});
const lib = !!process.argv[3];
const rows = [...incl.entries()].filter(([k]) => (lib ? !/src\//.test(k) : /src\//.test(k) || /\.tsx?:/.test(k))).sort((a, b) => b[1] - a[1]).slice(0, 45);
for (const [k, v] of rows) console.log((v / 1000).toFixed(0).padStart(6), 'ms ', k);
await browser.close();
