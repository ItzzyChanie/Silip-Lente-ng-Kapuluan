/** World tests 5–8: Mayon, Underground River, Boracay, Manila (+ the ending). */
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
  tpG,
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
} from '../lib/worldHarness.mjs';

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
const pickPoster = async (id, label) => {
  const [x, y, z] = await S((id) => window.__silip.currentLevel().posters.find((q) => q.id === id).position, id);
  await tp([x - 1.6, y - 1.85 + 0.3, z], -Math.PI / 2, -0.05);
  await tap('KeyE');
  await sleep(900);
  check((await S(() => window.__silip.photoUI.getState().mode)) === 'hold', `${label}`);
};

export async function mayon() {
  await start('mayon');
  await shot('mayon-start');
  // The lahar sweeps you back to safe ground.
  await tp([12, -2.6, 80], 0, 0, 1800);
  let p = await pos();
  check(p.y > -1, `mayon: wading into the lahar sends you back to safe ground (${JSON.stringify(p)})`);
  // Gap 1: the bridge over the lahar channel.
  await pickPoster('mayon-tulay', 'mayon: picked up the old photo of the bridge');
  await toGapView('tulay');
  await place();
  await sleep(600);
  check(await flagOn('gap:tulay'), 'mayon: lahar bridge restored (gap 1, snap)');
  await S(() => (window.__silip.playerState.pitch = 0));
  await walkUntil(() => window.__silip.playerState.position.z < 64, 14000);
  p = await pos();
  check(p.z < 66 && p.y > -0.5, `mayon: crossed the lahar channel on the bridge (${JSON.stringify(p)})`);
  // Side: Mang Tonyo's livestock. Photograph the restored bridge from its south end, place the copy
  // from the same spot at the farm crossing, walk over it, and Dodong leads the herd across.
  const room = () => S(() => { const ui = window.__silip.photoUI.getState(); window.__silip.photoUI.setState({ film: Math.max(ui.film, 8), slots: ui.slots.slice(-2), selected: null, mode: 'idle' }); });
  const npcPos = (id) => S((id) => window.__silip.currentLevel().npcs.find((x) => x.id === id).pos, id);
  const talkTo = async (id, dz = 2.2) => {
    const q = await npcPos(id);
    await S(([[x, y, z], dz]) => { const g = window.__silip; g.teleportPlayer({ x, y: y + 0.3, z: z + dz }, dz > 0 ? 0 : Math.PI); g.playerState.pitch = -0.1; }, [q, dz]);
    await sleep(800);
    await talkThrough();
    await sleep(400);
  };
  await room();
  const V1 = await S(() => window.__silip.currentLevel().gaps.find((x) => x.id === 'tulay').view);
  const FZ = await S(() => window.__silip.currentLevel().missions.find((m) => m.id === 'hayop').objectives.find((x) => x.id === 'tulay').zone.pos);
  await tpG(V1.pos[0], V1.pos[2], 0, V1.pitch);
  await snap();
  await tpG(FZ[0], V1.pos[2] - 3, 0, V1.pitch);
  await selectByTag('bridge');
  await place();
  await sleep(700);
  check(await objDone('hayop', 'tulay'), 'mayon: copied the restored bridge onto the farm crossing (side)');
  await shot('mayon-farm-bridge');
  await S(() => (window.__silip.playerState.pitch = 0));
  await walkUntil(() => window.__silip.playerState.position.z < 62, 14000);
  p = await pos();
  check(p.z < 64 && p.y > -0.5, `mayon: walked over the copied bridge to the pasture (${JSON.stringify(p)})`);
  await talkTo('dodong');
  check(await objDone('hayop', 'dala'), 'mayon: Dodong leads the livestock to the crossing');
  await tpG(FZ[0] + 16, FZ[2] + 16, 0.97, -0.12);
  // Mid-crossing: some of the herd on the copied bridge.
  await page.waitForFunction(() => window.__silip.subjects('alaga').some(([x, y, z]) => z > 68 && z < 86 && y > 0.5), null, { timeout: 40000, polling: 200 }).catch(() => {});
  const mid = await S(() => window.__silip.subjects('alaga'));
  check(mid.some(([, y, z]) => z > 68 && z < 86 && y > 0.5), `mayon: the herd walks over the copied bridge (${JSON.stringify(mid)})`);
  await shot('mayon-herd-bridge');
  await page.waitForFunction(() => { const a = window.__silip.subjects('alaga'); return a.length > 0 && a.every(([, , z]) => z > 88); }, null, { timeout: 60000, polling: 300 }).catch(() => {});
  const herd = await S(() => window.__silip.subjects('alaga'));
  check(herd.length > 0 && herd.every(([, , z]) => z > 88), `mayon: all ${herd.length} animals crossed to the corral side (${JSON.stringify(herd)})`);
  await shot('mayon-herd-corral');
  await talkTo('tonyo');
  check(await objDone('hayop', 'ligtas'), 'mayon: the livestock reached the corral, Mang Tonyo thanked you (side done)');
  // Challenges in the barrio: the sili ice cream stall and the carabao with its kariton.
  await room();
  await tpG(53, 119.6, Math.PI, 0.05);
  await snap();
  check(await objDone('sili', 's'), 'mayon: Anghang ng Bicol challenge (sili ice cream stall)');
  await tpG(62, 114.5, Math.PI, 0);
  await snap();
  check(await objDone('kariton', 'k'), 'mayon: Kalabaw at Kariton challenge');
  // Gap 2: the road the lava buried.
  await pickPoster('mayon-kalsada', 'mayon: picked up the postcard of the road');
  await toGapView('kalsada');
  await place();
  await sleep(600);
  check(await flagOn('gap:kalsada'), 'mayon: road over the lava restored (gap 2, snap)');
  await S(() => (window.__silip.playerState.pitch = 0));
  await walkUntil(() => window.__silip.playerState.position.z < 8, 14000);
  p = await pos();
  check(p.z < 10 && p.y > -0.5, `mayon: walked the road across the lava (${JSON.stringify(p)})`);
  await shot('mayon-road');
  // Cagsawa: snapping the belfry without asking fogs the lens (the punso is in frame).
  await tpG(4, -2, -0.98, 0.1);
  const film0 = await S(() => window.__silip.photoUI.getState().film);
  await trySnap();
  const fog = await S(() => window.__silip.photoUI.getState().fogUntil - performance.now());
  check(fog > 25000 && (await S(() => window.__silip.photoUI.getState().film)) === film0 && (await flagOn('nuno_angry')), `mayon: the Nuno got angry: lens fogged ${Math.round(fog / 1000)}s, no film used`);
  await S(() => window.__silip.photoUI.setState({ fogUntil: 0 }));
  const punso = await S(() => window.__silip.currentLevel().nuno.pos);
  await tpG(punso[0] - 2.4, punso[2], -Math.PI / 2, 0);
  await tap('KeyE');
  await sleep(600);
  check(await objDone('main', 'nuno'), 'mayon: "Tabi-tabi po!" (the Nuno gave permission)');
  await tpG(4, -2, -0.98, 0.1);
  await snap();
  check(await objDone('main', 'cagsawa'), 'mayon: photographed the Cagsawa belfry');
  await shot('mayon-cagsawa');
  // Side: Nonoy's dog at the ruins.
  await tpG(40, -15, 0, 0);
  await sleep(600);
  check(await objDone('aso', 'hanap'), 'mayon: found Bantay at the ruins (side)');
  // Gap 3: the church stairway.
  await pickPoster('mayon-hagdan', 'mayon: picked up the old photo of the stairway');
  await toGapView('hagdan', 0, 0.02);
  await place();
  await sleep(600);
  check(await flagOn('gap:hagdan'), 'mayon: church stairway restored (gap 3, snap)');
  await S(() => { const g = window.__silip; const v = g.currentLevel().gaps.find((x) => x.id === 'hagdan').view; g.teleportPlayer({ x: 0, y: v.pos[1] - g.playerState.eyeHeight + 0.25, z: v.pos[2] }, 0); g.playerState.pitch = 0; });
  await sleep(600);
  await walkUntil(() => window.__silip.playerState.position.y > 17.6, 30000);
  p = await pos();
  check(p.y > 17.6, `mayon: climbed the stairway to the church (${JSON.stringify(p)})`);
  // Lola Iska gets the photo; Nonoy hears about Bantay.
  const npc = (id) => S((id) => { const n = window.__silip.currentLevel().npcs.find((x) => x.id === id); return n.pos; }, id);
  for (const [id, label] of [['iska', 'main'], ['nonoy', 'aso']]) {
    const q = await npc(id);
    await S(([x, y, z]) => { const g = window.__silip; g.teleportPlayer({ x, y: y + 0.3, z: z + 2.2 }, 0); g.playerState.pitch = -0.1; }, q);
    await sleep(800);
    if (label === 'main') await selectByTag('cagsawa_ruins');
    await talkThrough();
    await sleep(400);
    if (label === 'aso') { await talkThrough(); await sleep(400); }
  }
  check(await objDone('main', 'lola'), 'mayon: gave Lola Iska the photo of Cagsawa');
  check(await objDone('aso', 'balita'), 'mayon: told Nonoy that Bantay is safe (side done)');
  await shot('mayon-church');
  // Side: Lola's album. Mayon right behind the Cagsawa belfry at sunset (the Orasan brings the afternoon back).
  await room();
  const oras = await S(() => window.__silip.currentLevel().orasan);
  for (let k = 0; k < 4 && (await S(() => window.__silip.time.getState().period)) !== 'hapon'; k++) {
    await S(([x, y, z]) => window.__silip.teleportPlayer({ x: x + 1.6, y: y + 0.3, z }, Math.PI / 2), oras);
    await sleep(600);
    await tap('KeyE');
    await sleep(1200);
  }
  check((await S(() => window.__silip.time.getState().period)) === 'hapon', 'mayon: the Orasan brought back the afternoon');
  await tpG(40, 4, 0, 0.32);
  await sleep(800);
  // (Right after the Orasan's period change the camera can miss one raise: try once more.)
  await snap().catch(async () => {
    await sleep(1500);
    await snap();
  });
  check(await objDone('album', 'kuha'), 'mayon: photographed Mayon behind the Cagsawa belfry at sunset');
  await shot('mayon-album');
  const iska = await npcPos('iska');
  await S(([x, y, z]) => { const g = window.__silip; g.teleportPlayer({ x, y: y + 0.3, z: z + 2.2 }, 0); g.playerState.pitch = -0.1; }, iska);
  await sleep(800);
  await selectByTag('mayon_cagsawa_sunset');
  await talkThrough();
  await sleep(400);
  check(await objDone('album', 'bigay'), "mayon: gave Lola Iska the sunset photo for her album (side done)");
  // Challenge: Mayon from the observatory on Burol Tanawan. The hill is walkable straight up (the trail spirals round it).
  await tpG(-96, -56, 0, 0);
  await walkUntil(() => window.__silip.playerState.position.z < -86, 60000);
  p = await pos();
  check(p.z < -85 && p.y > 20.8, `mayon: walked up Burol Tanawan to the observatory (${JSON.stringify(p)})`);
  await tpG(-95, -103, -0.17, 0.3);
  await snap();
  check(await objDone('tanaw', 't'), 'mayon: Tanaw-Mayon challenge (from the observatory)');
  await shot('mayon-tanawan');
  const goal = await S(() => window.__silip.currentLevel().goal.pos);
  await finish('mayon', [goal[0], goal[1] + 0.3, goal[2] + 0.5]);
}

