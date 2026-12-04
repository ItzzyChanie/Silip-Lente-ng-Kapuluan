/** World tests 1–4: Intramuros, Banaue, Chocolate Hills, Vigan. */
/* eslint-disable no-unused-vars */
import {
  ONLY,
  DIFF,
  page,
  sleep,
  S,
  check,
  tap,
  tp,
  lens,
  idle,
  snap,
  selectByTag,
  selectLast,
  place,
  walk,
  walkUntil,
  pos,
  objDone,
  talkThrough,
  shot,
  start,
  finish,
  flagOn,
  waitFor,
  trySnap,
  look,
  tpG,
} from '../lib/worldHarness.mjs';

export async function intramuros() {
  await start('intramuros');
  await shot('intramuros-start');
  // Hidden Tarsi on the west beach.
  await tpG(-133, 41.8, 0, -0.2);
  await tap('KeyE');
  await sleep(600);
  check(await S(() => { const s = window.__silip.save.getState(); const sv = s.slots[s.active]; return !!sv?.levels?.intramuros?.tarsiFound; }), 'intramuros: found the hidden Tarsi on the west beach');
  // 1. The moat: place the old drawbridge photo at the Puerta Real.
  await tpG(8, 106.8, 0, -0.05);
  await tap('KeyE');
  await sleep(900);
  check((await S(() => window.__silip.photoUI.getState().mode)) === 'hold', 'intramuros: picked up the old drawbridge photo');
  await tpG(0, 103.2, 0, -0.3);
  await place();
  await shot('intramuros-drawbridge');
  await S(() => (window.__silip.playerState.pitch = 0));
  await walkUntil(() => window.__silip.playerState.position.z < 68, 12000);
  check(await objDone('main', 'enter'), `intramuros: walked over the drawbridge through the Puerta Real (${JSON.stringify(await pos())})`);
  // Ramp up to the wall walk (a viewpoint).
  await tpG(-98, 36, Math.PI, 0);
  await walkUntil(() => window.__silip.playerState.position.y > 6.8, 9000);
  await S(() => (window.__silip.playerState.yaw = Math.PI / 2));
  await walkUntil(() => window.__silip.playerState.position.x < -102, 2000);
  let p = await pos();
  check(p.y > 6.8, `intramuros: walked up the rampa onto the city wall (${JSON.stringify(p)})`);
  // 2. Don Tomas + the fountain.
  await tpG(-6, -9.6, 0, 0, 0.6);
  await talkThrough();
  check(await objDone('main', 'tomas'), 'intramuros: talked to Don Tomas');
  await tpG(25, 40, 0, -0.3);
  await snap();
  await tpG(0, -10, 0, -0.3, 0.6);
  await selectByTag('fountain');
  await place();
  check(await objDone('main', 'fountain'), 'intramuros: the Plaza San Luis fountain now stands on the Plaza de Roma pedestal');
  const slotInfo = await S(() => {
    const ps = window.__silip.world.pieces.filter((x) => x.name.startsWith('slot:'));
    if (!ps.length) return { n: 0 };
    ps.forEach((x) => x.geometry.computeBoundingBox());
    const b = ps[0].geometry.boundingBox.clone();
    ps.forEach((x) => b.union(x.geometry.boundingBox));
    return { n: ps.length, only: ps.every((x) => x.tags.includes('fountain')), cx: +((b.min.x + b.max.x) / 2).toFixed(2), cz: +((b.min.z + b.max.z) / 2).toFixed(2), y0: +b.min.y.toFixed(2) };
  });
  check(slotInfo.n >= 1 && slotInfo.only && Math.abs(slotInfo.cx) < 0.2 && Math.abs(slotInfo.cz + 20) < 0.2 && Math.abs(slotInfo.y0 - 1.28) < 0.05, `intramuros: slot placement put ONLY the whole fountain on the pedestal (${JSON.stringify(slotInfo)})`);
  await shot('intramuros-fountain');
  // 3. Fort Santiago's missing bridge (a gap): old photo from the poster stand, placed with the alignment snap.
  await tpG(-63.6, -78, -Math.PI / 2, -0.05);
  await tap('KeyE');
  await sleep(900);
  check((await S(() => window.__silip.photoUI.getState().mode)) === 'hold', 'intramuros: picked up the fort bridge photo');
  await tpG(-65.4, -84.6, 0.08, -0.22);
  await sleep(500);
  await place();
  await sleep(600);
  check(await flagOn('gap:fuerte'), 'intramuros: restored the Fort Santiago bridge gap (snap assist)');
  await S(() => (window.__silip.playerState.pitch = 0));
  await walkUntil(() => window.__silip.playerState.position.z < -101, 8000);
  p = await pos();
  check(p.z < -100 && p.y > -0.5, `intramuros: walked over the restored bridge into Fort Santiago (${JSON.stringify(p)})`);
  // 4. Copy the 9 m gate-tower stairs onto the Baluarte de Santa Barbara.
  await tpG(-10, 54, Math.PI, 0.05);
  await snap();
  await tpG(-92, -110, 0, 0.05);
  await selectByTag('stairs');
  await place();
  await S(() => (window.__silip.playerState.pitch = 0));
  await walkUntil(() => window.__silip.playerState.position.z < -131, 8000);
  p = await pos();
  check(p.y > 8.6 && (await objDone('main', 'bastion')), `intramuros: climbed the copied stairs onto the bastion (${JSON.stringify(p)})`);
  await shot('intramuros-bastion');
  // Side mission: Mga Yapak ni Rizal (guide → six stops with story cards → photos → Lola's photo → back to the guide).
  await tpG(-60.5, -110, -Math.PI / 2, 0, 0.6);
  await talkThrough();
  check(await objDone('yapak', 'simula'), 'intramuros: Ate Tess started the Yapak ni Rizal tour');
  check((await S(() => window.__silip.missions.getState().missions.find((m) => m.id === 'yapak') && document.body.innerText.includes('Mga Yapak ni Rizal'))), 'intramuros: the tracker follows the tour');
  const stops = [[-60, -121], [-65, -106], [-65, -50], [-22, -40], [46, 22]];
  for (let i = 0; i < stops.length; i++) {
    await tpG(stops[i][0], stops[i][1], 0, 0);
    await sleep(500);
    await talkThrough();
  }
  await tpG(-60, -110, 0, 0.05);
  await snap();
  await tpG(-65, -84, 0, 0.12);
  await snap();
  await tpG(0, -14, 0, 0.18, 0.6);
  await snap();
  await tpG(36, 30, -Math.PI / 2, 0.12);
  await snap();
  check((await objDone('yapak', 'shrine')) && (await objDone('yapak', 'gate')) && (await objDone('yapak', 'cathedral')) && (await objDone('yapak', 'agustin')), "intramuros: photographed the landmarks at the Yapak stops");
  // Stop 6 on the east wall walk: Lola's old photo of the garita.
  await tpG(104, 0, 0, 0, 7.4);
  await sleep(500);
  await talkThrough();
  check((await objDone('yapak', 'y1')) && (await objDone('yapak', 'y6')), 'intramuros: followed the footprints to all six stops');
  await tpG(104.6, -4, -Math.PI / 2, -0.05, 7.4);
  await tap('KeyE');
  await sleep(900);
  await tpG(106, 15, 0, -0.15, 7.4);
  await place();
  check(await objDone('yapak', 'garita'), "intramuros: restored the crumbled garita with Lola's old photo");
  await tpG(-60.5, -110, -Math.PI / 2, 0, 0.6);
  await talkThrough();
  await sleep(600);
  check(await S(() => !!window.__silip.missions.getState().missions.find((m) => m.id === 'yapak')?.done), 'intramuros: returned to Ate Tess, side mission complete');
  // Challenges: the kalesa horse + the barko on the Pasig.
  await tpG(-20, -20, Math.PI / 2, -0.05);
  await snap();
  await tpG(30, -95, 0, -0.08, 7.4);
  await snap();
  check(await objDone('kabayo', 'k'), 'intramuros: photographed a kalesa horse');
  check(await objDone('barko', 'b'), 'intramuros: photographed the barko on the Pasig from the wall');
  // Paseo en kalesa: board at Mang Andoy's stand and ride a few seconds.
  await tpG(-38.5, 10.5, -Math.PI / 2, 0);
  await tap('KeyE');
  await sleep(5000);
  p = await pos();
  check((await flagOn('boarded')) && p.x > -32, `intramuros: boarded the kalesa tour and it is moving (${JSON.stringify(p)})`);
  check(await S(() => document.body.innerText.includes('Bumaba sa sasakyan')), 'intramuros: E-to-exit prompt appears while riding');
  await tap('KeyE');
  check(!(await S(() => !!window.__silip.playerState.ride)), 'intramuros: pressed E to get off the kalesa');
  await tap('KeyE');
  check(!!(await S(() => window.__silip.playerState.ride)), 'intramuros: pressed E to board the kalesa again');
  await tap('KeyE');
  check(!(await S(() => !!window.__silip.playerState.ride)), 'intramuros: pressed E again to get off');
  await finish('intramuros', [-92, 9.6, -136.5]);
}

