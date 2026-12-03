/**
 * World 5 — Bulkang Mayon (timed escape). The volcano is erupting and the
 * barangay must reach the evacuation center: the Daraga-style church on the
 * hill. Restore the bridge the lahar swept away (gap 1) and the road to
 * Cagsawa the lava buried (gap 2), ask the Nuno sa Punso for permission
 * ("Tabi-tabi po") before photographing the Cagsawa belfry for Lola Iska, then
 * restore the middle of the church stairway (gap 3) and bring her the photo.
 * Side missions: Nonoy's dog; Mang Tonyo's livestock (copy the restored bridge
 * onto the farm crossing so the herd can cross the lahar); Lola's album (Mayon
 * behind the Cagsawa belfry at sunset). See terrain.ts / world.ts.
 */
import { NPC_OUTFITS } from '@/characters/outfits';
import { PAL, rng } from '@/art/palette';
import type { ModelBuilder } from '@/art/builder';
import type { NpcDef } from '@/characters/npcTypes';
import type { DecorDef } from '@/terrain/Decor';
import type { SceneryDef } from '@/terrain/Scenery';
import type { PosterDef } from '@/photo/posters';
import type { GapDef } from '@/game/gaps';
import type { LifeDef } from '@/life/Animals';
import type { TrafficDef } from '@/life/Traffic';
import { buildPalm } from '@/models/nature';
import { buildConcreteHouse, buildBahayKubo } from '@/models/houses';
import { buildAbaca } from '@/models/bicol';
import { buildBangka } from '@/models/vehicles';
import type { LevelDef, PlaceDef } from '../types';
import { BRIDGE, buildMayon, stageBridge, stageCauseway, stageChurchStairs } from './world';
import {
  ATV_HUT,
  CAGSAWA,
  CHURCH_HILL,
  CORRAL,
  CREEK_BRIDGE,
  CREEK_LINE,
  CREEK_Y,
  CROSSING,
  FARM,
  LAHAR_Y,
  LAVA,
  MARKET,
  PADDIES,
  PASTURE,
  PHOTO_SPOT,
  PLANTATION,
  PUNSO,
  ROAD_Z,
  SCHOOL,
  STAIRS,
  STAIRS_Z0,
  STAIR_GAP,
  TANAW,
  TOP_Y,
  mH,
  mayonTerrain,
  stepZ,
} from './terrain';

const g = (x: number, z: number, h: number): [number, number, number] => [x, mH(x, z) + h, z];
const O = NPC_OUTFITS;
const EYE = 1.62;

// ---------- Gaps ----------
const VIEW_TULAY = { pos: [CROSSING.x, CROSSING.y + EYE, CROSSING.zS + 8] as [number, number, number], yaw: 0, pitch: -0.1 };
const VIEW_KALSADA = { pos: [0, LAVA.roadY + EYE, LAVA.z1 + 8] as [number, number, number], yaw: 0, pitch: -0.12 };
const STAND = STAIR_GAP.from - 8;
const VIEW_HAGDAN = { pos: [STAIRS.x, STAIRS.footY + (STAND + 1) * STAIRS.stepH + 1.55, stepZ(STAND)] as [number, number, number], yaw: 0, pitch: 0.36 };
const poster = (x: number, z: number) => [x - 0.07, mH(x, z) + 1.85, z] as [number, number, number];
const POSTER_TULAY: PosterDef = { id: 'mayon-tulay', title: 'Lumang Larawan: Ang Tulay sa Lahar Channel', position: poster(6.5, CROSSING.zS + 7), yaw: -Math.PI / 2, stage: stageBridge, shot: VIEW_TULAY, range: 34 };
const POSTER_KALSADA: PosterDef = { id: 'mayon-kalsada', title: 'Postcard: Ang Daan papuntang Cagsawa', position: poster(6.5, LAVA.z1 + 7), yaw: -Math.PI / 2, stage: stageCauseway, shot: VIEW_KALSADA, range: 30 };
const POSTER_HAGDAN: PosterDef = { id: 'mayon-hagdan', title: 'Lumang Larawan: Ang Hagdan ng Simbahan', position: poster(STAIRS.x + 5, STAIRS_Z0 + 4), yaw: -Math.PI / 2, stage: stageChurchStairs, shot: VIEW_HAGDAN, range: 16 };

const gaps: GapDef[] = [
  { id: 'tulay', title: 'Tulay sa Lahar Channel', box: { min: [CROSSING.x - BRIDGE.w / 2, LAHAR_Y, CROSSING.zN], max: [CROSSING.x + BRIDGE.w / 2, BRIDGE.y + 0.9, CROSSING.zS] }, poster: POSTER_TULAY, view: VIEW_TULAY },
  { id: 'kalsada', title: 'Kalsada papuntang Cagsawa', box: { min: [-4, LAVA.bed, LAVA.z0], max: [4, LAVA.roadY + 0.5, LAVA.z1] }, poster: POSTER_KALSADA, view: VIEW_KALSADA },
  { id: 'hagdan', title: 'Hagdan ng Simbahan', box: { min: [STAIRS.x - STAIRS.w / 2, STAIRS.footY, stepZ(STAIR_GAP.to) - 0.21], max: [STAIRS.x + STAIRS.w / 2, STAIRS.footY + (STAIR_GAP.to + 1) * STAIRS.stepH, stepZ(STAIR_GAP.from) + 0.21] }, poster: POSTER_HAGDAN, view: VIEW_HAGDAN },
];

const FARM_MID: [number, number, number] = [FARM.x, BRIDGE.y + 0.3, (FARM.zN + FARM.zS) / 2];
const TOWER_TOP = TANAW.h + 8;

