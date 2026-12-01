import { chromium } from 'playwright-core';
const browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage();
page.on('console', (m) => (m.type() === 'error' || m.type() === 'warning') && console.log('[' + m.type() + ']', m.text().slice(0, 500)));
page.on('pageerror', (e) => console.log('PAGEERROR', String(e).slice(0, 800)));
await page.goto('http://localhost:5173/', { waitUntil: 'domcontentloaded', timeout: 120000 });
await new Promise((r) => setTimeout(r, 25000));
console.log('frames', await page.evaluate(() => window.__silip?.perf?.frames));
await browser.close();
