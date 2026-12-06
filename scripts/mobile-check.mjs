/**
 * Phone / tablet UI check (touch mode, landscape like the APK): loading screen,
 * HUD + touch controls, every modal (mission log, map, Gabay, hint shop, pause,
 * settings, album, lobby panels) in each world, with layout checks:
 *  - nothing important cut off the screen (modal cards, close/back buttons)
 *  - scroll areas that have more content show the "more below" arrow
 *  - tapping outside a modal closes it
 * Usage: npm run dev, then:
 *   node scripts/mobile-check.mjs [phone|phone-small|tablet|tablet-small|all] [levelIds...]
 * Screenshots: test-shots/mobile/<device>-<level>-<what>.png
 */
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';

const DEVICES = {
  phone: { width: 844, height: 390, scale: 2 }, // iPhone 12-14 / mid Android, landscape
  'phone-small': { width: 740, height: 360, scale: 2 }, // small Android, landscape
  tablet: { width: 1180, height: 820, scale: 2 }, // iPad Air, landscape
  'tablet-small': { width: 1024, height: 600, scale: 1.5 }, // 7" Android tablet, landscape
};
const ALL_LEVELS = ['lobby', 'intramuros', 'vigan', 'banaue', 'bohol', 'mayon', 'underground', 'boracay', 'manila'];