const places: PlaceDef[] = [
  { id: 'baryo', name: 'Barangay Daraga', icon: 'house', pos: g(0, 124, 7), desc: 'Dito nagsisimula ang paglikas', view: g(0, 150, 6) },
  { id: 'brgy_hall', name: 'Barangay Hall', icon: 'hall', pos: g(-14, 124, 6), minor: true },
  { id: 'daang_rizal', name: 'Daang Rizal', icon: 'terminal', pos: g(-20, ROAD_Z, 4), desc: 'Daan ng jeep at tricycle', minor: true },
  { id: 'palengke', name: 'Palengke ng Daraga', icon: 'market', pos: g((MARKET.x0 + MARKET.x1) / 2, (MARKET.z0 + MARKET.z1) / 2, 5.5), desc: 'Gulay, isda, pili at sili ice cream', view: g(MARKET.x0 - 4, MARKET.z1 + 4, 4) },
  { id: 'pili_stall', name: 'Pili ni Aling Rosa', icon: 'shop', pos: g(MARKET.x1 - 5, (MARKET.z0 + MARKET.z1) / 2 - 4, 3.2), minor: true },
  { id: 'bicol_stall', name: 'Sili Ice Cream at Laing', icon: 'shop', pos: g(MARKET.x1 - 5, (MARKET.z0 + MARKET.z1) / 2 + 4, 3.2), minor: true },
  { id: 'paaralan', name: 'Paaralang Elementarya', icon: 'school', pos: g(SCHOOL.x, SCHOOL.z, 6), minor: true },
  { id: 'palayan', name: 'Palayan', icon: 'nature', pos: g(-106, 133, 4), desc: 'Mga palayan at taniman ng sili', minor: true },
  { id: 'poster_tulay', name: 'Lumang Larawan: Tulay', icon: 'photo', pos: g(6.5, CROSSING.zS + 7, 4.2), desc: '[E] Kunin ang lumang larawan ng tulay' },
  { id: 'lahar', name: 'Lahar Channel', icon: 'water', pos: [-30, 3, 78], desc: 'Agos ng putik at bato mula sa bulkan. Huwag lumusong!', view: g(-14, 99, 5) },
  { id: 'gap_tulay', name: 'Puwang: Tulay', icon: 'slot', pos: [CROSSING.x, BRIDGE.y + 3, (CROSSING.zN + CROSSING.zS) / 2] },
  { id: 'kural', name: 'Kural ng mga Hayop', icon: 'house', pos: g(CORRAL.x, CORRAL.z, 3.5), desc: 'Evacuation ng mga alagang hayop', minor: true },
  { id: 'tawiran', name: 'Tawiran ni Mang Tonyo', icon: 'slot', pos: FARM_MID, desc: 'Tinangay ng lahar ang tulay na kawayan' },
  { id: 'pastulan', name: 'Pastulan ni Mang Tonyo', icon: 'nature', pos: g(PASTURE.x, PASTURE.z, 5), desc: 'Naiwan dito ang kalabaw at mga kambing' },
  { id: 'abaca', name: 'Taniman ng Abaca at Niyog', icon: 'nature', pos: g(PLANTATION.x - 20, PLANTATION.z, 7), desc: 'Abaca: ang hibla ng Bicol', view: g(30, 50, 3) },
  { id: 'poster_kalsada', name: 'Postcard: Kalsada', icon: 'photo', pos: g(6.5, LAVA.z1 + 7, 4.2), desc: '[E] Kunin ang postcard ng kalsada' },
  { id: 'lava', name: 'Daloy ng Lava', icon: 'star', pos: [-40, 4, (LAVA.z0 + LAVA.z1) / 2], desc: 'Mainit! Huwag tumapak.' },
  { id: 'gap_kalsada', name: 'Puwang: Kalsada', icon: 'slot', pos: [0, LAVA.roadY + 3, (LAVA.z0 + LAVA.z1) / 2] },
  { id: 'cagsawa', name: 'Cagsawa Ruins', icon: 'fort', pos: g(CAGSAWA.x, CAGSAWA.z, 19), desc: 'Ang kampanaryo ng lumang simbahan (1814)', view: g(4, -2, 4) },
  { id: 'punso', name: 'Punso ng Nuno', icon: 'nature', pos: g(PUNSO.x, PUNSO.z, 3.2), desc: 'Magsabi ng Tabi-tabi po (E) bago kunan!' },
  { id: 'photo_spot', name: 'Kuha Spot: Mayon at Cagsawa', icon: 'viewpoint', pos: g(PHOTO_SPOT.x, PHOTO_SPOT.z, 3), desc: 'Dito, nasa likod mismo ng kampanaryo ang Mayon', view: g(PHOTO_SPOT.x + 2, PHOTO_SPOT.z + 6, 2) },
  { id: 'atv', name: 'Lava Trail ATV', icon: 'terminal', pos: g(ATV_HUT.x, ATV_HUT.z, 5), desc: 'Daan ng lava rock paakyat sa Burol Tanawan', minor: true },
  { id: 'tanawan', name: 'Obserbatoryo ng Bulkan (Burol Tanawan)', icon: 'viewpoint', pos: [TANAW.x, TOWER_TOP + 4, TANAW.z], desc: 'Tanaw ang buong Mayon at ang Albay Gulf', view: g(TANAW.x + 40, TANAW.z + 46, 6), travel: [TANAW.x - 1, TANAW.h + 0.4, TANAW.z - 7] },
  { id: 'tulay_kawayan', name: 'Tulay na Kawayan', icon: 'water', pos: [CREEK_BRIDGE.x, 5, CREEK_BRIDGE.z], minor: true },
  { id: 'pili_orchard', name: 'Taniman ng Pili', icon: 'nature', pos: g(128, -110, 8), desc: 'Dito nanggagaling ang pili nuts' },
  { id: 'poster_hagdan', name: 'Lumang Larawan: Hagdan', icon: 'photo', pos: g(STAIRS.x + 5, STAIRS_Z0 + 4, 4.2), desc: '[E] Kunin ang lumang larawan ng hagdan' },
  { id: 'gap_hagdan', name: 'Puwang: Hagdan', icon: 'slot', pos: [STAIRS.x, STAIRS.footY + 10, stepZ(28)] },
  { id: 'simbahan', name: 'Simbahan sa Burol (Evacuation Center)', icon: 'church', pos: [CHURCH_HILL.x, TOP_Y + 20, CHURCH_HILL.z - 7], desc: 'Ligtas na lugar para sa lahat', view: g(20, -60, 8), travel: [CHURCH_HILL.x + 4, TOP_Y + 0.4, CHURCH_HILL.z + 12] },
];

