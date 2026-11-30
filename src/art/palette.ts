/**
 * Shared Filipino-inspired color palette. Every model pulls colors from here so the
 * whole game stays visually consistent. Values are sRGB hex (as picked by an artist);
 * the builder converts them to linear space for vertex colors.
 */
export const PAL = {
  // Jeepney / festive primaries
  jeepRed: 0xe23b3b,
  jeepRedDark: 0xb02a2e,
  jeepYellow: 0xffc93c,
  jeepBlue: 0x2f6fdb,
  jeepBlueDark: 0x1f4fa8,
  jeepGreen: 0x2fae66,
  chrome: 0xd9e2ea,
  chromeDark: 0x9aa8b5,

  // Nature
  riceGreen: 0x7cc04b,
  grass: 0x6dbb4a,
  grassDark: 0x4f9a3a,
  leaf: 0x3f9f4a,
  leafLight: 0x6ccf5a,
  palmTrunk: 0x9b7653,
  soil: 0x9c6b45,
  sand: 0xf0d9a4,
  water: 0x3fb7d8,
  waterDeep: 0x1d7fa8,
  rock: 0x9a958c,
  rockDark: 0x6f6a63,

  // Building materials
  capiz: 0xf6f1e4,
  capizShade: 0xe2d8c0,
  narra: 0x8a5a3b,
  narraDark: 0x5e3a24,
  bamboo: 0xd8b56a,
  thatch: 0xc9a25a,
  thatchDark: 0xa27c3e,
  cobble: 0xc9b89c,
  cobbleDark: 0xa8957a,
  plaster: 0xf2e6cf,
  adobe: 0xd99a6c,
  brick: 0xc0583f,
  roofTile: 0xc8553d,
  roofTileDark: 0x9f3f2d,
  stone: 0xd8cfbf,
  stoneDark: 0xb3a78f,
  iron: 0x3a3f47,
  white: 0xffffff,
  offWhite: 0xfaf6ee,

  // Accents
  sunset: 0xff8a3d,
  pink: 0xff7aa8,
  purple: 0x8e6ad8,
  teal: 0x2bc4b4,
  skyBlue: 0x8fd3ff,
  tire: 0x2b2b30,
  glass: 0x9fd8f0,
  plasticRed: 0xf0473f,
  plasticBlue: 0x3a86ff,
  plasticGreen: 0x3ccf6e,
  ink: 0x2a1f1a,
  skin: 0xd9a37a,
  skinDark: 0xb87d55,
  hair: 0x2b1d17,
  glowWarm: 0xffd27a,
  glowParol: 0xff6b6b,
} as const;

export type PalKey = keyof typeof PAL;

/** Banderitas (bunting) & parol color rotation. */
export const FESTIVE = [PAL.jeepRed, PAL.jeepYellow, PAL.jeepBlue, PAL.jeepGreen, PAL.pink, PAL.offWhite];

/** Small seeded PRNG so procedural layouts are identical on every load. */
export function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 100000) / 100000;
  };
}