/** Stand at a gap's viewpoint (slightly off, so the snap assist has work to do) holding its photo. */
async function toGapView(id, dx = 0.3, dyaw = 0.04) {
  await S(([id, dx, dyaw]) => {
    const g = window.__silip;
    const v = g.currentLevel().gaps.find((x) => x.id === id).view;
    g.teleportPlayer({ x: v.pos[0] + dx, y: v.pos[1] - g.playerState.eyeHeight + 0.25, z: v.pos[2] }, v.yaw + dyaw);
    g.playerState.pitch = v.pitch;
  }, [id, dx, dyaw]);
  await sleep(900);
}

export async function banaue() {
  await start('banaue');
  check((await S(() => window.__silip.photoUI.getState().unlockedLenses.join(','))).includes('panorama'), 'banaue: Wide & Panorama lenses unlocked');
  await shot('banaue-start');
  await lens('standard');
  // Gap 1: the hanging bridge over the gorge.
  await tpG(13.4, 122, -Math.PI / 2, -0.05);
  await tap('KeyE');
  await sleep(900);
  check((await S(() => window.__silip.photoUI.getState().mode)) === 'hold', 'banaue: picked up the old photo of the hanging bridge');
  await toGapView('tulay');
  await place();
  await sleep(600);
  check(await flagOn('gap:tulay'), 'banaue: hanging bridge restored (gap 1, snap)');
  // Straight down the middle of the (narrow) bridge.
  await S(() => { const g = window.__silip; g.teleportPlayer({ x: 10, y: g.groundAt(10, 116) + 0.4, z: 116 }, 0); g.playerState.pitch = 0; });
  await sleep(600);
  await walkUntil(() => window.__silip.playerState.position.z < 84, 14000);
  let p = await pos();
  check(p.z < 85 && p.y > -1, `banaue: crossed the gorge on the hanging bridge (${JSON.stringify(p)})`);
  // Climb the terraces by the stone stairway up to the landslide.
  const notch = await S(() => { const L = window.__silip.currentLevel(); const gp = L.gaps.find((x) => x.id === 'palayan'); return { z0: gp.box.min[2], z1: gp.box.max[2], floor: gp.box.min[1], viewZ: gp.view.pos[2] }; });
  await S((n) => (window.__notch = n), notch);
  await tpG(0, 86, 0, 0);
  await walkUntil(() => window.__silip.playerState.position.z < window.__notch.z1 + 2, 30000);
  p = await pos();
  check(p.y > notch.floor - 0.8 && p.z < notch.z1 + 3.5, `banaue: climbed the stairway flights up to the landslide (${JSON.stringify(p)}, floor ${notch.floor.toFixed(2)})`);
  await walk(1500);
  check((await pos()).z > notch.z0, 'banaue: the landslide blocks the way up');
  // Gap 2: the two terraces the landslide took (Aling Pining's photo).
  await S(([z, y]) => { const g = window.__silip; g.teleportPlayer({ x: 4.4, y: y + 0.4, z }, -Math.PI / 2); g.playerState.pitch = -0.05; }, [notch.viewZ - 1.6, notch.floor]);
  await sleep(800);
  await tap('KeyE');
  await sleep(900);
  check((await S(() => window.__silip.photoUI.getState().mode)) === 'hold', "banaue: picked up Aling Pining's photo of the terraces");
  await toGapView('palayan');
  await place();
  await sleep(600);
  check(await flagOn('gap:palayan'), 'banaue: the torn-out terraces restored (gap 2, snap)');
  await S(([z, y]) => { const g = window.__silip; g.teleportPlayer({ x: 0, y: y + 0.4, z }, 0); g.playerState.pitch = 0; }, [notch.viewZ, notch.floor]);
  await sleep(600);
  await walkUntil(() => window.__silip.playerState.position.z < -57, 40000);
  p = await pos();
  check(p.z < -56 && p.y > 40, `banaue: climbed all the way to the top terrace (${JSON.stringify(p)})`);
  // The elder + gap 3: the irrigation channel's ledge up the cliff.
  const topY = p.y;
  await S(([y]) => { const g = window.__silip; g.teleportPlayer({ x: -17.6, y: y + 0.3, z: -60 }, Math.PI / 2); g.playerState.pitch = 0; }, [topY]);
  await sleep(800);
  await talkThrough();
  check(await objDone('main', 'apo'), 'banaue: talked to Apo Dulnuan');
  await S(([y]) => { const g = window.__silip; g.teleportPlayer({ x: -17.6, y: y + 0.3, z: -58 }, -Math.PI / 2); g.playerState.pitch = -0.05; }, [topY]);
  await sleep(800);
  await tap('KeyE');
  await sleep(900);
  check((await S(() => window.__silip.photoUI.getState().mode)) === 'hold', 'banaue: picked up the old photo of the channel');
  await toGapView('patubig', 0, 0.03);
  await place();
  await sleep(600);
  check(await flagOn('gap:patubig'), 'banaue: irrigation channel ledge restored (gap 3, snap)');
  await S(() => { const g = window.__silip; const v = g.currentLevel().gaps.find((x) => x.id === 'patubig').view; g.teleportPlayer({ x: v.pos[0], y: v.pos[1] - g.playerState.eyeHeight + 0.25, z: v.pos[2] }, -Math.PI / 2); g.playerState.pitch = 0; });
  await sleep(600);
  await walkUntil(() => window.__silip.playerState.position.x > 46, 30000);
  p = await pos();
  check(p.y > topY + 12, `banaue: walked the channel ledge up the cliff to the village (${JSON.stringify(p)})`);
  await shot('banaue-village');
  // Challenges + side missions.
  await lens('panorama');
  await S(() => { const g = window.__silip; g.teleportPlayer({ x: -10, y: g.groundAt(-10, -74) + 0.4, z: -74 }, Math.PI); g.playerState.pitch = -0.35; });
  await sleep(900);
  await snap();
  check(await objDone('panorama', 'p'), 'banaue: Panoramiko challenge (terraces with the Panorama lens)');
  await lens('standard');
  await S(([y]) => { const g = window.__silip; g.teleportPlayer({ x: -52, y: y + 0.3, z: -57 }, 0); g.playerState.pitch = 0.35; }, [topY]);
  await sleep(900);
  await snap();
  check(await objDone('talon', 't'), 'banaue: photographed the waterfall');
  for (const [x, z, yaw] of [[-12, 64, Math.PI], [30, -2, Math.PI], [-22, -46, Math.PI]]) {
    await S(([x, z, yaw]) => { const g = window.__silip; g.teleportPlayer({ x, y: g.groundAt(x, z) + 0.4, z }, yaw); g.playerState.pitch = -0.55; }, [x, z, yaw]);
    await sleep(900);
    await snap();
  }
  check(await objDone('bulul', 'tatlo'), 'banaue: photographed the three bulul (side mission)');
  // New: the hidden falls (copy the workshop's tier-high stair onto the falls face) + the market.
  await S(() => { const ui = window.__silip.photoUI.getState(); window.__silip.photoUI.setState({ film: Math.max(ui.film, 8), slots: ui.slots.slice(-2), selected: null, mode: 'idle' }); });
  await lens('standard');
  const F = await S(() => { const lv = window.__silip.currentLevel(); const o = lv.missions.find((m) => m.id === 'lihim').objectives; return { zone: o.find((x) => x.id === 'hagdan').zone.pos, abot: o.find((x) => x.id === 'abot').zone.pos }; });
  await tpG(36, 148.5, 0, -0.05);
  await snap();
  await tpG(F.zone[0], F.zone[2] - 4.6, Math.PI, -0.05);
  await selectByTag('carver_stairs');
  await place();
  await sleep(600);
  check(await objDone('lihim', 'hagdan'), 'banaue: placed the copied workshop stair against the hidden falls face');
  await S(() => (window.__silip.playerState.pitch = 0));
  await S((z) => (window.__fallsZ = z), F.abot[2]);
  await walkUntil(() => window.__silip.playerState.position.z > window.__fallsZ, 9000);
  p = await pos();
  check(await objDone('lihim', 'abot'), `banaue: climbed the copied stair up to the hidden falls (${JSON.stringify(p)})`);
  await tp([F.abot[0], F.abot[1] + 0.2, F.abot[2]], Math.PI, 0.25);
  await snap();
  check(await objDone('lihim', 'kuha'), 'banaue: photographed the hidden falls (side done)');
  await shot('banaue-hidden-falls');
  await tpG(-30, 128, Math.PI, -0.12);
  await snap();
  check(await objDone('merkado', 'm'), 'banaue: Ukit at Basket challenge (photographed the baskets)');
  await finish('banaue', [30, 59, -84]);
}

