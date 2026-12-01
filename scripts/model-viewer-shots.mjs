/**
 * Screenshots of models in the dev Model Viewer from several angles (front,
 * back, side, from above-behind) to check roofs/gables/closed walls.
 * Usage: npm run dev, then: node scripts/model-viewer-shots.mjs ["Model name" ...]
 */
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';

mkdirSync('test-shots/models', { recursive: true });
const browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 640, height: 400 } });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
const names = process.argv.slice(2);
await page.goto('http://localhost:5173/?viewer', { waitUntil: 'networkidle' });
const all = names.length ? names : await page.evaluate(async () => (await import('/src/dev/ModelViewer.tsx')).MODELS.map((m) => m[0]));
for (const n of all) {
  for (const [yaw, pitch] of [[30, 15], [210, 15], [120, 45]]) {
    await page.goto(`http://localhost:5173/?viewer=${encodeURIComponent(n)}&yaw=${yaw}&pitch=${pitch}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(700);
    await page.screenshot({ path: `test-shots/models/${n.replace(/[^a-z0-9]+/gi, '_')}-${yaw}.png` });
  }
}
console.log(`models ${all.length}, errors ${errors.length}`);
errors.slice(0, 5).forEach((e) => console.log('  ERR', e.slice(0, 200)));
await browser.close();