const LOLA = { ...O.alingNena, shirt: 0xe8d8f0, hair: 0xdddddd, hairStyle: 'bun' as const };
const FARMER = { ...O.kutsero, shirt: 0x8aa04a, hat: 'salakot' as const };
const NPCS: NpcDef[] = [
  {
    id: 'celso',
    name: 'Kapitan Celso',
    outfit: { ...O.mangKanor, shirt: 0xff8a3d, hat: 'cap', hatColor: 0x2b2b30 },
    pos: g(5, 122, 0),
    yaw: -Math.PI / 2,
    routine: { kind: 'idle', emote: 'think' },
    nameTag: true,
    chatter: ['Bilisan natin! Umaagos na ang lava!', 'Sa simbahan sa burol tayo lahat!'],
    interact: { prompt: 'Kausapin si Kapitan Celso', line: 'Takbo na!', dialogue: 'celso' },
    talk: [
      { id: 'done', done: ['main:hagdan'], line: 'Nakarating ang lahat sa simbahan! Salamat, iho!', marker: null, reward: { piso: 60 } },
      { id: 'tulay', done: ['main:tulay'], line: 'Buo na ang tulay! Sunod, ang kalsada papuntang Cagsawa.', marker: null },
    ],
  },
  { id: 'tanod', name: 'Tanod Berto', outfit: { ...O.kutsero, shirt: 0x2f6fdb, hat: 'cap', hatColor: 0x2f6fdb }, pos: g(-8, LAVA.z1 + 6, 0), yaw: Math.PI, routine: { kind: 'idle' }, nameTag: true, chatter: ['Ingat! Mainit ang lava!', 'May postcard ng kalsada sa stand diyan.'] },
  {
    id: 'iska',
    name: 'Lola Iska',
    outfit: LOLA,
    pos: [CHURCH_HILL.x + 4, TOP_Y, CHURCH_HILL.z + 4],
    yaw: Math.PI,
    routine: { kind: 'idle', emote: 'think' },
    nameTag: true,
    chatter: ['Ang kampanaryo ng Cagsawa... doon kami ikinasal ng lolo mo.', 'Sana may litrato ako ng Cagsawa bago umalis.'],
    interact: { prompt: 'Kausapin si Lola Iska', line: 'Apo, ligtas ka!' },
    talk: [
      { id: 'album-done', done: ['album'], line: 'Ang Mayon sa likod ng Cagsawa, sa takipsilim... ganyan din noong araw ng kasal namin. Salamat, apo.', marker: null, reward: { piso: 40 } },
      { id: 'album-show', done: ['album:kuha'], notDone: ['album'], line: 'Nakuha mo na, apo? Hawakan ang litrato (1–5) at ipakita sa akin!', marker: '?' },
      { id: 'album', done: ['main:lola'], notDone: ['album'], line: 'Apo, isa pa sana para sa album ko: ang Mayon sa likod mismo ng kampanaryo ng Cagsawa, habang lumulubog ang araw. May Orasan ako sa Cagsawa kung gabi na.', track: 'album', marker: '!' },
    ],
  },
  {
    id: 'nonoy',
    name: 'Nonoy',
    outfit: { ...O.kid1, shirt: 0x2fae66 },
    pos: [CHURCH_HILL.x - 5, TOP_Y, CHURCH_HILL.z + 10],
    yaw: Math.PI,
    routine: { kind: 'idle' },
    nameTag: true,
    chatter: ['Nasaan si Bantay?', 'Naiwan ang aso ko sa Cagsawa!'],
    interact: { prompt: 'Kausapin si Nonoy', line: 'Si Bantay ba?' },
    talk: [
      { id: 'done', done: ['aso:balita'], line: 'Ligtas si Bantay! Salamat, kuya!', marker: null },
      { id: 'found', done: ['aso:hanap'], line: 'Nakita mo si Bantay? Salamat! Susunduin siya ni Itay.', setFlag: 'aso_balita', marker: '!' },
      { id: 'ask', line: 'Kuya, naiwan si Bantay sa Cagsawa Ruins! Pakihanap naman siya.', track: 'aso' },
    ],
  },
  {
    id: 'tonyo',
    name: 'Mang Tonyo',
    outfit: FARMER,
    pos: g(FARM.x + 5, FARM.zS + 6, 0),
    yaw: Math.PI,
    routine: { kind: 'idle', emote: 'think' },
    nameTag: true,
    chatter: ['Ang kalabaw ko... nasa kabila pa ng lahar!', 'Tinangay ng putik ang tulay naming kawayan.'],
    interact: { prompt: 'Kausapin si Mang Tonyo', line: 'Iho!' },
    talk: [
      { id: 'done', done: ['hayop'], line: 'Ligtas na ang kalabaw at mga kambing ko sa kural. Dios mabalos, iho!', marker: null },
      { id: 'arrived', done: ['hayop:dala'], notDone: ['hayop:ligtas'], line: 'Nandito na sila! Ipapasok ko na sa kural. Maraming salamat!', setFlag: 'hayop_ligtas', marker: '!' },
      { id: 'idea', done: ['main:tulay'], notDone: ['hayop:tulay'], line: 'Naibalik mo ang tulay sa main road! Kung makukunan mo iyon mula sa dulo nito at ilagay dito sa tawiran ko... magkasinlapad lang ang lahar dito!', track: 'hayop', marker: '!' },
      { id: 'dodong', done: ['hayop:tulay'], notDone: ['hayop:dala'], line: 'May tulay na sa tawiran! Sabihan mo si Dodong sa pastulan na dalhin na ang mga hayop.', marker: null },
      { id: 'ask', notDone: ['main:tulay'], line: 'Naiwan ang kalabaw at mga kambing ko sa pastulan sa kabila ng lahar. Wala nang tulay dito... Kapag naibalik mo ang tulay sa main road, balikan mo ako.', track: 'hayop', marker: '!' },
    ],
  },
  {
    id: 'dodong',
    name: 'Dodong',
    outfit: { ...O.kid1, shirt: 0xffc93c, hat: 'cap', hatColor: 0x2fae66 },
    pos: g(PASTURE.x + 6, PASTURE.z + 12, 0),
    yaw: 0,
    routine: { kind: 'idle' },
    nameTag: true,
    chatter: ['Ayaw tumawid ng kalabaw sa putik...', 'Kailangan namin ng tulay!'],
    interact: { prompt: 'Kausapin si Dodong', line: 'Kuya!' },
    talk: [
      { id: 'safe', done: ['hayop'], line: 'Nasa kural na sila, ligtas na! Salamat, Kuya!', marker: null },
      { id: 'done', done: ['hayop:dala'], line: 'Tumatawid na sila! Sundan natin!', marker: null },
      { id: 'go', done: ['hayop:tulay'], line: 'May tulay na! Sige, dadalhin ko na ang kalabaw at mga kambing sa kabila. Hoy, tara na!', setFlag: 'hayop_tawid', marker: '!' },
      { id: 'ask', line: 'Kuya, hindi makatawid ang mga hayop. Wala nang tulay sa lahar!', track: 'hayop' },
    ],
  },
  { id: 'rosa', name: 'Aling Rosa (Pili)', outfit: { ...O.alingNena, shirt: 0x2fae66 }, pos: g(MARKET.x1 - 5, (MARKET.z0 + MARKET.z1) / 2 - 2.4, 0), yaw: Math.PI, routine: { kind: 'idle' }, nameTag: true, chatter: ['Pili candy! Pili tart!', 'Galing sa taniman sa paanan ng bulkan ang pili namin.'] },
  { id: 'lito', name: 'Kuya Lito (Sili Ice Cream)', outfit: { ...O.kutsero, shirt: 0xe85a4a, hat: 'none' }, pos: g(MARKET.x1 - 5, (MARKET.z0 + MARKET.z1) / 2 + 2.4, 0), yaw: 0, routine: { kind: 'idle', emote: 'wave' }, nameTag: true, chatter: ['Sili ice cream! Matamis tapos maanghang!', 'Laing at Bicol Express, bagong luto!'] },
  { id: 'teacher', name: 'Titser Marivic', outfit: { ...O.alingNena, shirt: 0xffffff, shirtTrim: PAL.jeepBlue }, pos: g(SCHOOL.x - 4, SCHOOL.z - 9, 0), yaw: Math.PI, routine: { kind: 'idle' }, nameTag: true, chatter: ['Sa simbahan po tayo, mga bata!', 'Huwag kalimutan ang inyong mga bag.'] },
  { id: 'ben', name: 'Manong Ben (Abaca)', outfit: FARMER, pos: g(66, 68, 0), yaw: 0, routine: { kind: 'idle', emote: 'think' }, nameTag: true, chatter: ['Ginagawang lubid at tela ang hibla ng abaca.', 'Sana hindi umabot ang abo sa taniman.'] },
  { id: 'vina', name: 'Ate Vina (Volcanologist)', outfit: { ...O.tourist, shirt: 0xff8a3d, hat: 'cap', hatColor: 0xffffff }, pos: [TANAW.x + 5.5, TANAW.h, TANAW.z - 6.5], yaw: Math.PI, routine: { kind: 'idle', emote: 'snap' }, nameTag: true, chatter: ['Alert Level 3 na ang Mayon.', 'Mula rito, kita ang buong bulkan at ang Albay Gulf.'] },
  { id: 'atv-guide', name: 'Kuya Jomar (ATV)', outfit: { ...O.kutsero, shirt: 0x2b2b30, hat: 'cap', hatColor: 0xff8a3d }, pos: g(ATV_HUT.x + 4, ATV_HUT.z - 1, 0), yaw: Math.PI / 2, routine: { kind: 'idle' }, nameTag: true, chatter: ['Sarado muna ang ATV tour. Pero puwede kang maglakad paakyat!', 'Lava rock ang daan na ito, galing pa sa lumang pagputok.'] },
  { id: 'kulas', name: 'Mang Kulas (Pili)', outfit: FARMER, pos: g(120, -93, 0), yaw: -Math.PI / 2, routine: { kind: 'idle' }, nameTag: true, chatter: ['Ang bunga ng pili, pinapatuyo muna.', 'Matigas ang balat ng pili, pero masarap ang laman!'] },
  { id: 'pilar', name: 'Nars Pilar', outfit: { ...O.tourist, shirt: 0xffffff, shirtTrim: PAL.jeepRed, hat: 'none', hairStyle: 'bun' }, pos: [CHURCH_HILL.x - 6, TOP_Y, CHURCH_HILL.z + 12], yaw: Math.PI / 2, routine: { kind: 'idle' }, nameTag: true, chatter: ['Dito! Ligtas dito!', 'May tubig at pagkain sa loob.'] },
  ...[0, 1, 2].map((i): NpcDef => ({ id: `evacuee-${i}`, name: 'Taga-baryo', outfit: { ...O.kutsero, shirt: [0xc9362e, 0xffc93c, 0x8aa0b8][i], hat: i === 1 ? 'salakot' : 'none' }, pos: [CHURCH_HILL.x + 8 - i * 3, TOP_Y, CHURCH_HILL.z + 14 - i], yaw: Math.PI * (i % 2), routine: { kind: 'idle', emote: i === 2 ? 'think' : undefined } })),
  { id: 'runner', name: 'Taga-baryo', outfit: { ...O.alingNena, shirt: 0x6a8a5a }, pos: g(-3, 118, 0), yaw: 0, routine: { kind: 'path', points: [[-3, 118], [-3, 100], [-3, 118]], speed: 1.2, pause: 3 } },
  // Townsfolk: shoppers in the palengke, kids at the court, a farmer in the paddies.
  { id: 'shopper-0', ambient: true, name: 'Mamimili', outfit: { ...O.alingNena, shirt: 0xff7aa8 }, pos: g(MARKET.x0 + 4, 121, 0), yaw: Math.PI / 2, routine: { kind: 'path', points: [[MARKET.x0 + 3, 121], [MARKET.x1 - 12, 121]], speed: 0.9, pause: 4 }, chatter: ['Magkano po ang kamatis?', 'Bilisan natin, sabi ni Kapitan.'] },
  { id: 'shopper-1', ambient: true, name: 'Mamimili', outfit: { ...O.kutsero, shirt: 0x5ab0e0, hat: 'none' }, pos: g(MARKET.x0 + 12, 120, 0), yaw: -Math.PI / 2, routine: { kind: 'path', points: [[MARKET.x1 - 12, 120.4], [MARKET.x0 + 4, 120.4]], speed: 0.8, pause: 5 } },
  { id: 'kid-0', ambient: true, name: 'Bata', outfit: { ...O.kid1, shirt: 0xe85a4a }, pos: g(-30, 132, 0), yaw: 0, routine: { kind: 'circle', center: [-30, 132], radius: 4, speed: 2.2 }, chatter: ['Shoot!', 'Pasa mo!'] },
  { id: 'kid-1', ambient: true, name: 'Bata', outfit: { ...O.kid1, shirt: 0x2f6fdb }, pos: g(-30, 136, 0), yaw: Math.PI, routine: { kind: 'circle', center: [-30, 131], radius: 3, speed: 1.8 } },
  { id: 'magsasaka', ambient: true, name: 'Magsasaka', outfit: FARMER, pos: [PADDIES[1].x0 + 3, PADDIES[1].h, PADDIES[1].z0 + 3], yaw: 0, routine: { kind: 'path', points: [[PADDIES[1].x0 + 3, PADDIES[1].z0 + 3], [PADDIES[1].x1 - 3, PADDIES[1].z0 + 3], [PADDIES[1].x1 - 3, PADDIES[1].z1 - 3]], speed: 0.6, pause: 5 } },
  { id: 'tambay', ambient: true, name: 'Tambay', outfit: { ...O.kutsero, shirt: 0xf4ead2, hat: 'none' }, pos: g(8, ROAD_Z + 5.6, 0.45), yaw: Math.PI, routine: { kind: 'sit' }, chatter: ['Sakay na sa jeep papuntang evacuation center!', 'Ang lakas ng dagundong kanina...'] },
];