export async function underground() {
  await start('underground');
  check((await S(() => window.__silip.photoUI.getState().lens)) === 'flash', 'underground: Flash lens unlocked and equipped');
  await shot('underground-start');
  // The river mouth's current sweeps swimmers back.
  await tp([-30, -0.9, 130], 0, 0, 1800);
  let p = await pos();
  check(p.y > 0 && (p.z < 121 || p.z > 140), `underground: the strong current sends you back to safe ground (${JSON.stringify(p)})`);
  // Gap 1: the Sabang pier.
  await pickPoster('ug-pier', 'underground: picked up the old photo of the pier');
  await toGapView('pier');
  await place();
  await sleep(600);
  check(await flagOn('gap:pier'), 'underground: Sabang pier restored (gap 1, snap)');
  await S(() => (window.__silip.playerState.pitch = 0));
  await walkUntil(() => window.__silip.playerState.position.z < 117, 12000);
  p = await pos();
  check(p.z < 118 && p.y > 0.5, `underground: crossed the river mouth on the pier (${JSON.stringify(p)})`);
  // Gap 2: the mangrove boardwalk up to the karst shelf.
  await pickPoster('ug-boardwalk', 'underground: picked up the postcard of the boardwalk');
  await toGapView('boardwalk');
  await place();
  await sleep(600);
  check(await flagOn('gap:boardwalk'), 'underground: mangrove boardwalk restored (gap 2, snap)');
  await S(() => (window.__silip.playerState.pitch = 0));
  await walkUntil(() => window.__silip.playerState.position.z < 90, 16000);
  p = await pos();
  check(p.z < 91 && p.y > 4, `underground: climbed the boardwalk stairs onto the jungle shelf (${JSON.stringify(p)})`);
  // The mangrove swamp is swimmable (no respawn).
  await tp([-40, 0.2, 102], 0, 0, 1800);
  p = await pos();
  check(Math.abs(p.z - 102) < 3 && p.y > -1.5 && p.y < 1, `underground: the mangrove swamp is swimmable (${JSON.stringify(p)})`);
  // Side: Ang Pilyong Unggoy. Take Ranger Joy's hornbill photo, the macaque snatches it on the trail,
  // a banana photo at the foot of its rock lures it down, it drops the photo, give it back to Joy.
  const room = () => S(() => { const ui = window.__silip.photoUI.getState(); window.__silip.photoUI.setState({ film: Math.max(ui.film, 8), slots: ui.slots.slice(-2), selected: null, mode: 'idle' }); });
  const hasTag = (t) => S((t) => window.__silip.photoUI.getState().slots.some((m) => m.tags.includes(t)), t);
  await room();
  await pickPoster('ug-joy', "underground: picked up Ranger Joy's hornbill photo");
  await sleep(800);
  check(await hasTag('larawan_ni_joy'), "underground: Joy's photo is in the roll");
  await tpG(0, 60, 0, 0);
  await sleep(800);
  check((await flagOn('ninakaw')) && !(await hasTag('larawan_ni_joy')), 'underground: the macaque snatched the photo on the trail');
  await tpG(20, 78, Math.PI, 0.05);
  await snap();
  await tpG(-12, 71, 0, -0.05);
  await selectByTag('banana');
  await place();
  await sleep(900);
  check((await objDone('pilyo', 'saging')) && (await flagOn('unggoy_bumaba')), 'underground: a banana photo lured Pilyo down from his rock');
  await shot('underground-pilyo');
  const drop = await S(() => window.__silip.currentLevel().posters.find((q) => q.id === 'ug-joy-drop').position);
  await tp([drop[0] + 1.6, drop[1] - 0.6 + 0.3, drop[2]], Math.PI / 2, -0.2);
  await tap('KeyE');
  await sleep(900);
  check(await hasTag('larawan_ni_joy'), 'underground: picked up the photo Pilyo dropped');
  const joy = await S(() => window.__silip.currentLevel().npcs.find((n) => n.id === 'joy').pos);
  await S(([x, y, z]) => { const g = window.__silip; g.teleportPlayer({ x: x + 2.2, y: y + 0.3, z }, Math.PI / 2); g.playerState.pitch = -0.1; }, joy);
  await sleep(800);
  await selectByTag('larawan_ni_joy');
  await talkThrough();
  await sleep(400);
  check(await objDone('pilyo', 'bigay'), 'underground: gave the photo back to Ranger Joy (side done)');
  // Challenges: a hornbill over the canopy, the bangkas on Sabang beach.
  await room();
  const bird = await S(() => window.__silip.subjects('hornbill')[0]);
  if (bird) {
    await S(([bx, by, bz]) => { const g = window.__silip; const P = g.playerState.position; g.teleportPlayer({ x: bx, y: g.groundAt(bx, bz + 14) + 0.3, z: bz + 14 }, 0); }, bird);
    await sleep(500);
    await S(() => { const g = window.__silip; const b = g.subjects('hornbill')[0]; const P = g.playerState.position; g.playerState.yaw = Math.atan2(-(b[0] - P.x), -(b[2] - P.z)); g.playerState.pitch = Math.atan2(b[1] - P.y - 1.6, Math.hypot(b[0] - P.x, b[2] - P.z)); });
    await snap();
  }
  check(await objDone('kalaw', 'k'), `underground: Kalaw challenge (hornbill) ${JSON.stringify(bird)}`);
  await tpG(58, 160, -Math.PI / 2, -0.05);
  await snap();
  check(await objDone('dalampasigan', 'd'), 'underground: Dalampasigan ng Sabang challenge (bangkas on the beach)');
  // From the dock, the first two rock formations show just inside the cave mouth (1 of 3 for the challenge).
  await tpG(0, 44, 0, 0.02);
  await snap();
  // The lagoon: a daylight Flash photo, then Mang Islaw's bangka.
  await tpG(0, 50, 0, 1.0);
  await snap();
  await tp([0, 0.5, 39.3], 0, 0);
  await tap('KeyE');
  await sleep(1500);
  check(await objDone('main', 'board'), "underground: boarded Mang Islaw's bangka");
  await waitFor(() => window.__silip.playerState.position.z < 12.5, null, 25000);
  await sleep(1500);
  const stopped = (await pos()).z;
  await sleep(1000);
  check(Math.abs((await pos()).z - stopped) < 0.05 && !(await flagOn('lit_river')), `underground: the bangka waits at the dark stretch (z=${stopped})`);
  check(await S(() => document.body.innerText.includes('Bumaba sa sasakyan')), 'underground: E-to-exit prompt appears while riding');
  await tap('KeyE');
  check(!(await S(() => !!window.__silip.playerState.ride)), 'underground: pressed E to get off the bangka');
  await tap('KeyE');
  check(!!(await S(() => window.__silip.playerState.ride)), 'underground: pressed E to board the bangka again');
  await look(0, 0);
  await sleep(300);
  await selectLast();
  await place();
  await sleep(800);
  check(await objDone('main', 'light'), 'underground: the Flash photo lit the river and the bangka goes on');
  await shot('underground-river');
  await waitFor(() => window.__silip.levelFlags.getState().flags.includes('ride_done'), null, 60000);
  await sleep(1000);
  check(await objDone('main', 'arrive'), `underground: arrived in the balete chamber (${JSON.stringify(await pos())})`);
  // Gap 3: the footbridge over the fissure.
  await pickPoster('ug-tulay', 'underground: picked up the old photo of the cave footbridge');
  await toGapView('tulay', 0.2, 0.03);
  await place();
  await sleep(600);
  check(await flagOn('gap:tulay'), 'underground: cave footbridge restored (gap 3, snap)');
  await S(() => (window.__silip.playerState.pitch = 0));
  await walkUntil(() => window.__silip.playerState.position.z < -86, 8000);
  p = await pos();
  check(p.z < -85 && p.y > -0.3, `underground: crossed the fissure on the footbridge (${JSON.stringify(p)})`);
  await tp([5.5, 0.3, -88.5], -0.64, 0);
  await talkThrough();
  check(await objDone('main', 'talk'), 'underground: talked to the Kapre');
  await tp([-12, 0.3, -92], 0, 1.0);
  await snap(); // Flash photo in the sunbeam
  await tp([-19.4, 0.3, -86], Math.PI / 2, 0);
  await selectLast();
  await place();
  await sleep(1200);
  await shot('underground-diwata');
  await walk(5200);
  const gp = await pos();
  check(gp.x < -38 && gp.y > -0.2, `underground: crossed the pool on the Diwata stones (${JSON.stringify(gp)})`);
  // Side: Ang Silid ng Katedral. Two daylight Flash photos from the sunbeam light the Diwata stones
  // across the 30 m chasm in two steps (one light reaches ~13 m).
  await room();
  for (let i = 0; i < 2; i++) {
    await tp([-12, 0.3, -92], 0, 1.0);
    await snap();
  }
  await tp([-62.5, 0.3, -84], Math.PI / 2, 0);
  await sleep(700);
  check(await objDone('katedral', 'pasok'), 'underground: entered the dark Silid ng Katedral');
  await tp([-64.3, 0.3, -84], Math.PI / 2, 0);
  await selectLast();
  await place();
  await sleep(1300);
  await walkUntil(() => window.__silip.playerState.position.x < -81.2, 9000);
  p = await pos();
  check(p.x < -80.5 && p.y > -0.3, `underground: walked out on the first lit Diwata stones (${JSON.stringify(p)})`);
  await shot('underground-katedral-1');
  await S(() => window.__silip.photoUI.setState({ selected: null, mode: 'idle' }));
  await selectLast();
  await place();
  await sleep(1300);
  await walkUntil(() => window.__silip.playerState.position.x < -99, 9000);
  p = await pos();
  check((await objDone('katedral', 'tawid')) && p.y > -0.3, `underground: crossed the chasm to the Katedral (${JSON.stringify(p)})`);
  await shot('underground-katedral-2');
  await lens('standard');
  await tp([-97.6, 0.3, -84], Math.PI / 2, 0.25);
  await snap();
  check(await objDone('katedral', 'kuha'), 'underground: photographed the Katedral (side done)');
  await tp([-97.6, 0.3, -78], Math.PI / 2 + 0.6, 0.15);
  await snap();
  check(await objDone('pormasyon', 'p'), 'underground: Mga Hugis sa Bato challenge (3 formations)');
  await tp([-45, 0.3, -86], 0, 0);
  await room();
  await lens('standard');
  await tp([-41, 0.3, -84], Math.PI / 2, -0.15);
  await snap();
  await tp([-39, 0.3, -86], -Math.PI / 2, 0);
  await walk(5200);
  check((await pos()).x > -20, `underground: walked back over the stones (${JSON.stringify(await pos())})`);
  await selectByTag('fireflies');
  await tp([5.5, 0.3, -88.5], -0.64, 0);
  await talkThrough();
  check(await objDone('main', 'gift'), 'underground: showed the Kapre the fireflies photo');
  check(await S(() => !window.__silip.world.pieces.some((p) => p.tags.includes('kapre_roots'))), 'underground: the Kapre pulled back the roots');
  await S(() => window.__silip.photoUI.setState({ selected: null, mode: 'idle' }));
  await tp([0, 0.3, -100], 0, 0);
  await walk(2500);
  check((await pos()).z < -106, `underground: walked through the opened passage (${JSON.stringify(await pos())})`);
  await finish('underground', [0, 0.4, -116]);
}

