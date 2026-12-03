/**
 * Where Manila's landmarks stand, and the footprints the block filler must leave alone.
 * Rects are [x0, z0, x1, z1] in world meters.
 */
import { NORTH } from './terrain';

export type Rect = [number, number, number, number];

export const POST_OFFICE = { x: -36, z: -54 };
/** Anthropology faces east (+X) onto the museum lawn; Natural History faces east onto the plaza. */
export const ANTHRO = { x: -56, z: -100 };
export const NATHIST = { x: -66, z: -137, size: 32 };
/** City Hall faces west onto Taft; its clock tower stands at the north end. */
export const CITY_HALL = { x: 82, z: -158 };
export const CLOCK_TOWER = { x: 78, z: -134 };
/** The mall faces west onto Taft (its parking lot in front); a stair tower reaches its roof deck. */
export const MALL = { x: 98, z: -90, w: 64, d: 46, h: 14 };
/** An open stair up the mall's north wall to the roof deck (bottom at x0, top landing at x1). */
export const MALL_STAIR = { z: -56.7, x0: 102.5, x1: 84.5, h: 14 };
export const PARKING: Rect = [56.5, -121, 71.5, -59];
/** The Quiapo-style church faces west onto its plaza by Rizal Avenue. */
export const CHURCH = { x: 91, z: 113.5 + NORTH, scale: 1.2 };
export const CHURCH_PLAZA: Rect = [56, 102 + NORTH, 74, 130 + NORTH];
export const BINONDO_PLAZA: Rect = [-44, 69 + NORTH, -12, 88 + NORTH];
export const TERMINAL: Rect = [4.5, 34 + NORTH, 14, 52 + NORTH];
/** A walk-up with a fire-escape stair to its roof (Taft side, between Burgos and Taft). */
export const WALKUP = { x: 18, z: -104 };
/** Universities. */
export const PLM: Rect = [-80, -268, 30, -222];
export const PNU: Rect = [58, -246, 124, -222];
export const TUP: Rect = [58, -270, 124, -250];

export const RESERVED: Rect[] = [
  [-62, -66, -10, -42], // Post Office
  [-69, -120, -39, -80], // Anthropology
  [-36, -118, -8, -80], // museum lawn
  [-83, -154, -46, -120], // Natural History
  [-34, -158, 34, -122], // Plaza Liwanag
  [-33, -192, 33, -150], // Fine Arts
  [-84, -192, -32, -156], // museum grounds (underpass exit)
  [71, -180, 92, -128], // City Hall
  [55.5, -181, 72, -128], // City Hall forecourt
  [72, -123, 123, -57], // mall
  PARKING,
  [74, -58, 104, -53.5], // mall stair
  [74, 103 + NORTH, 104, 130.5 + NORTH], // church
  CHURCH_PLAZA,
  BINONDO_PLAZA,
  TERMINAL,
  [12, -111, 28, -97], // the walk-up
  PLM,
  PNU,
  TUP,
  [-124, 33 + NORTH, -100, 52 + NORTH], // riverside pocket park (north quay)
];

export const overlaps = (a: Rect, b: Rect) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