const arg = process.argv[2] ?? 'phone';
const devices = arg === 'all' ? Object.keys(DEVICES) : [arg];
const levels = process.argv.length > 3 ? process.argv.slice(3) : ALL_LEVELS;
mkdirSync('test-shots/mobile', { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let failures = 0;
const problems = [];
const check = (ok, label) => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}`);
  if (!ok) {
    failures++;
    problems.push(label);
  }
};

const browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });

for (const dev of devices) {
  const d = DEVICES[dev];
  const ctx = await browser.newContext({ viewport: { width: d.width, height: d.height }, deviceScaleFactor: d.scale, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(String(e)));
  const S = (fn, a) => page.evaluate(fn, a);
  const shot = (name) => page.screenshot({ path: `test-shots/mobile/${dev}-${name}.png` });
  const hud = (state) => S((st) => import('/src/store/hudStore.ts').then((m) => m.useHud.setState(st)), state);
  const lobby = (panel) => S((p) => import('/src/store/lobbyStore.ts').then((m) => (p ? m.useLobby.getState().open(p) : m.useLobby.getState().close())), panel);

  /** Layout facts about the topmost open modal card. */
  const inspect = () =>
    S(() => {
      const vw = innerWidth;
      const vh = innerHeight;
      const cards = [...document.querySelectorAll('.card')].filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 120 && r.height > 80 && getComputedStyle(el).visibility !== 'hidden';
      });
      const card = cards[cards.length - 1];
      if (!card) return null;
      const r = card.getBoundingClientRect();
      const closeBtn = card.querySelector('[data-modal-close]');
      const cr = closeBtn?.getBoundingClientRect();
      const scrollers = [...card.querySelectorAll('*'), card].filter((el) => {
        const cs = getComputedStyle(el);
        return /(auto|scroll)/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 4;
      });
      const arrows = [...document.querySelectorAll('[data-scroll-more]')].filter((a) => getComputedStyle(a).opacity !== '0' && a.getBoundingClientRect().width > 0);
      return {
        rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) },
        inside: r.left >= -1 && r.top >= -1 && r.right <= vw + 1 && r.bottom <= vh + 1,
        close: cr ? { inside: cr.left >= 0 && cr.top >= 0 && cr.right <= vw && cr.bottom <= vh, w: Math.round(cr.width) } : null,
        scrollers: scrollers.map((el) => ({ cls: String(el.className).slice(0, 60), over: el.scrollHeight - el.clientHeight, at: el.scrollTop })),
        arrows: arrows.length,
      };
    });

  /** Checks for one open modal + screenshot; scrollable content must show the arrow. */
  const modal = async (name, { wantClose = true, scrollOk = true } = {}) => {
    await sleep(900);
    let info = await inspect();
    // Cards still animating in: give the arrow one more moment before judging.
    if (info && info.scrollers.some((s) => s.over > 8) && !info.arrows) {
      await sleep(1200);
      info = await inspect();
    }
    await shot(name);
    if (!info) return check(false, `${dev} ${name}: modal card is visible`);
    check(info.inside, `${dev} ${name}: card fits the screen ${JSON.stringify(info.rect)}`);
    if (wantClose) check(!!info.close && info.close.inside, `${dev} ${name}: close/back button visible (${JSON.stringify(info.close)})`);
    const scrolling = info.scrollers.filter((s) => s.over > 8);
    if (scrolling.length) {
      check(info.arrows > 0, `${dev} ${name}: more-below arrow shown for scrolling content (${scrolling.map((s) => s.over + 'px').join(', ')})`);
      if (!scrollOk) check(false, `${dev} ${name}: should fit without scrolling (overflow ${scrolling.map((s) => s.over + 'px').join(', ')})`);
    }
    return info;
  };

  /** Taps the dim area outside the card; expects `closed()` to become true. */
  const tapOutside = async (name, closed) => {
    const pt = await S(() => {
      const cards = [...document.querySelectorAll('.card')];
      const r = cards[cards.length - 1].getBoundingClientRect();
      // Pick the widest empty margin around the card.
      const opts = [
        [r.left / 2, innerHeight / 2, r.left],
        [(r.right + innerWidth) / 2, innerHeight / 2, innerWidth - r.right],
        [innerWidth / 2, r.top / 2, r.top],
        [innerWidth / 2, (r.bottom + innerHeight) / 2, innerHeight - r.bottom],
      ].sort((a, b) => b[2] - a[2]);
      return opts[0][2] > 6 ? { x: opts[0][0], y: opts[0][1] } : null;
    });
    if (!pt) return check(true, `${dev} ${name}: (card fills the screen; no outside area to tap)`);
    await page.touchscreen.tap(pt.x, pt.y);
    await sleep(600);
    check(await S(closed), `${dev} ${name}: tapping outside closes it`);
  };

  await page.goto('http://localhost:5173/?touch', { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.waitForFunction(() => window.__silip && window.__silip.perf.frames > 30, null, { timeout: 180000 });
  await sleep(500);
  await shot('title');

  // Menus before a game: main menu, new game (slot list + setup form), load, how to play, credits.
  if (!process.env.SKIP_MENUS) {
    const screenIs = (s) => S((x) => window.__silip.game.getState().screen === x, s);
    for (const [screen, closes] of [['menu', false], ['newGame', true], ['load', true], ['howto', true], ['credits', true]]) {
      await S((s) => window.__silip.game.getState().go(s, 'menu'), screen);
      await modal(`menu-${screen}`, { wantClose: closes });
      if (screen === 'howto') {
        for (let i = 2; i <= 6; i++) {
          await page.getByRole('button', { name: /Susunod/ }).tap().catch(() => {});
          await modal(`menu-howto-${i}`);
        }
      }
      if (closes) {
        await tapOutside(`menu-${screen}`, () => window.__silip.game.getState().screen === 'menu');
      }
    }
    // New-game form: tapping outside must NOT throw away what was typed.
    await S(() => window.__silip.game.getState().go('newGame', 'menu'));
    await sleep(600);
    const slot = page.locator('[data-nav]').first();
    await slot.tap().catch(() => {});
    await modal('menu-newGame-setup');
    if (await page.locator('input').count()) {
      await tapOutside('menu-newGame-setup (should stay open)', () => window.__silip.game.getState().screen === 'newGame' && !!document.querySelector('input'));
    }
    void screenIs;
  }

  for (const id of levels) {
    console.log(`\n== ${dev} · ${id}`);
    await S((lv) => window.__silip.quickStart(lv, 'normal'), id);
    await sleep(900);
    // Loading screen: Tarsi, name, progress card and tip all on screen.
    const load = await S(() => {
      const els = [...document.querySelectorAll('svg, [role="status"], p')].filter((e) => e.closest('.z-40'));
      const out = els.filter((e) => {
        const r = e.getBoundingClientRect();
        return r.width > 0 && (r.top < -1 || r.bottom > innerHeight + 1 || r.left < -1 || r.right > innerWidth + 1);
      });
      return { screen: window.__silip.game.getState().screen, cut: out.map((e) => e.tagName + ':' + String(e.className?.baseVal ?? e.className).slice(0, 40)) };
    });
    if (load.screen === 'loading') {
      await shot(`${id}-loading`);
      check(load.cut.length === 0, `${dev} ${id}: loading screen fully visible ${load.cut.join(' | ')}`);
    }
    await page.waitForFunction(() => window.__silip.game.getState().screen === 'game', null, { timeout: 120000 });
    await sleep(2500);

    // Start card ("Tap to play" with the welcome).
    await modal(`${id}-start`, { wantClose: false });
    await S(() => window.__silip.input.forceLocked(true));
    await sleep(1500);
    await shot(`${id}-hud`);

    // HUD overlap: touch buttons vs tracker / photo bar.
    const overlap = await S(() => {
      const boxes = [...document.querySelectorAll('button, .rounded-2xl')].filter((e) => {
        const r = e.getBoundingClientRect();
        return r.width > 8 && r.height > 8 && getComputedStyle(e).pointerEvents !== 'none' && e.offsetParent !== null;
      }).map((e) => ({ e, r: e.getBoundingClientRect() }));
      const hits = [];
      for (let i = 0; i < boxes.length; i++)
        for (let j = i + 1; j < boxes.length; j++) {
          const a = boxes[i], b = boxes[j];
          if (a.e.contains(b.e) || b.e.contains(a.e)) continue;
          const ox = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
          const oy = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
          // Round buttons sit diagonally from each other: compare circles, not their square boxes.
          const round = (x) => getComputedStyle(x.e).borderTopLeftRadius.endsWith('px') && parseFloat(getComputedStyle(x.e).borderTopLeftRadius) >= x.r.width / 2 - 1;
          if (ox > 6 && oy > 6 && round(a) && round(b)) {
            const gap = Math.hypot((a.r.left + a.r.right - b.r.left - b.r.right) / 2, (a.r.top + a.r.bottom - b.r.top - b.r.bottom) / 2) - (a.r.width + b.r.width) / 2;
            if (gap > -6) continue;
          }
          if (ox > 6 && oy > 6) hits.push(`${a.e.getAttribute('aria-label') ?? a.e.textContent.slice(0, 18)} × ${b.e.getAttribute('aria-label') ?? b.e.textContent.slice(0, 18)}`);
        }
      const off = boxes.filter(({ r }) => r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || r.left < -1 || r.top < -1).map(({ e }) => e.getAttribute('aria-label') ?? e.textContent.slice(0, 18));
      return { hits: hits.slice(0, 8), off: off.slice(0, 8) };
    });
    check(overlap.hits.length === 0, `${dev} ${id}: HUD buttons don't overlap ${overlap.hits.join(' | ')}`);
    check(overlap.off.length === 0, `${dev} ${id}: HUD buttons on screen ${overlap.off.join(' | ')}`);

    // Mission log: X button closes, tapping outside closes.
    await hud({ missionLog: true });
    await modal(`${id}-missionlog`);
    await page.locator('[data-modal-close]').last().tap().catch(() => {});
    await sleep(500);
    check(await S(() => import('/src/store/hudStore.ts').then((m) => !m.useHud.getState().missionLog)), `${dev} ${id}: mission log X button closes it`);
    await hud({ missionLog: true });
    await sleep(600);
    await tapOutside(`${id}-missionlog`, () => import('/src/store/hudStore.ts').then((m) => !m.useHud.getState().missionLog));

    // Map: undistorted map image, close by tapping outside.
    await hud({ overlay: 'map' });
    await sleep(900);
    const map = await S(() => {
      const img = document.querySelector('.card img.object-fill');
      const box = img?.parentElement?.getBoundingClientRect();
      const st = window.__silip;
      return box ? { w: Math.round(box.width), h: Math.round(box.height) } : null;
    });
    const bounds = await S(() => import('/src/game/mapState.ts').then((m) => m.useMap.getState().bounds));
    if (map) {
      const want = (bounds[2] - bounds[0]) / (bounds[3] - bounds[1]);
      const got = map.w / map.h;
      check(Math.abs(got / want - 1) < 0.04, `${dev} ${id}: map not stretched (box ${map.w}×${map.h}, ratio ${got.toFixed(2)} vs level ${want.toFixed(2)})`);
    }
    await modal(`${id}-map`);
    await tapOutside(`${id}-map`, () => import('/src/store/hudStore.ts').then((m) => m.useHud.getState().overlay === null));

    // Gabay (each tab) and Tarsi's hint shop.
    await hud({ overlay: 'guide' });
    await modal(`${id}-guide`);
    for (const t of ['Controls', 'Goals', 'Landmarks']) {
      await page.getByRole('button', { name: t, exact: true }).tap().catch(() => {});
      await modal(`${id}-guide-${t.toLowerCase()}`);
    }
    await tapOutside(`${id}-guide`, () => import('/src/store/hudStore.ts').then((m) => m.useHud.getState().overlay === null));
    await hud({ overlay: 'hint' });
    await modal(`${id}-hint`);
    await tapOutside(`${id}-hint`, () => import('/src/store/hudStore.ts').then((m) => m.useHud.getState().overlay === null));

    // Pause menu.
    await S(() => window.__silip.input.forceLocked(true));
    await sleep(300);
    await S(() => window.__silip.input.forceLocked(false));
    await modal(`${id}-pause`);
    await tapOutside(`${id}-pause`, () => window.__silip.game.getState().locked);

    if (id === 'lobby') {
      for (const p of ['store', 'studio', 'terminal', 'church', 'workshop', 'board']) {
        await lobby(p);
        await modal(`lobby-panel-${p}`, { scrollOk: !(p === 'store' || p === 'studio') });
        if (p === 'store' || p === 'studio') {
          // Every tab of the shop must fit without scrolling too.
          for (const t of ['Outfits', 'Camera', 'Frames', 'Shutter', 'Tarsi']) {
            await page.getByRole('button', { name: t, exact: true }).tap().catch(() => {});
            await modal(`lobby-panel-${p}-${t.toLowerCase()}`, { scrollOk: false });
          }
        }
        await tapOutside(`lobby-panel-${p}`, () => import('/src/store/lobbyStore.ts').then((m) => m.useLobby.getState().panel === null));
        await lobby(null);
        await sleep(300);
      }
      // Settings + album (from the pause menu).
      await S(() => window.__silip.input.forceLocked(false));
      await S(() => window.__silip.game.getState().go('settings', 'game'));
      await modal('settings');
      for (const t of ['Controls', 'Audio', 'Gabay & Oras', 'Access', 'Keys']) {
        const b = page.getByRole('button', { name: t });
        if (await b.count()) {
          await b.first().tap().catch(() => {});
          await modal(`settings-${t.split(' ')[0].toLowerCase()}`);
        }
      }
      await tapOutside('settings', () => window.__silip.game.getState().screen === 'game');
      await S(() => window.__silip.game.getState().go('album', 'game'));
      await modal('album');
      await tapOutside('album', () => window.__silip.game.getState().screen === 'game');
    }
    await S(() => window.__silip.input.forceLocked(false));
    await sleep(300);
  }
  check(errors.length === 0, `${dev}: no console errors ${errors.slice(0, 5).join(' | ')}`);
  await ctx.close();
}
await browser.close();
console.log(`\n${failures ? `${failures} FAILURES` : 'ALL PASS'}`);
for (const p of problems) console.log('  - ' + p);
process.exit(failures ? 1 : 0);