export async function boracay() {
  await start('boracay');
  check((await S(() => window.__silip.photoUI.getState().lens)) === 'mirror', 'boracay: Salamin lens unlocked and equipped');
  await shot('boracay-start');
  await tp([0, 0.3, 0], 0, 0, 1500);
  check((await pos()).z > 30, `boracay: the sandbar is under deep water at high tide (sent back to z=${(await pos()).z})`);
  // Gap 1: the resort's cliff deck around the ridge.
  await pickPoster('bora-deck', 'boracay: picked up the old photo of the resort deck');
  await toGapView('deck');
  await place();
  await sleep(600);
  check(await flagOn('gap:deck'), 'boracay: resort deck restored (gap 1, snap)');
  await S(() => (window.__silip.playerState.pitch = 0));
  await walkUntil(() => window.__silip.playerState.position.x < 26, 14000);
  let p = await pos();
  check(p.x < 27 && p.y > 1.8, `boracay: walked the deck around the ridge (${JSON.stringify(p)})`);
  // The sunset postcard brings the low tide.
  await tp([-14, 0.3, 31.8], 0, -0.05);
  await tap('KeyE');
  await sleep(800);
  await tp([0, 0.3, 14], 0, -0.1);
  await place();
  await sleep(800);
  check((await objDone('main', 'tide')) && (await S(() => window.__silip.game.getState().lightPreset)) === 'sunset', 'boracay: the sunset postcard brought the sunset and the low tide');
  await shot('boracay-sunset');
  // Gap 2: the stone path's washed-out middle.
  const pp = await S(() => window.__silip.currentLevel().posters.find((q) => q.id === 'bora-landas').position);
  await tp([pp[0], pp[1] - 1.75 + 0.3, pp[2] - 1.7], Math.PI, -0.05);
  await tap('KeyE');
  await sleep(900);
  check((await S(() => window.__silip.photoUI.getState().mode)) === 'hold', "boracay: picked up the old photo of the path to Willy's Rock");
  await toGapView('landas');
  await place();
  await sleep(600);
  check(await flagOn('gap:landas'), "boracay: path to Willy's Rock restored (gap 2, snap)");
  // The tower's stairs (photographed straight from the front).
  await lens('standard');
  await tp([0.5, 0.3, 33], 0, 0);
  await snap();
  await tp([0, 0.3, 8], 0, 0);
  await walkUntil(() => window.__silip.playerState.position.z < -18);
  check(await objDone('main', 'cross'), `boracay: crossed the sandbar and the stone path at low tide (${JSON.stringify(await pos())})`);
  // Unmirrored, the stairs climb toward the wrong side...
  await tp([5, 0.0, -16], 0, 0);
  await selectByTag('stairs');
  await place();
  await tp([9.0, 0.0, -29], Math.PI / 2, 0);
  await walk(2500);
  await look(0, 0);
  await walk(1500);
  check(!(await objDone('main', 'climb')), `boracay: unmirrored stairs don't reach the notch (${JSON.stringify(await pos())})`);
  await tp([5, 0.0, -16], 0, 0);
  await tap('KeyR');
  await sleep(900);
  // ...mirrored (Salamin lens), they climb right into it.
  await lens('mirror');
  await tp([5, 0.0, -16], 0, 0);
  await selectByTag('stairs');
  await place();
  await tp([-0.8, 0.0, -29], -Math.PI / 2, 0);
  await walkUntil(() => window.__silip.playerState.position.x > 6.2);
  await look(0, 0);
  await walkUntil(() => window.__silip.playerState.position.z < -33, 3000);
  p = await pos();
  check(p.y > 5.5 && (await objDone('main', 'climb')), `boracay: mirrored stairs lead up into the notch (${JSON.stringify(p)})`);
  await shot('boracay-islet');
  // The trail's old photo, kept up on the rock.
  await tp([8, 6.4, -40.7], 0, -0.05);
  await tap('KeyE');
  await sleep(900);
  check((await S(() => window.__silip.photoUI.getState().mode)) === 'hold', "boracay: picked up the trail's old photo on Willy's Rock");
  // Side: Lolo Ben's paraw.
  await lens('standard');
  await tpG(-36, 22, 0, -0.2);
  await snap();
  check(await objDone('paraw', 'kuha'), 'boracay: photographed a paraw (side)');
  await selectByTag('paraw');
  const ben = await S(() => window.__silip.currentLevel().npcs.find((n) => n.id === 'ben').pos);
  await tp([ben[0] - 2.2, ben[1] + 0.3, ben[2]], -Math.PI / 2, -0.1);
  await talkThrough();
  check(await objDone('paraw', 'bigay'), 'boracay: showed Lolo Ben the paraw photo (side done)');
  // Keep the trail's old photo in the roll while making room for the side quests' photos.
  const roomKeep = (t) => S((t) => { const ui = window.__silip.photoUI.getState(); const keep = ui.slots.filter((m, i) => m.tags.includes(t) || i === ui.slots.length - 1); window.__silip.photoUI.setState({ film: Math.max(ui.film, 8), slots: keep, selected: null, mode: 'idle' }); }, t);
  // Side: Mga Bituin sa Dagat. At low tide the tide pools are dry: photograph three starfish.
  await roomKeep('trail');
  for (const [x, z] of [[-126, 10.2], [-112, 10.6], [-98, 10]]) {
    await tpG(x, z + 2.4, 0, -0.75);
    await sleep(500);
    await snap();
    await roomKeep('trail');
  }
  p = await pos();
  check((await objDone('bituin', 'kuha')) && p.z < 14, `boracay: stood in the dry tide pools at low tide and photographed three starfish (side done) (${JSON.stringify(p)})`);
  // Side: Paraw sa Takipsilim. A sailing paraw at sunset (Lola's Orasan brings the afternoon back).
  const oras = await S(() => window.__silip.currentLevel().orasan);
  for (let k = 0; k < 4 && (await S(() => window.__silip.time.getState().period)) !== 'hapon'; k++) {
    await S(([x, y, z]) => window.__silip.teleportPlayer({ x: x + 1.6, y: y + 0.3, z }, Math.PI / 2), oras);
    await sleep(600);
    await tap('KeyE');
    await sleep(1200);
  }
  check((await S(() => window.__silip.time.getState().period)) === 'hapon', "boracay: it's the afternoon (sunset)");
  await tpG(-60, 16, 0, 0);
  await sleep(400);
  await S(() => {
    const g = window.__silip;
    const P = g.playerState.position;
    const boats = g.subjects('sailboat').sort((a, b) => Math.hypot(a[0] - P.x, a[2] - P.z) - Math.hypot(b[0] - P.x, b[2] - P.z));
    const b = boats[0];
    g.playerState.yaw = Math.atan2(-(b[0] - P.x), -(b[2] - P.z));
    g.playerState.pitch = Math.atan2(b[1] - P.y - 1.6, Math.hypot(b[0] - P.x, b[2] - P.z));
  });
  await snap();
  check(await objDone('takipsilim', 'kuha'), 'boracay: photographed a sailing paraw at sunset');
  await shot('boracay-paraw-sunset');
  await selectByTag('paraw_takipsilim');
  await tp([ben[0] - 2.2, ben[1] + 0.3, ben[2]], -Math.PI / 2, -0.1);
  await talkThrough();
  check(await objDone('takipsilim', 'bigay'), 'boracay: showed Lolo Ben the sunset paraw (side done)');
  // Challenges: the market alley's lights, the quiet shell beach.
  await roomKeep('trail');
  await tpG(-8, 66, Math.PI, 0.1);
  await snap();
  check(await objDone('merkado', 'm'), 'boracay: Ilaw ng Plaza Bilihan challenge');
  await roomKeep('trail');
  await tpG(-76, 22, Math.PI / 2, -0.05);
  await snap();
  check(await objDone('pukaKuha', 'p'), 'boracay: Tahimik na Puka challenge');
  await roomKeep('trail');
  // Gap 3: the trail's gully bridge.
  await selectByTag('trail');
  await toGapView('trail');
  await place();
  await sleep(600);
  check(await flagOn('gap:trail'), 'boracay: trail bridge restored (gap 3, snap)');
  await S(() => (window.__silip.playerState.pitch = 0));
  await walkUntil(() => window.__silip.playerState.position.y > 17.5, 20000);
  p = await pos();
  check(p.y > 17.5, `boracay: climbed the trail over the gully to the hilltop (${JSON.stringify(p)})`);
  const vp = await S(() => window.__silip.currentLevel().missions[0].objectives.find((o) => o.id === 'view').zone.pos);
  await tp([vp[0], vp[1] + 0.2, vp[2]], 0, 0, 1000);
  check(await objDone('main', 'view'), 'boracay: reached the viewpoint');
  const goal = await S(() => window.__silip.currentLevel().goal.pos);
  await finish('boracay', [goal[0], goal[1] + 0.3, goal[2] + 0.5]);
}