export async function bohol() {
  await start('bohol');
  check((await S(() => window.__silip.photoUI.getState().lens)) === 'zoom', 'bohol: Zoom lens unlocked and equipped');
  await sleep(2000);
  check(!(await S(() => { const s = window.__silip.save.getState(); return s.slots[s.active].owned.join(','); })).includes('lens:wide'), 'bohol: a fresh save only gets the Zoom lens (no stale Wide unlock)');
  await shot('bohol-start');
  // The river: Ranger Liza's toy bridge, 3× with the Zoom lens.
  await lens('zoom', 3);
  await tpG(20, 65.4, 0, -0.22);
  await snap();
  await tpG(20, 54.1, 0, -0.22);
  await selectByTag('toy_bridge');
  await place();
  await sleep(600);
  check(await objDone('higante', 'g'), 'bohol: Higante challenge (placed at 3×)');
  check(await objDone('main', 'tulay'), 'bohol: the giant toy bridge spans the river');
  await shot('bohol-toybridge');
  await S(() => (window.__silip.playerState.pitch = 0));
  await walkUntil(() => window.__silip.playerState.position.z < 32, 9000);
  let p = await pos();
  check(p.z < 33 && p.y > -0.5, `bohol: walked across the giant toy bridge (${JSON.stringify(p)})`);
  await lens('standard', 1);
  // Gap 1: the sanctuary boardwalk over the ravine.
  await tpG(-30, 2.4, Math.PI, -0.05);
  await tap('KeyE');
  await sleep(900);
  check((await S(() => window.__silip.photoUI.getState().mode)) === 'hold', 'bohol: picked up the old photo of the boardwalk');
  await toGapView('boardwalk');
  await place();
  await sleep(600);
  check(await flagOn('gap:boardwalk'), 'bohol: boardwalk restored (gap 1, snap)');
  await S(() => { const g = window.__silip; const v = g.currentLevel().gaps.find((x) => x.id === 'boardwalk').view; g.teleportPlayer({ x: v.pos[0], y: v.pos[1] - g.playerState.eyeHeight + 0.25, z: 0 }, Math.PI / 2); g.playerState.pitch = 0; });
  await sleep(600);
  await walkUntil(() => window.__silip.playerState.position.x < -84, 12000);
  p = await pos();
  check(p.x < -80, `bohol: crossed the ravine on the boardwalk (${JSON.stringify(p)})`);
  await tpG(-98, -15.6, 0, 0);
  await sleep(800);
  check(await objDone('main', 't1'), 'bohol: rescued the baby tarsier in the forest');
  // Gap 2: the middle of the Chocolate Hills stairway.
  await tpG(3, -53.7, -Math.PI / 2, -0.05);
  await tap('KeyE');
  await sleep(900);
  check((await S(() => window.__silip.photoUI.getState().mode)) === 'hold', 'bohol: picked up the stairway postcard');
  await toGapView('hagdan', 0, 0.02);
  await place();
  await sleep(600);
  check(await flagOn('gap:hagdan'), 'bohol: hill stairway restored (gap 2, snap)');
  await S(() => { const g = window.__silip; const v = g.currentLevel().gaps.find((x) => x.id === 'hagdan').view; g.teleportPlayer({ x: 0, y: v.pos[1] - g.playerState.eyeHeight + 0.25, z: v.pos[2] }, 0); g.playerState.pitch = 0; });
  await sleep(600);
  await walkUntil(() => window.__silip.playerState.position.z < -91, 45000);
  p = await pos();
  check(p.z < -90.5 && p.y > 30, `bohol: climbed the stairway onto the viewing deck (${JSON.stringify(p)})`);
  await S(() => { const g = window.__silip; g.teleportPlayer({ x: -2, y: 30.8, z: -97.6 }, 0); });
  await sleep(900);
  check(await objDone('main', 't2'), 'bohol: rescued the baby tarsier on the viewing deck');
  await S(() => { const g = window.__silip; g.teleportPlayer({ x: 0, y: 30.8, z: -96 }, -2.38); g.playerState.pitch = -0.2; });
  await sleep(900);
  await snap();
  check(await objDone('burol', 'b'), 'bohol: photographed the Chocolate Hills from the deck');
  // Side: the boulder cave (place a photo of empty air over the boulder).
  await tpG(60, 26, Math.PI, -0.2);
  await snap();
  await tpG(60, 1.0, 0, -0.2);
  await selectLast();
  await place();
  await sleep(600);
  check(await objDone('kweba', 'bato'), 'bohol: boulder carved away');
  await walkUntil(() => !!window.__silip.missions.getState().missions.find((m) => m.id === 'kweba')?.objectives.find((o) => o.id === 't3')?.done, 8000);
  check(await objDone('kweba', 't3'), `bohol: reached the cave tarsier (${JSON.stringify(await pos())})`);
  // New: the stone church across the creek (Zoom 3× log bridge), Tarsi's relatives, the new challenges.
  const room = () => S(() => { const ui = window.__silip.photoUI.getState(); window.__silip.photoUI.setState({ film: Math.max(ui.film, 8), slots: ui.slots.slice(-2), selected: null, mode: 'idle' }); });
  await room();
  const T = await S(() => { const lv = window.__silip.currentLevel(); const o = lv.missions.find((m) => m.id === 'simbahan').objectives; return { zone: o.find((x) => x.id === 'troso').zone.pos, abot: o.find((x) => x.id === 'abot').zone.pos }; });
  await lens('zoom', 3);
  await tpG(100 - 1.8 - 6, 3, -Math.PI / 2, -0.08);
  await snap();
  await tpG(T.zone[0] - 23.6, T.zone[2], -Math.PI / 2, -0.08);
  await selectByTag('mahogany_log');
  await place();
  await sleep(600);
  check(await objDone('simbahan', 'troso'), 'bohol: the 3× mahogany log bridges the creek');
  await shot('bohol-log-bridge');
  await S(() => (window.__silip.playerState.pitch = 0));
  await S((x) => (window.__churchX = x), T.abot[0] - 4);
  await walkUntil(() => window.__silip.playerState.position.x > window.__churchX, 12000);
  p = await pos();
  check(await objDone('simbahan', 'abot'), `bohol: walked over the log to the stone church (${JSON.stringify(p)})`);
  await lens('standard');
  await tpG(T.abot[0], T.abot[2], -Math.PI / 2, 0.22);
  await snap();
  check(await objDone('simbahan', 'kuha'), 'bohol: photographed the stone church (side done)');
  await room();
  for (const [x, z, yaw] of [[-72, -28.6, 0], [58, 26.4, 0], [146, 7.4, 0]]) {
    await tpG(x + 0.3, z, yaw, -0.05);
    await snap();
  }
  check(await objDone('kamaganak', 'tatlo'), "bohol: found Tarsi's three relatives (side done)");
  await room();
  await tpG(80, -6, -Math.PI / 2, 0.05);
  await snap();
  check(await objDone('paruparo', 'p'), 'bohol: Paru-paro challenge (butterfly garden)');
  await tpG(-24, 60, 0, -0.15);
  await snap();
  check(await objDone('loboc', 'l'), 'bohol: Kainan sa Ilog challenge (floating restaurant)');
  await tpG(28, 14, -Math.PI / 2, 0.1);
  await snap();
  check(await objDone('mahogany', 'm'), 'bohol: Lagusan ng Mahogany challenge');
  await finish('bohol', [3, 30.9, -93]);
}

