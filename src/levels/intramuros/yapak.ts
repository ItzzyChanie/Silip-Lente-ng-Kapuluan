/**
 * "Mga Yapak ni Rizal": the brass-footprint trail and its six numbered stops
 * (from Rizal's cell in Fort Santiago through the old city to the east wall).
 * Trail points are [x, z, y?]; y is given on the ramp and the wall walk,
 * otherwise the footprints follow the ground.
 */
/** City wall walk height (= city.ts WALL_H; kept here to avoid an import cycle). */
const WALL_H = 7;

export const YAPAK_TRAIL: [number, number, number?][] = [
  [-60, -121],
  [-65, -106],
  [-65, -48],
  [-22, -48],
  [-22, -3],
  [-1.5, -3],
  [-1.5, 10],
  [46, 10],
  [46, 22],
  [46, 10],
  [94, 10],
  [94, -42],
  [98, -42, 0],
  [98, -16, WALL_H],
  [104, -16, WALL_H],
  [104, 2, WALL_H],
];

export interface YapakStop {
  n: number;
  pos: [number, number, number];
  title: string;
}

export const YAPAK_STOPS: YapakStop[] = [
  { n: 1, pos: [-60, 0, -121], title: 'Ang Selda ni Rizal' },
  { n: 2, pos: [-65, 0, -106], title: 'Ang Pintuan ng Fuerte' },
  { n: 3, pos: [-65, 0, -50], title: 'Calle de Santiago' },
  { n: 4, pos: [-22, 0, -40], title: 'Sa Harap ng Katedral' },
  { n: 5, pos: [46, 0, 22], title: 'San Agustin' },
  { n: 6, pos: [104, WALL_H + 0.1, 0], title: 'Ang Muralla sa Silangan' },
];