// The livestock: they wander in the pasture until Dodong leads them over the copied bridge to the corral.
const HERD: LifeDef['herd'] = {
  flag: 'hayop_tawid',
  path: [
    [FARM.x, NaN, PASTURE.z + 8],
    [FARM.x, NaN, FARM.zN - 3],
    [FARM.x, BRIDGE.y, FARM.zN - 0.5],
    [FARM.x, BRIDGE.y, FARM.zS + 0.5],
    [FARM.x, NaN, FARM.zS + 5],
    [CORRAL.x + 9, NaN, CORRAL.z],
  ],
  area: [CORRAL.x - 1, CORRAL.z, 8],
};

const LIFE: LifeDef[] = [
  { kind: 'chicken', behavior: 'wander', count: 8, area: [-20, 118, 16] },
  { kind: 'chicken', behavior: 'wander', count: 4, area: [100, 124, 10] },
  { kind: 'goat', behavior: 'wander', count: 3, area: [126, 140, 12] },
  { kind: 'carabao', behavior: 'wander', count: 2, area: [PASTURE.x, PASTURE.z, 14], speed: 0.4, tags: ['kalabaw', 'carabao', 'alaga'], herd: HERD, seed: 21 },
  { kind: 'goat', behavior: 'wander', count: 4, area: [PASTURE.x, PASTURE.z, 14], tags: ['kambing', 'alaga'], herd: HERD, seed: 22 },
  { kind: 'carabao', behavior: 'wander', count: 1, area: [-106, 140, 10], speed: 0.25, tags: ['kalabaw', 'carabao'] },
  { kind: 'egret', behavior: 'wander', count: 5, area: [-106, 133, 26], tags: ['tagak'] },
  { kind: 'duck', behavior: 'swim', count: 5, area: [PADDIES[2].x0 + 8, PADDIES[2].z0 + 8, 10], y: PADDIES[2].h + 0.12 },
  { kind: 'egret', behavior: 'wander', count: 3, area: [PLANTATION.x, PLANTATION.z + 8, 16], tags: ['tagak'] },
  { kind: 'dog', behavior: 'nap', count: 1, area: [0, 0, 1], spots: [[CAGSAWA.x + 6, mH(CAGSAWA.x + 6, CAGSAWA.z + 6), CAGSAWA.z + 6]], tags: ['askal', 'bantay'] },
  { kind: 'dog', behavior: 'nap', count: 1, area: [0, 0, 1], spots: [[CHURCH_HILL.x + 2, TOP_Y, CHURCH_HILL.z + 16]], tags: ['askal'] },
  { kind: 'dog', behavior: 'nap', count: 1, area: [0, 0, 1], spots: [[MARKET.x0 - 2, mH(MARKET.x0 - 2, 128), 128]], tags: ['askal'] },
  { kind: 'goat', behavior: 'wander', count: 3, area: [126, -110, 14], tags: ['kambing'] },
  { kind: 'bird', behavior: 'flock', count: 9, area: [0, 40, 40], y: 22 },
  { kind: 'bird', behavior: 'flock', count: 7, area: [-100, 130, 30], y: 16 },
];

