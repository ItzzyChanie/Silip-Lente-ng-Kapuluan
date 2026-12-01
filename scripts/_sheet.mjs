import { chromium } from 'playwright-core';
import { readdirSync, readFileSync } from 'node:fs';
const suffix = process.argv[2] ?? '210';
const files = readdirSync('test-shots/models').filter((f) => f.endsWith(`-${suffix}.png`)).sort();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
for (let p = 0; p < files.length; p += 25) {
  const imgs = files.slice(p, p + 25).map((f) => `<figure><img src="data:image/png;base64,${readFileSync('test-shots/models/' + f).toString('base64')}"><figcaption>${f.replace(`-${suffix}.png`, '')}</figcaption></figure>`).join('');
  await page.setContent(`<style>body{margin:0;display:grid;grid-template-columns:repeat(5,320px);font:12px sans-serif}figure{margin:0}img{width:320px;height:180px;object-fit:cover}figcaption{position:relative;top:-18px;background:#fffc;width:fit-content}</style>${imgs}`);
  await page.screenshot({ path: `test-shots/sheet-${suffix}-${p / 25}.png`, fullPage: true });
}
await browser.close();
