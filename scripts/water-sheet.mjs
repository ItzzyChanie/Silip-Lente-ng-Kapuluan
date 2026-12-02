// Contact sheet of test-shots/water-*.png (3 columns, 426x240 each), one sheet per 12 shots.
import { chromium } from 'playwright-core';
import { readdirSync, readFileSync } from 'node:fs';
const files = readdirSync('test-shots').filter((f) => /^water-.*\.png$/.test(f)).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const page = await browser.newPage({ viewport: { width: 1290, height: 1000 } });
for (let p = 0; p < files.length; p += 12) {
  const imgs = files.slice(p, p + 12).map((f) => `<figure><img src="data:image/png;base64,${readFileSync('test-shots/' + f).toString('base64')}"><figcaption>${f}</figcaption></figure>`).join('');
  await page.setContent(`<style>body{margin:0;display:grid;grid-template-columns:repeat(3,430px);font:13px sans-serif}figure{margin:0}img{width:430px;height:242px;object-fit:cover;object-position:60% 40%}figcaption{position:relative;top:-20px;background:#fffc;width:fit-content}</style>${imgs}`);
  await page.screenshot({ path: `test-shots/watersheet-${p / 12}.png`, fullPage: true });
}
console.log(files.length, 'shots');
await browser.close();