const TRAFFIC: TrafficDef[] = [
  // Jeepneys and tricycles carrying evacuees along Daang Rizal (east ↔ west).
  { route: [[-130, ROAD_Z], [130, ROAD_Z], [130, ROAD_Z + 0.1], [-130, ROAD_Z + 0.1]], vehicles: ['jeepney', 'tricycle', 'jeepney', 'tricycle'], speed: 5.5, lane: 1.8 },
];

const decor: DecorDef[] = [
  { kind: 'tuft', density: 40, on: ['grass', 'dryGrass', 'grassDark'], maxSlope: 1.2, colors: [0xffffff, 0xe8d8a8] },
  { kind: 'flower', density: 4, on: ['grass'], colors: [0xffe066, 0xff7aa8, 0xffffff] },
  { kind: 'pebble', density: 8, on: ['gravel', 'rock'] },
  { kind: 'rice', density: 120, on: ['paddy'], scale: [0.9, 1.25] },
  { kind: 'tallGrass', density: 6, on: ['dryGrass'], maxSlope: 1 },
  { kind: 'fern', density: 3, on: ['grassDark'], maxSlope: 0.8 },
  { kind: 'reed', density: 8, on: ['riverbed'] },
];

/** Past the edges: farmland and town to the south and west, coconut groves north, the coast and Albay Gulf east. */
function midground(b: ModelBuilder) {
  const r = rng(505);
  // The land continues (flat slabs just under the terrain edge).
  b.box(260, 1, 760, { color: 0x8fc04a, r: 0 }, { pos: [-282, -0.6, -60] });
  b.box(420, 1, 260, { color: 0x8fc04a, r: 0 }, { pos: [-60, -0.6, 292] });
  b.box(420, 1, 420, { color: 0x9ab85a, r: 0 }, { pos: [-60, 0.4, -382] });
  // East: the coast dropping down to Albay Gulf just past the edge, a sand strip and beached bangkas.
  const coastTop = (x: number) => -3 - (x - 172) * COAST_SLOPE;
  b.box(46, 2, 760, { color: 0x8fc04a, r: 0 }, { pos: [172, -4, -60], rot: [0, 0, -Math.atan(COAST_SLOPE)] });
  b.box(18, 1, 760, { color: 0xf2e2b8, r: 0 }, { pos: [201, -7.0, -60], rot: [0, 0, -0.04] });
  for (let i = 0; i < 4; i++) b.at({ pos: [200, -6.4, -90 + i * 22], rot: [0, Math.PI / 2 + (r() - 0.5) * 0.4, 0] }, () => buildBangka(b));
  // Farmland west: paddies and huts.
  for (let i = 0; i < 8; i++) b.box(30, 0.3, 36, { color: [0x9fd05a, 0x8fc04a, 0xc8c46a][i % 3], r: 0 }, { pos: [-180 - (i % 2) * 36, 0, -120 + Math.floor(i / 2) * 70] });
  for (let i = 0; i < 6; i++) b.at({ pos: [-175 - r() * 60, 0, -150 + i * 55], rot: [0, r() * 3, 0] }, () => buildBahayKubo(b, i + 300));
  // The town continues south.
  for (let i = 0; i < 12; i++) b.at({ pos: [-120 + i * 22 + r() * 6, 0, 176 + (i % 2) * 16], rot: [0, Math.PI, 0] }, () => buildConcreteHouse(b, i + 50, i % 4 === 0 ? 2 : 1));
  // Coconut groves everywhere past the edges, abaca on the north.
  for (let i = 0; i < 26; i++) b.at({ pos: [-165 - r() * 70, 0, -180 + i * 14] }, () => buildPalm(b, 8 + r() * 3, i + 400));
  for (let i = 0; i < 18; i++) b.at({ pos: [-140 + i * 16 + r() * 6, 0, 200 + r() * 40] }, () => buildPalm(b, 8 + r() * 3, i + 500));
  for (let i = 0; i < 22; i++) b.at({ pos: [-140 + i * 14 + r() * 6, 0.9, -185 - r() * 60] }, () => (i % 3 ? buildPalm(b, 8 + r() * 3, i + 600) : buildAbaca(b, i + 600)));
  for (let i = 0; i < 24; i++) {
    const x = 154 + r() * 30;
    b.at({ pos: [x, coastTop(x) - 0.2, -180 + i * 15] }, () => buildPalm(b, 8 + r() * 3, i + 700));
  }
}
const COAST_SLOPE = 0.16;

