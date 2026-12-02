/** Graphics quality presets (Settings → Graphics). */
export type GraphicsPreset = 'low' | 'medium' | 'high';

export interface GraphicsConfig {
  maxDpr: number;
  shadows: boolean;
  shadowMapSize: number;
  shadowRange: number;
  postfx: boolean;
  bloom: boolean;
  smaa: boolean;
  outlines: boolean;
  particles: number; // multiplier 0..1
  drawDistance: number;
  /** Scattered ground detail (grass tufts, flowers, pebbles): density multiplier + view distance. */
  decorDensity: number;
  decorDistance: number;
  /** Animals and extra townsfolk: count multiplier; AI pauses beyond `lifeDistance`. */
  lifeCount: number;
  lifeDistance: number;
  /** Townsfolk (NPCs) are hidden and paused beyond this distance. */
  npcDistance: number;
  /** World pieces beyond this distance drop their ink outlines. */
  outlineDistance: number;
}

export const GRAPHICS: Record<GraphicsPreset, GraphicsConfig> = {
  low: {
    maxDpr: 1,
    shadows: false,
    shadowMapSize: 512,
    shadowRange: 25,
    postfx: false,
    bloom: false,
    smaa: false,
    outlines: true,
    particles: 0.3,
    drawDistance: 120,
    decorDensity: 0.35,
    decorDistance: 45,
    lifeCount: 0.5,
    lifeDistance: 45,
    npcDistance: 45,
    outlineDistance: 50,
  },
  medium: {
    maxDpr: 1.25,
    shadows: true,
    shadowMapSize: 1024,
    shadowRange: 35,
    postfx: true,
    bloom: true,
    smaa: true,
    outlines: true,
    particles: 0.65,
    drawDistance: 220,
    decorDensity: 0.7,
    decorDistance: 75,
    lifeCount: 0.8,
    lifeDistance: 65,
    npcDistance: 60,
    outlineDistance: 80,
  },
  high: {
    maxDpr: 2,
    shadows: true,
    shadowMapSize: 2048,
    shadowRange: 45,
    postfx: true,
    bloom: true,
    smaa: true,
    outlines: true,
    particles: 1,
    drawDistance: 320,
    decorDensity: 1,
    decorDistance: 110,
    lifeCount: 1,
    lifeDistance: 90,
    npcDistance: 95,
    outlineDistance: 140,
  },
};