export async function vigan() {
  await start('vigan');
  check((await S(() => window.__silip.photoUI.getState().lens)) === 'old', 'vigan: Lumang Litrato lens unlocked and equipped');
  await shot('vigan-start');
  // Gap 1: Lola's photo of the kalesa bridge (needs the Lumang Litrato lens).
  await tpG(4.8, 94, -Math.PI / 2, -0.05);
  await tap('KeyE');
  await sleep(900);
  check(await S(() => window.__silip.photoUI.getState().slots.some((m) => m.source === 'lola')), "vigan: picked up Lola's photo of the bridge");
  await lens('standard');
  await S(() => { const i = window.__silip.photoUI.getState().slots.findIndex((m) => m.source === 'lola'); window.__silip.photoUI.setState({ selected: i, mode: 'hold' }); });
  await tpG(0.3, 97.4, 0.04, -0.2);
  await place(); // standard lens: refused
  check(await S(() => window.__silip.photoUI.getState().slots.some((m) => m.source === 'lola')), "vigan: Lola's photo refused without the Lumang Litrato lens");
  await lens('old');
  await S(() => { const i = window.__silip.photoUI.getState().slots.findIndex((m) => m.source === 'lola'); window.__silip.photoUI.setState({ selected: i, mode: 'hold' }); });
  await sleep(500);
  await place();
  await sleep(600);
  check(await flagOn('gap:tulay'), 'vigan: kalesa bridge restored (gap 1, snap)');
  await shot('vigan-bridge');
  await S(() => (window.__silip.playerState.pitch = 0));
  await walkUntil(() => window.__silip.playerState.position.z < 50, 12000);
  check((await pos()).z < 52, `vigan: crossed the restored bridge (${JSON.stringify(await pos())})`);
  // The strong current: falling into the river sends you back to the bank.
  await lens('standard');
  // Gap 2: the torn-out stretch of Calle Crisologo.
  await tpG(4.2, 22, -Math.PI / 2, -0.05);
  await tap('KeyE');
  await sleep(900);
  check((await S(() => window.__silip.photoUI.getState().mode)) === 'hold', 'vigan: picked up the old photo of Calle Crisologo');
  await tpG(-0.3, 23.5, -0.05, -0.22);
  await place();
  await sleep(600);
  check(await flagOn('gap:calle'), 'vigan: Calle Crisologo restored (gap 2, snap)');
  await S(() => (window.__silip.playerState.pitch = 0));
  await walkUntil(() => window.__silip.playerState.position.z < -30, 16000);
  check((await pos()).z < -28, `vigan: walked the whole Calle Crisologo to the plaza (${JSON.stringify(await pos())})`);
  // Kapitana Rosa + the kalesa photo.
  await tpG(8, -47.6, 0, 0, 0.6);
  await talkThrough();
  check(await objDone('main', 'kapitana'), 'vigan: talked to Kapitana Rosa');
  await tpG(-22, -54.5, Math.PI / 2, -0.12);
  await snap();
  await selectByTag('kalesa');
  await tpG(8, -47.6, 0, 0, 0.6);
  await talkThrough();
  check(await objDone('main', 'kalesa'), 'vigan: showed Kapitana Rosa the kalesa photo');
  await S(() => window.__silip.photoUI.setState({ selected: null, mode: 'idle' }));
  // Gap 3: the middle of the Bantay stairway (postcard from Aling Cora's stand).
  await tpG(48.8, -108, -Math.PI / 2, -0.05);
  await tap('KeyE');
  await sleep(900);
  check((await S(() => window.__silip.photoUI.getState().mode)) === 'hold', "vigan: picked up Aling Cora's postcard");
  await S(() => {
    const g = window.__silip;
    const z = -111 - 11.5 * 0.62;
    g.teleportPlayer({ x: 45.2, y: g.groundAt(45, -111) + 12 * 0.32 + 0.3, z }, 0.03);
    g.playerState.pitch = 0.24;
  });
  await sleep(900);
  await place();
  await sleep(600);
  check(await flagOn('gap:hagdan'), 'vigan: Bantay stairway restored (gap 3, snap)');
  await S(() => (window.__silip.playerState.pitch = 0));
  await walkUntil(() => window.__silip.playerState.position.y > 15.5, 14000);
  let p = await pos();
  check(p.y > 15.5, `vigan: climbed the whole Bantay stairway to the hilltop (${JSON.stringify(p)})`);
  await shot('vigan-bantay');
  // Side mission: Mang Pedring's burnay.
  await tpG(-91.6, 4, Math.PI / 2, 0, 0.6);
  await talkThrough();
  await tpG(-100, 22, 0, -0.1);
  await snap();
  await tpG(-80, -4, Math.PI / 2, -0.15);
  await snap();
  await selectByTag('burnay');
  await tpG(-91.6, 4, Math.PI / 2, 0, 0.6);
  await talkThrough();
  check(await S(() => !!window.__silip.missions.getState().missions.find((m) => m.id === 'burnay')?.done), 'vigan: Ang Burnay ni Mang Pedring (side mission) done');
  await S(() => window.__silip.photoUI.setState({ selected: null, mode: 'idle' }));
  // The new areas need more film/slots than Batikan's 8 shots allow; this run tests them, not the economy.
  const roomForPhotos = () => S(() => { const ui = window.__silip.photoUI.getState(); window.__silip.photoUI.setState({ film: Math.max(ui.film, 8), slots: ui.slots.slice(-2), selected: null, mode: 'idle' }); });
  await roomForPhotos();
  await lens('standard');
  // Side: the night fountain show (Lola's Orasan skips to Gabi).
  const npcAt = (id) => S((id) => window.__silip.currentLevel().npcs.find((n) => n.id === id).pos, id);
  let q = await npcAt('ramon');
  await S(([x, y, z]) => { const g = window.__silip; g.teleportPlayer({ x, y: y + 0.3, z: z - 2.2 }, Math.PI); g.playerState.pitch = 0; }, q);
  await sleep(700);
  await talkThrough();
  check(await objDone('palabas', 'kausap'), 'vigan: talked to Manong Ramon about the night show');
  const oras = await S(() => window.__silip.currentLevel().orasan);
  for (let k = 0; k < 4 && (await S(() => window.__silip.time.getState().period)) !== 'gabi'; k++) {
    await S(([x, y, z]) => window.__silip.teleportPlayer({ x: x + 1.6, y: y + 0.3, z }, Math.PI / 2), oras);
    await sleep(600);
    await tap('KeyE');
    await sleep(1200);
  }
  await tpG(0, -44, 0, 0.12);
  await sleep(1500);
  await snap();
  check(await objDone('palabas', 'kuha'), 'vigan: photographed the night fountain show at Plaza Salcedo (side done)');
  await shot('vigan-night-show');
  // Side: Manang Loleng's abel brochure, with the canal crossing (copy the farm ditch's bamboo bridge).
  await roomForPhotos();
  q = await npcAt('loleng');
  await S(([x, y, z]) => { const g = window.__silip; g.teleportPlayer({ x: x + 2.2, y: y + 0.3, z }, Math.PI / 2); g.playerState.pitch = 0; }, q);
  await sleep(700);
  await talkThrough();
  check(await objDone('abel', 'kausap'), 'vigan: talked to Manang Loleng');
  await tpG(-80, 33, Math.PI, -0.25);
  await snap();
  check(await objDone('abel', 'habi'), 'vigan: photographed the abel loom');
  await tpG(36, 110, Math.PI / 2, -0.15);
  await snap();
  await tpG(-86, 110, Math.PI / 2, -0.15);
  await selectByTag('bamboo_bridge');
  await place();
  await sleep(600);
  check(await objDone('abel', 'tawid'), 'vigan: placed the copied bamboo bridge over the canal');
  await S(() => (window.__silip.playerState.pitch = 0));
  await walkUntil(() => window.__silip.playerState.position.x < -99, 8000);
  p = await pos();
  check(p.x < -98 && p.y > -0.3, `vigan: walked over the copied bridge into the tobacco fields (${JSON.stringify(p)})`);
  await tpG(-104, 116, 0.3, -0.12);
  await snap();
  check(await objDone('abel', 'tabako'), 'vigan: photographed the tobacco fields (side done)');
  await shot('vigan-tobacco');
  await roomForPhotos();
  // Challenges: the cathedral + the kalesa tour.
  await tpG(-10, -60, 0, 0.18);
  await snap();
  check(await objDone('simbahan', 's'), 'vigan: St. Paul Cathedral challenge');
  await tpG(-27.5, -48.5, -Math.PI / 2, 0);
  await tap('KeyE');
  await sleep(4000);
  p = await pos();
  check((await flagOn('boarded')) && p.x > -22, `vigan: boarded the kalesa tour and it is moving (${JSON.stringify(p)})`);
  check(await S(() => document.body.innerText.includes('Bumaba sa sasakyan')), 'vigan: E-to-exit prompt appears while riding');
  await tap('KeyE');
  check(!(await S(() => !!window.__silip.playerState.ride)), 'vigan: pressed E to get off the kalesa');
  await tap('KeyE');
  check(!!(await S(() => window.__silip.playerState.ride)), 'vigan: pressed E to board the kalesa again');
  await tap('KeyE');
  check(!(await S(() => !!window.__silip.playerState.ride)), 'vigan: pressed E again to get off');
  await finish('vigan', [53, 16.6, -160]);
}