const scenery: SceneryDef = {
  center: [0, -20],
  sea: { y: -7 },
  ridges: [
    { dist: 300, arc: [Math.PI * 0.35, Math.PI * 1.8], height: [10, 22], color: 0x7a8a5a, haze: 0.45, style: 'hills', seed: 61 },
    { dist: 440, arc: [Math.PI * 0.4, Math.PI * 1.1], height: [24, 50], color: 0x5a7a6a, haze: 0.6, style: 'hills', seed: 63 },
    { dist: 520, arc: [Math.PI * 1.75, Math.PI * 1.95], height: [30, 60], color: 0x5a7a6a, haze: 0.65, style: 'peaks', seed: 65 },
  ],
  islands: [
    { pos: [520, -120], r: 60, h: 26 },
    { pos: [470, 120], r: 36, h: 16, color: 0x4f8a3e },
  ],
  volcano: { pos: [-30, 0, -470], radius: 260, height: 300, smoke: true, glow: true, lava: 1.8 },
  boats: { center: [270, -20], radius: 50, count: 4 },
  midground,
};

export const mayon: LevelDef = {
  id: 'mayon',
  name: 'Bulkang Mayon',
  places,
  gaps,
  welcome: {
    title: 'Bulkang Mayon',
    subtitle: 'Ang Perpektong Bulkan · Albay',
    about: 'Ang Bulkang Mayon sa Albay ay kilala sa halos perpektong hugis nito. Pumuputok ito! Tinangay ng lahar ang tulay at tinabunan ng lava ang kalsada. Sa paligid: ang palengke na may pili at sili ice cream, mga palayan at taniman ng abaca, ang Cagsawa Ruins, at ang obserbatoryo sa Burol Tanawan. Kailangang makarating ang lahat sa simbahan sa burol, ang evacuation center.',
    goal: 'Ibalik ang tulay, ang kalsada at ang hagdan gamit ang mga lumang litrato, at makarating sa simbahan sa burol.',
    steps: ['Kausapin si Kapitan Celso sa barangay.', 'Kunin ang lumang larawan sa stand, tumayo sa kumikinang na bilog, at ilagay.', 'Sa Cagsawa: Tabi-tabi po muna (E) sa punso bago kumuha ng litrato. M = Mapa, H = Gabay.'],
    landmarks: ['baryo', 'palengke', 'lahar', 'cagsawa', 'tanawan', 'simbahan'],
  },
  lighting: 'sunset',
  spawn: { pos: [0, mH(0, 140) + 0.4, 140], yaw: 0 },
  build: buildMayon,
  terrain: mayonTerrain,
  decor,
  scenery,
  life: LIFE,
  traffic: TRAFFIC,
  npcs: NPCS,
  ambience: ['birds', 'insects', 'river', 'roosters', 'town'],
  volcanic: {
    tags: ['mayon_volcano', 'bulkan', 'volcano'],
    spots: [
      { center: [PHOTO_SPOT.x, PHOTO_SPOT.z], radius: 7, tag: 'mayon_cagsawa_sunset', period: 'hapon' },
      { center: [TANAW.x, TANAW.z], radius: TANAW.top + 4, tag: 'mayon_tanawan' },
    ],
  },
  orasan: g(CAGSAWA.x - 15, CAGSAWA.z + 12, 0),
  goal: { pos: [CHURCH_HILL.x + 8, TOP_Y + 0.15, CHURCH_HILL.z + 12], radius: 2.2 },
  tarsiSpot: g(-27, 110, 0.2),
  walls: [
    { min: [146, -20, -175], max: [154, 90, 165] },
    { min: [-154, -20, -175], max: [-146, 90, 165] },
    { min: [-154, -20, -175], max: [154, 90, -166] },
    { min: [-154, -20, 156], max: [154, 90, 165] },
  ],
  rivers: [{ line: CREEK_LINE, width: 7, surface: () => CREEK_Y, ground: mH }],
  fluids: [
    { kind: 'lahar', min: [-160, 60], max: [160, 100], y: LAHAR_Y, hazard: true },
    // A little wider than the lava bed, so the sheet's edges tuck under the banks.
    { kind: 'lava', min: [-170, LAVA.z0 - 1], max: [170, LAVA.z1 + 1], y: LAVA.y, hazard: true },
    ...PADDIES.map((p) => ({ kind: 'water' as const, min: [p.x0 + 0.4, p.z0 + 0.4] as [number, number], max: [p.x1 - 0.4, p.z1 - 0.4] as [number, number], y: p.h + 0.12, hazard: false })),
  ],
  checkpoints: [
    { pos: g(0, CROSSING.zN - 6, 0.2), radius: 4, yaw: 0 },
    { pos: g(0, LAVA.z0 - 6, 0.2), radius: 4, yaw: 0 },
    { pos: g(0, STAIRS_Z0 + 5, 0.2), radius: 4, yaw: 0 },
  ],
  nuno: { pos: g(PUNSO.x, PUNSO.z, 0.8) },
  posters: [POSTER_TULAY, POSTER_KALSADA, POSTER_HAGDAN],
  signs: [
    { text: 'Brgy. Daraga', sub: 'Evacuation: Simbahan sa Burol →', pos: [-4.2, mH(-4.2, 112) + 2.6, 112], yaw: 0, w: 3.4, h: 0.9, bg: '#2f6fdb', fg: '#ffffff', both: true },
    { text: 'Daang Rizal', pos: [-6, mH(-6, ROAD_Z - 5) + 2.4, ROAD_Z - 5], yaw: 0, w: 2.6, h: 0.5, bg: '#2fae66', fg: '#ffffff', both: true },
    { text: 'Palengke ng Daraga', pos: [MARKET.x0 + 1, mH(MARKET.x0, 121) + 3.6, 121], yaw: -Math.PI / 2, w: 3.6, h: 0.7, bg: '#ffc93c', fg: '#3a2a1a', both: true },
    { text: 'Pili ni Aling Rosa', sub: 'Pili candy · Pili tart', pos: [MARKET.x1 - 5, mH(MARKET.x1 - 5, 117) + 2.75, (MARKET.z0 + MARKET.z1) / 2 - 3.1], yaw: 0, w: 2.6, h: 0.6, bg: '#2fae66', fg: '#ffffff' },
    { text: 'Sili Ice Cream', sub: 'Laing · Bicol Express', pos: [MARKET.x1 - 5, mH(MARKET.x1 - 5, 125) + 2.75, (MARKET.z0 + MARKET.z1) / 2 + 3.1], yaw: Math.PI, w: 2.6, h: 0.6, bg: '#e23b3b', fg: '#ffffff' },
    { text: 'Paaralang Elementarya ng Daraga', pos: [SCHOOL.x, mH(SCHOOL.x, SCHOOL.z - 16) + 2.6, SCHOOL.z - 16.2], yaw: 0, w: 5, h: 0.6, style: 'board', bg: '#2f6fdb', fg: '#ffffff', both: true },
    { text: 'Tricycle Terminal', pos: [-17.4, mH(-17, ROAD_Z + 8) + 2.4, ROAD_Z + 8.4], yaw: 0, w: 2.6, h: 0.5, style: 'board', bg: '#ffc93c', fg: '#3a2a1a', both: true },
    { text: 'Tawiran ni Mang Tonyo', sub: 'Sira ang tulay', pos: [FARM.x + 4, mH(FARM.x + 4, FARM.zS + 5) + 1.9, FARM.zS + 5.1], yaw: 0, w: 2.2, h: 0.6, style: 'board', bg: '#8a6a3a', fg: '#ffffff', both: true },
    { text: 'Lava Trail ATV', sub: 'Sarado muna', pos: [ATV_HUT.x + 1, mH(ATV_HUT.x, ATV_HUT.z + 5) + 2.2, ATV_HUT.z + 5], yaw: 0, w: 2.4, h: 0.6, style: 'board', bg: '#2b2b30', fg: '#ff8a3d', both: true },
    { text: 'Obserbatoryo ng Bulkan', pos: [TANAW.x - 3.5, TANAW.h + 3.4, TANAW.z + 0.1], yaw: Math.PI * 0.75, w: 3, h: 0.5, bg: '#2f6fdb', fg: '#ffffff' },
    { text: 'Cagsawa Ruins', sub: '1814', pos: [CAGSAWA.x - 9, mH(CAGSAWA.x - 9, CAGSAWA.z + 8) + 1.5, CAGSAWA.z + 8.1], yaw: -0.6, w: 1.5, h: 0.6, style: 'board', bg: '#3a3a3a', fg: '#ffffff' },
    { text: 'Kuha Spot', sub: 'Mayon + Cagsawa', pos: [PHOTO_SPOT.x + 1.8, mH(PHOTO_SPOT.x + 1.8, PHOTO_SPOT.z) + 2.55, PHOTO_SPOT.z + 0.27], yaw: 0, w: 1.4, h: 0.5, style: 'board', bg: '#ffc93c', fg: '#3a2a1a' },
    { text: 'Evacuation Center', pos: [STAIRS.x - 4, mH(STAIRS.x - 4, STAIRS_Z0 + 3) + 2.4, STAIRS_Z0 + 3], yaw: 0, w: 4, h: 0.7, style: 'board', bg: '#2fae66', fg: '#ffffff', both: true },
  ],
  collectibles: [
    { id: 'p1', kind: 'piso', pos: g(-24, 116, 0.3) },
    { id: 'p2', kind: 'piso', pos: g(20, 50, 0.3) },
    { id: 'p3', kind: 'piso', pos: g(-20, 0, 0.3) },
    { id: 'p4', kind: 'piso', pos: g(CAGSAWA.x + 2, CAGSAWA.z + 8, 0.3) },
    { id: 'p5', kind: 'piso', pos: [CHURCH_HILL.x + 10, TOP_Y + 0.3, CHURCH_HILL.z] },
    { id: 'p6', kind: 'piso', pos: g(MARKET.x0 + 8, 121, 0.3) },
    { id: 'p7', kind: 'piso', pos: g(-100, 133.5, 0.3) },
    { id: 'p8', kind: 'piso', pos: g(PASTURE.x - 6, PASTURE.z, 0.3) },
    { id: 'p9', kind: 'piso', pos: g(PLANTATION.x, PLANTATION.z, 0.3) },
    { id: 'p10', kind: 'piso', pos: g(124, -102, 0.3) },
    { id: 'p11', kind: 'piso', pos: [TANAW.x + 3.5, TOWER_TOP + 0.3, TANAW.z + 3.5] },
    { id: 'orb', kind: 'liwanag', pos: g(CAGSAWA.x + 14, CAGSAWA.z - 14, 0.5) },
    { id: 'orb2', kind: 'liwanag', pos: [TANAW.x - 4, TANAW.h + 0.6, TANAW.z + 6] },
    { id: 'orb3', kind: 'liwanag', pos: [CREEK_BRIDGE.x, 2.3, CREEK_BRIDGE.z] },
    { id: 'film', kind: 'film', pos: g(10, 140, 0.3) },
    { id: 'film2', kind: 'film', pos: g(ATV_HUT.x + 2, ATV_HUT.z - 3, 0.3) },
  ],
  hints: [
    'Tinangay ng lahar ang tulay. Kunin ang lumang larawan sa stand sa tabi ng daan, tumayo sa kumikinang na bilog, at ilagay.',
    'Ang postcard ng kalsada ay nasa stand sa tabi ng tanod post, bago ang lava.',
    'May Nuno sa punso sa harap ng kampanaryo ng Cagsawa. Bago mo kunan, sabihin muna ang "Tabi-tabi po" (E)!',
    'Para sa mga hayop ni Mang Tonyo: kunan ang naibalik na tulay mula sa dulo nito (nakatayo sa daan, nakaharap sa kabila), tapos ilagay mula sa parehong puwesto sa tawiran ni Mang Tonyo.',
    'Para sa album ni Lola: tumayo sa Kuha Spot sa Cagsawa habang hapon pa. Kung gabi na, gamitin ang Orasan sa Cagsawa.',
  ],
  missions: [
    {
      id: 'main',
      title: 'Paglikas sa Mayon',
      kind: 'main',
      desc: 'Pumutok ang bulkan! Makarating sa simbahan sa burol (evacuation center).',
      timer: 720,
      objectives: [
        { id: 'tulay', kind: 'flag', text: 'Ibalik ang tulay sa lahar channel', flag: 'gap:tulay', at: 'gap_tulay', from: 'poster_tulay', subject: 'Tulay', hints: ['Ang lahar channel ay nasa hilaga ng barangay.', 'May lumang larawan ng tulay sa stand sa tabi ng daan, bago ang channel.', 'Tumayo sa kumikinang na bilog, humarap sa channel, at ilagay ang litrato.'] },
        { id: 'kalsada', kind: 'flag', text: 'Ibalik ang kalsadang tinabunan ng lava', flag: 'gap:kalsada', at: 'gap_kalsada', from: 'poster_kalsada', subject: 'Kalsada', hints: ['Sundan ang kalsada pahilaga hanggang sa lava.', 'Ang postcard ay nasa stand sa tabi ng tanod post.', 'Tumayo sa kumikinang na bilog at ilagay ang postcard nang nakaharap sa lava.'] },
        { id: 'nuno', kind: 'flag', text: 'Magpaalam sa Nuno sa punso: "Tabi-tabi po"', flag: 'nuno_ok', at: 'punso', hints: ['Ang punso ay nasa harap ng kampanaryo ng Cagsawa.', 'Lumapit sa punso.', 'Pindutin ang E: "Tabi-tabi po!"'] },
        { id: 'cagsawa', kind: 'photograph', text: 'Kunan ang kampanaryo ng Cagsawa para kay Lola Iska', tag: 'cagsawa_ruins', at: 'cagsawa', subject: 'Cagsawa Ruins', hints: ['Ang Cagsawa Ruins ay nasa silangan ng kalsada.', 'Magpaalam muna sa Nuno sa punso!', 'Itaas ang kamera (right-click) at kunan ang kampanaryo.'] },
        { id: 'hagdan', kind: 'flag', text: 'Ibalik ang gitna ng hagdan ng simbahan', flag: 'gap:hagdan', at: 'gap_hagdan', from: 'poster_hagdan', subject: 'Hagdan', hints: ['Ang simbahan ay nasa burol sa dulo ng kalsada.', 'Ang lumang larawan ay nasa stand sa paanan ng hagdan.', 'Umakyat hanggang sa kumikinang na bilog sa hagdan, humarap pataas, at ilagay.'] },
        { id: 'lola', kind: 'deliver', text: 'Ibigay kay Lola Iska ang litrato ng Cagsawa', npc: 'iska', tag: 'cagsawa_ruins', subject: 'Cagsawa' },
        { id: 'portal', kind: 'portal', text: 'Pumasok sa Liwanag Portal sa simbahan' },
      ],
    },
    {
      id: 'aso',
      title: 'Si Bantay',
      kind: 'side',
      desc: 'Naiwan ni Nonoy ang aso niyang si Bantay sa Cagsawa Ruins.',
      reward: { piso: 80 },
      objectives: [
        { id: 'hanap', kind: 'reach', text: 'Hanapin si Bantay sa Cagsawa Ruins', zone: { pos: g(CAGSAWA.x + 6, CAGSAWA.z + 6, 0.5), radius: 3 }, at: 'cagsawa' },
        { id: 'balita', kind: 'flag', text: 'Sabihin kay Nonoy na ligtas si Bantay', flag: 'aso_balita', at: 'simbahan' },
      ],
    },
    {
      id: 'hayop',
      title: 'Ilikas ang mga Hayop',
      kind: 'side',
      desc: 'Naiwan ang kalabaw at mga kambing ni Mang Tonyo sa pastulan sa kabila ng lahar. Tinangay ang tulay nilang kawayan.',
      reward: { piso: 120 },
      objectives: [
        { id: 'tulay', kind: 'placeInZone', text: 'Kunan ang naibalik na tulay at ilagay ito sa tawiran ni Mang Tonyo', tag: 'bridge', zone: { pos: FARM_MID, radius: 4 }, at: 'tawiran', subject: 'Tulay (kopya)', after: 'main:tulay', hints: ['Kailangan muna ng tulay sa main road (ang unang puwang).', 'Tumayo sa daan sa timog na dulo ng naibalik na tulay, humarap sa kabila, at kunan ang buong tulay.', 'Sa tawiran ni Mang Tonyo, tumayo rin sa daan na ganoon kalayo mula sa gilid, humarap sa kabila, at ilagay.'] },
        { id: 'dala', kind: 'flag', text: 'Sabihan si Dodong sa pastulan na dalhin na ang mga hayop', flag: 'hayop_tawid', at: 'pastulan', after: 'hayop:tulay' },
        { id: 'ligtas', kind: 'flag', text: 'Balikan si Mang Tonyo sa kural', flag: 'hayop_ligtas', at: 'kural', after: 'hayop:dala' },
      ],
    },
    {
      id: 'album',
      title: 'Album ni Lola: Mayon sa Takipsilim',
      kind: 'side',
      desc: 'Gusto ni Lola Iska ng litrato ng Mayon sa likod mismo ng kampanaryo ng Cagsawa, habang lumulubog ang araw.',
      reward: { piso: 100 },
      objectives: [
        { id: 'kuha', kind: 'photograph', text: 'Kunan ang Mayon at ang kampanaryo mula sa Kuha Spot, sa hapon', tag: 'mayon_cagsawa_sunset', at: 'photo_spot', after: 'main:lola', hints: ['Ang Kuha Spot ay nasa timog ng kampanaryo, may dilaw na yapak sa lupa.', 'Kailangang hapon (sunset). Kung gabi na, pindutin ang E sa Orasan sa Cagsawa.', 'Tumayo sa yapak, humarap sa kampanaryo, itaas nang kaunti ang kamera para kita ang tuktok ng bulkan.'] },
        { id: 'bigay', kind: 'deliver', text: 'Ibigay kay Lola Iska ang litrato', npc: 'iska', tag: 'mayon_cagsawa_sunset', after: 'album:kuha' },
      ],
    },
    { id: 'magalang', title: 'Magalang', kind: 'challenge', objectives: [{ id: 'm', kind: 'noFlag', text: 'Huwag galitin ang Nuno', flag: 'nuno_angry' }] },
    { id: 'matipid', title: 'Matipid', kind: 'challenge', objectives: [{ id: 'm', kind: 'maxPhotos', text: 'Tapusin gamit ang 4 litrato o mas kaunti', max: 4 }] },
    { id: 'bilis', title: 'Kidlat sa Bulkan', kind: 'challenge', objectives: [{ id: 'b', kind: 'underTime', text: 'Tapusin sa loob ng 5 minuto', seconds: 300 }] },
    { id: 'tanaw', title: 'Tanaw-Mayon', kind: 'challenge', objectives: [{ id: 't', kind: 'photograph', text: 'Kunan ang Bulkang Mayon mula sa Obserbatoryo sa Burol Tanawan', tag: 'mayon_tanawan' }] },
    { id: 'sili', title: 'Anghang ng Bicol', kind: 'challenge', objectives: [{ id: 's', kind: 'photograph', text: 'Kunan ang tindahan ng sili ice cream sa palengke', tag: 'sili_ice_cream' }] },
    { id: 'kariton', title: 'Kalabaw at Kariton', kind: 'challenge', objectives: [{ id: 'k', kind: 'photograph', text: 'Kunan ang kalabaw na may kariton', tag: 'carabao_cart' }] },
  ],
};