export async function manila() {
  await start('manila');
  check((await S(() => window.__silip.photoUI.getState().lens)) === 'double', 'manila: Double Exposure lens unlocked and equipped');
  await shot('manila-start');
  await lens('standard');
  const poster = (id) => S((id) => window.__silip.currentLevel().posters.find((q) => q.id === id).position, id);
  const beaconAt = (placeId) => S(async (id) => {
    const { objectiveTarget } = await import('/src/game/guidance.ts');
    const level = window.__silip.currentLevel();
    const objective = level.missions.find((m) => m.id === 'main').objectives.find((o) => o.id === 'spirit');
    const target = objectiveTarget(level, objective);
    const place = level.places.find((p) => p.id === id);
    return !!target && !!place && target.name === place.name && target.pos.distanceTo(new window.__silip.THREE.Vector3(...place.pos)) < 0.01;
  }, placeId);
  // Gap 1: the Pasig Esplanade.
  let pp = await poster('mnl-esplanade');
  await tp([pp[0], pp[1] - 1.75 + 0.3, pp[2] - 1.7], Math.PI, -0.05);
  await tap('KeyE');
  await sleep(900);
  check((await S(() => window.__silip.photoUI.getState().mode)) === 'hold', 'manila: picked up the old photo of the Esplanade');
  await toGapView('esplanade');
  await place();
  await sleep(600);
  check(await flagOn('gap:esplanade'), 'manila: Pasig Esplanade restored (gap 1, snap)');
  await S(() => (window.__silip.playerState.pitch = 0));
  await walkUntil(() => window.__silip.playerState.position.x > -44, 12000);
  let p = await pos();
  check(p.x > -46 && p.y > -2.6, `manila: walked the Esplanade past the restored section (${JSON.stringify(p)})`);
  await tp([-19, -2.1, 53], -Math.PI / 2, 0);
  await walkUntil(() => window.__silip.playerState.position.y > -0.2 && window.__silip.playerState.position.x > -11.5, 8000);
  p = await pos();
  check(p.y > -0.2, `manila: climbed the Esplanade stairs up to the street (${JSON.stringify(p)})`);
  // Jones Bridge's postcard at the terminal, then Mang Kanor's jeep.
  pp = await poster('mnl-jones');
  await tp([pp[0] - 1.6, 0.3, pp[2]], -Math.PI / 2, -0.05);
  await tap('KeyE');
  await sleep(900);
  check((await S(() => window.__silip.photoUI.getState().mode)) === 'hold', 'manila: picked up the postcard of Jones Bridge');
  await S(() => window.__silip.photoUI.setState({ selected: null, mode: 'idle' }));
  await tp([0.5, 0.3, 78], 0, 0);
  await tap('KeyE');
  await sleep(1500);
  check(await objDone('main', 'board'), "manila: boarded Mang Kanor's jeepney");
  await waitFor(() => window.__silip.playerState.position.z < 33, null, 20000);
  await sleep(1500);
  await look(0, -0.2);
  await selectByTag('jones_bridge');
  await place();
  await sleep(1000);
  check((await objDone('main', 'bridge')) && (await flagOn('gap:jones')), 'manila: placed the Jones Bridge postcard from the jeep (gap 2, snap) and the jeep rolls on');
  check(await S(() => document.body.innerText.includes('Bumaba sa sasakyan')), 'manila: E-to-exit prompt appears while riding');
  await tap('KeyE');
  check(!(await S(() => !!window.__silip.playerState.ride)), 'manila: pressed E to get off Mang Kanor\'s jeep');
  await tap('KeyE');
  check(!!(await S(() => window.__silip.playerState.ride)), 'manila: pressed E to board Mang Kanor\'s jeep again');
  await shot('manila-bridge');
  // The rush: along the river, down Luneta, along Kalaw, then north on Taft to the stalled traffic.
  await waitFor(() => { const q = window.__silip.playerState.position; return q.x > 45 && q.z > -197 && q.z < -150; }, null, 180000);
  await sleep(2500);
  await look(Math.PI, 1.25); // nothing but sky (the jeep faces north)
  await snap();
  await look(Math.PI, 0);
  await selectLast();
  await place();
  await sleep(1000);
  check(await objDone('main', 'clear'), 'manila: a sky photo carved the barricade away');
  await waitFor(() => window.__silip.levelFlags.getState().flags.includes('ride_done'), null, 60000);
  await sleep(800);
  check(await objDone('main', 'arrive'), `manila: arrived at Plaza Liwanag (${JSON.stringify(await pos())})`);
  // Side: the light-rail segment.
  pp = await poster('mnl-lrt');
  await tp([pp[0] + 1.6, pp[1] - 1.75 + 0.3, pp[2]], Math.PI / 2, -0.05);
  await tap('KeyE');
  await sleep(900);
  check((await S(() => window.__silip.photoUI.getState().mode)) === 'hold', 'manila: picked up the light-rail photo');
  await toGapView('lrt', 0.2, 0.02);
  await place();
  await sleep(600);
  check(await objDone('tren', 'riles'), 'manila: light-rail segment restored (side gap, snap)');
  // Gap 3: the museum's entrance staircase.
  pp = await poster('mnl-museo');
  await tp([pp[0], 0.3, pp[2] + 1.7], 0, -0.05);
  await tap('KeyE');
  await sleep(900);
  check((await S(() => window.__silip.photoUI.getState().mode)) === 'hold', 'manila: picked up the old photo of the museum stairs');
  await toGapView('museo');
  await place();
  await sleep(600);
  check(await flagOn('gap:museo'), 'manila: museum staircase restored (gap 3, snap)');
  await S(() => (window.__silip.playerState.pitch = 0));
  await walkUntil(() => window.__silip.playerState.position.y > 4.9, 10000);
  p = await pos();
  check(p.y > 4.9, `manila: climbed the museum stairs to the entrance (${JSON.stringify(p)})`);
  check(await beaconAt('poster_arko'), "manila: spirit beacon points to Lola's Arko photo stand first");
  pp = await poster('lola-arko');
  await tp([pp[0], pp[1] - 1.75 + 0.3, pp[2] + 1.7], 0, -0.05);
  await tap('KeyE');
  await sleep(1000);
  // Regression: posters used to vanish when a poster level followed another (Boracay → Manila).
  const gotLola = await S(() => window.__silip.photoUI.getState().slots.some((m) => m.source === 'lola'));
  check(gotLola, "manila: picked up Lola's photo of the Arko");
  if (!gotLola) throw new Error("Lola's photo missing");
  check(await beaconAt('parol'), 'manila: spirit beacon moves to the Higanteng Parol after collecting Lola’s photo');
  await S(() => window.__silip.photoUI.setState({ selected: null, mode: 'idle' }));
  await tp([-14, 0.3, -122], 0, 0.25);
  await snap();
  check(await beaconAt('arko_mark'), 'manila: spirit beacon moves to the Arko placement marker after both photos are collected');
  await lens('double');
  await S(() => { const i = window.__silip.photoUI.getState().slots.findIndex((m) => m.source === 'lola'); window.__silip.photoUI.setState({ selected: i, mode: 'hold' }); });
  await sleep(500);
  await tap('Mouse0');
  await sleep(600);
  check(!!(await S(() => window.__silip.photoUI.getState().doubleFirst)), "manila: Lola's photo set as the first exposure");
  await tp([0, 0.3, -126], 0, 0.05);
  await selectByTag('parol');
  await place();
  await sleep(800);
  check(await objDone('main', 'spirit'), 'manila: Double Exposure: the Arko and the parol together freed the last spirit');
  await shot('manila-spirit');
  const goal = await S(() => window.__silip.currentLevel().goal.pos);
  await tp([goal[0], goal[1] + 0.3, goal[2]], 0, 0, 2500);
  const res = await S(() => window.__silip.game.getState().result);
  check(!!res?.ending && res.storyPage === 'manila', `manila: finale complete, ending unlocked (stars ${res?.stars})`);
  const sv = await S(() => { const s = window.__silip.save.getState(); return s.slots[s.active]; });
  check(sv.stats.campaign_done === 1 && (DIFF !== 'batikan' || sv.achievements.includes('batikan')), 'manila: campaign marked complete (Batikan unlocks the golden camera achievement)');
  await shot('manila-complete');
  await page.getByRole('button', { name: /Continue/ }).first().click();
  await sleep(1200);
  check((await S(() => window.__silip.game.getState().screen)) === 'ending', 'ending: the ending plays after the finale');
  await sleep(5500);
  await shot('ending-album');
  await page.getByRole('button', { name: 'Ituloy' }).click();
  for (let i = 0; i < 5; i++) {
    await sleep(400);
    await page.getByRole('button', { name: 'Sunod' }).click();
  }
  await sleep(800);
  await shot('ending-wakas');
  await page.getByRole('button', { name: /Bumalik sa Plaza Silip/ }).click();
  await waitFor(() => window.__silip.game.getState().levelId === 'lobby', null, 30000);
  check(true, 'ending: back to Plaza Silip after "Wakas"');
}
