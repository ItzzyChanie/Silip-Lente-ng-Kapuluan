/**
 * Lighting presets per time of day. Levels pick one; the Lighting component blends
 * smoothly between presets when it changes (e.g. Boracay sunset puzzles).
 */
export type LightPresetId = 'morning' | 'noon' | 'sunset' | 'night' | 'cave';

export interface LightPreset {
  sunDir: [number, number, number];
  sunColor: number;
  sunIntensity: number;
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  fogColor: number;
  fogNear: number;
  fogFar: number;
  skyTop: number;
  skyHorizon: number;
  skyBottom: number;
  sunDisc: number;
  stars: number;
  rim: number;
  rimStrength: number;
  exposure: number;
  /** Multiplier for emissive "glow" materials (lamps look brighter at night). */
  glow: number;
}

export const LIGHT_PRESETS: Record<LightPresetId, LightPreset> = {
  morning: {
    sunDir: [0.6, 0.45, 0.35],
    sunColor: 0xffe2b8,
    sunIntensity: 2.6,
    hemiSky: 0xbfe3ff,
    hemiGround: 0xc9a77a,
    hemiIntensity: 1.25,
    fogColor: 0xd7ecf7,
    fogNear: 60,
    fogFar: 220,
    skyTop: 0x5fb2ff,
    skyHorizon: 0xffe5c4,
    skyBottom: 0xd7ecf7,
    sunDisc: 0xfff1c9,
    stars: 0,
    rim: 0xfff1d6,
    rimStrength: 0.22,
    exposure: 1.0,
    glow: 1.2,
  },
  noon: {
    sunDir: [0.25, 0.9, 0.3],
    sunColor: 0xfff6e6,
    sunIntensity: 3.0,
    hemiSky: 0xcfeaff,
    hemiGround: 0xb59a74,
    hemiIntensity: 1.35,
    fogColor: 0xcfe9fb,
    fogNear: 70,
    fogFar: 240,
    skyTop: 0x3f9bff,
    skyHorizon: 0xcfeeff,
    skyBottom: 0xcfe9fb,
    sunDisc: 0xffffff,
    stars: 0,
    rim: 0xffffff,
    rimStrength: 0.18,
    exposure: 1.0,
    glow: 1.0,
  },
  sunset: {
    sunDir: [-0.75, 0.16, 0.45],
    sunColor: 0xff9b54,
    sunIntensity: 2.6,
    hemiSky: 0xffb38a,
    hemiGround: 0x6b4a6e,
    hemiIntensity: 1.1,
    fogColor: 0xf7b08c,
    fogNear: 50,
    fogFar: 200,
    skyTop: 0x4a4da8,
    skyHorizon: 0xff9a5c,
    skyBottom: 0xf7b08c,
    sunDisc: 0xffd08a,
    stars: 0.15,
    rim: 0xffb070,
    rimStrength: 0.35,
    exposure: 1.05,
    glow: 1.6,
  },
  night: {
    sunDir: [0.3, 0.7, -0.5],
    sunColor: 0x9db8ff,
    sunIntensity: 0.9,
    hemiSky: 0x4a5fa8,
    hemiGround: 0x3a3050,
    hemiIntensity: 1.25,
    fogColor: 0x1b2244,
    fogNear: 30,
    fogFar: 150,
    skyTop: 0x0b1033,
    skyHorizon: 0x2b3a75,
    skyBottom: 0x1b2244,
    sunDisc: 0xe8eeff,
    stars: 1,
    rim: 0x8fb0ff,
    rimStrength: 0.3,
    exposure: 1.1,
    glow: 2.4,
  },
  cave: {
    sunDir: [0.2, 1, 0.1],
    sunColor: 0x7fa6c9,
    sunIntensity: 0.5,
    hemiSky: 0x355a6e,
    hemiGround: 0x1c1a24,
    hemiIntensity: 0.7,
    fogColor: 0x0e1820,
    fogNear: 8,
    fogFar: 60,
    skyTop: 0x0a1218,
    skyHorizon: 0x0e1820,
    skyBottom: 0x0e1820,
    sunDisc: 0x000000,
    stars: 0,
    rim: 0x6fd6ff,
    rimStrength: 0.35,
    exposure: 1.15,
    glow: 2.6,
  },
};
