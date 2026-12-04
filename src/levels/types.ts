import type { LightPresetId } from '@/art/lightPresets';
import type { WorldPiece } from '@/engine/world';
import type { PosterDef } from '@/photo/posters';

export interface LevelDef {
  id: string;
  name: string;
  lighting: LightPresetId;
  spawn: { pos: [number, number, number]; yaw: number };
  backdrop?: { hills?: boolean; volcano?: boolean; sea?: boolean };
  /** Builds the level's photographable world pieces. */
  build: () => WorldPiece[];
  /** Pre-made photos found in the level. */
  posters?: PosterDef[];
  /** Level exit (Liwanag Portal) the player must reach. */
  goal?: { pos: [number, number, number]; radius: number };
  /** Star targets: finish under `parTime` seconds / with at most `parPhotos` photos. */
  parTime?: number;
  parPhotos?: number;
  /** Next level unlocked when this one is completed. */
  unlocks?: string[];
  /** Default camera mode on entry (levels: first person, hub: third person). */
  camera?: 'first' | 'third';
  /** The hub (Plaza Silip): no goal, building interactions, Tarsi rides on your shoulder. */
  hub?: boolean;
  /** Lenses this world introduces (unlocked permanently on entry). */
  lenses?: import('@/photo/lenses').LensId[];
  /** Where Tarsi hides in this level (find him with E). */
  tarsiSpot?: [number, number, number];
  /** Tikbalang Loop: walking past `triggerZ` (going -Z) inside x-range teleports you back by `period` until broken. */
  loop?: { x0: number; x1: number; startZ: number; triggerZ: number; period: number; breakTag: string };
  /** A kalesa driving around a rounded-rectangle route. */
  kalesa?: { center: [number, number]; hx: number; hz: number; y?: number };
  /** Main mission + Kuha Challenges. */
  missions?: import('@/game/missionTypes').MissionDef[];
  /** Tarsi hints, from gentle to explicit (H key). */
  hints?: string[];
  /** Coins, Liwanag orbs, film refills. */
  collectibles?: import('@/game/Collectibles').CollectibleDef[];
  /** NPCs present in the level. */
  npcs?: import('@/characters/npcTypes').NpcDef[];

  // ---- Living-world features (enhancement pass) ----
  /** Real terrain (heightmap + features). Its tiles are added to the world automatically. */
  terrain?: import('@/terrain/heightfield').TerrainSpec;
  /** Scattered ground detail (grass tufts, flowers, pebbles...). Requires `terrain`. */
  decor?: import('@/terrain/Decor').DecorDef[];
  /** Midground + background scenery (replaces `backdrop` when set). */
  scenery?: import('@/terrain/Scenery').SceneryDef;
  /** Ambient animals. */
  life?: import('@/life/Animals').LifeDef[];
  /** Moving traffic loops. */
  traffic?: import('@/life/Traffic').TrafficDef[];
  /** Ambient soundscape. */
  ambience?: import('@/audio/Ambience').AmbienceId[];
  /** Soundscape while the cave lighting is on (inside a cave), instead of `ambience`. */
  caveAmbience?: import('@/audio/Ambience').AmbienceId[];
  /** Text signs (shop names, tarpaulins). */
  signs?: import('@/art/Signs').SignDef[];
  /** Invisible walls behind natural boundaries (sea wall, dense forest, houses). */
  walls?: { min: [number, number, number]; max: [number, number, number] }[];

  // ---- World 5–8 features (see game/LevelHazards, game/Vehicle, game/LightSystems) ----
  /** Lava / water surfaces (not photographable). Touching lava or sinking into deep water respawns you. */
  fluids?: FluidDef[];
  /** Respawn points: reaching one makes it the place hazards send you back to. */
  checkpoints?: { pos: [number, number, number]; radius: number; yaw: number }[];
  /** Areas with their own lighting (cave interior vs. sunny lagoon). */
  lightZones?: { min: [number, number, number]; max: [number, number, number]; preset: LightPresetId }[];
  /** Sunbeams: photos taken inside one count as daylight (charge the Flash lens). Drawn as light shafts. */
  daylight?: { min: [number, number, number]; max: [number, number, number] }[];
  /** Placing a photo taken at sunset brings the low tide (flag 'lowtide') and the sunset light. */
  sunsetTide?: boolean;
  /** Diwata path platforms: invisible and intangible until lit by a placed Flash photo. */
  diwata?: { pos: [number, number, number]; size: [number, number, number] }[];
  /** Nuno sa Punso mound: say "Tabi-tabi po" (E) before photographing it, or the lens fogs. */
  nuno?: { pos: [number, number, number] };
  /** A vehicle the player rides along a path (bangka, jeepney). */
  ride?: RideDef;
  /** Rivers drawn as continuous water ribbons along a spline (swimmable). */
  rivers?: import('@/terrain/Rivers').RiverDef[];
  /** Lola's Orasan (an old clock): [E] skips to the next part of the day. */
  orasan?: [number, number, number];
  /** Weather when the level starts and how long (s) it holds before the Auto weather takes over (e.g. Banaue's morning fog). */
  startWeather?: { weather: 'clear' | 'fog' | 'rain'; seconds: number };
  /**
   * An erupting volcano nearby (the scenery volcano): falling ash + rumbles with screen shake.
   * Photos with its summit in frame get the `tags`; standing in a `spot` (in the given part of
   * the day) adds that spot's tag too (e.g. Mayon behind the Cagsawa belfry at sunset).
   */
  volcanic?: {
    tags: string[];
    spots?: { center: [number, number]; radius: number; tag: string; period?: import('@/game/timeWeather').Period }[];
  };
  /**
   * Zone triggers: walking into `zone` (while holding a photo with `needTag`, if given) sets `flag`
   * once, takes away held photos with `takeTag` (a monkey snatches one) and shows `toast`.
   */
  triggers?: { zone: { pos: [number, number, number]; radius: number }; flag: string; needTag?: string; takeTag?: string; toast?: [string, string] }[];
  /** Paraw sailboats sailing an ellipse offshore (photo subjects; `sunsetTag` while it is the afternoon). */
  sailboats?: { center: [number, number]; rx: number; rz: number; count: number; tags?: string[]; sunsetTag?: string };
  /** Foam along the waterline for x0..x1, found by scanning from the sea (fromZ) toward the land (toZ). */
  surf?: { x0: number; x1: number; fromZ: number; toZ: number };
  /** Ground materials that keep footprints. */
  footprints?: import('@/terrain/heightfield').GroundId[];
  /** Dripping water in caves: drops fall from the top of each box to its bottom, looping. */
  drips?: { min: [number, number, number]; max: [number, number, number]; count: number }[];
  /** Light-rail trains shuttling between stations on a viaduct (photo subjects). */
  trains?: import('@/game/CityLife').TrainDef[];
  /** Signal lamp heads at the junctions (animated by CityLife). */
  signalHeads?: import('@/game/CityLife').SignalHeadDef[];
  /** Light-rail stations to board at (fast travel). */
  stations?: import('@/game/CityLife').StationDef[];
  /** Junctions with traffic lights (signal heads drawn by CityLife; traffic with `signals` obeys them). */
  junctions?: import('@/life/signals').Junction[];
  /** Far-away photo subjects (the sunset over the bay), counted from a standing area / part of the day. */
  vistas?: import('@/game/CityLife').VistaDef[];
  /** Night-only fountain light shows (photo subjects while running). */
  nightShows?: import('@/game/NightShows').NightShowDef[];
  /** Gaps (missing parts) restored with pre-made photos. */
  gaps?: import('@/game/gaps').GapDef[];
  /** The location registry: every named place, landmark and establishment. */
  places?: PlaceDef[];
  /** Welcome card shown when entering (title, what this place is, the goal, first steps, landmark ids to preview). */
  welcome?: { title: string; subtitle: string; about: string; goal: string; steps: string[]; landmarks: string[] };
  /** Runs when the level starts or restarts (set lighting, flags...). */
  onStart?: () => void;
  /** Runs when an objective is completed (open paths, change the tide...). */
  onObjective?: (objId: string, missionId: string) => void;
}

/** Icons for place labels. */
export type PlaceIcon = 'church' | 'shop' | 'museum' | 'gate' | 'fort' | 'viewpoint' | 'climb' | 'photo' | 'house' | 'plaza' | 'water' | 'terminal' | 'tower' | 'school' | 'hall' | 'market' | 'portal' | 'slot' | 'npc' | 'nature' | 'boat' | 'star';

/**
 * A named place (the location registry): NPC dialogue, mission text, labels,
 * the map and waypoints all use these names.
 */
export interface PlaceDef {
  id: string;
  /** Display name (Taglish OK). */
  name: string;
  icon: PlaceIcon;
  /** Label anchor (above the place). */
  pos: [number, number, number];
  /** Short line shown when the player is near (e.g. "[E] Mamili ng skins at film"). */
  desc?: string;
  /** Minor places (stairs, small shops) only show their label when nearby. */
  minor?: boolean;
  /** Viewpoints can be fast-travel targets once visited (map, M). */
  travel?: [number, number, number];
  /** Camera position for its preview picture (Welcome card / Gabay); looks at `pos`. */
  view?: [number, number, number];
}

export interface FluidDef {
  kind: 'lava' | 'water' | 'lahar';
  /** XZ rectangle. */
  min: [number, number];
  max: [number, number];
  y: number;
  /** Water only: surface height while `lowFlag` is set (low tide). */
  yLow?: number;
  lowFlag?: string;
  /** Deep water / lava send the player back to the last checkpoint. */
  hazard: boolean;
  /** Hazard only, not drawn (e.g. under a scenery sea plane at the same level). */
  hidden?: boolean;
  /** Water: false = strong current, no swimming (back to safe ground). Default: swimmable. */
  swim?: boolean;
}

export interface RideStop {
  /** Distance along the path (m) where the vehicle stops. */
  at: number;
  /** Flag set once the way is open; the vehicle waits until then. */
  flag: string;
  /** How the way is checked: 'clear' = nothing solid ahead, 'ground' = solid ground across the gap,
   *  'lit' = a Flash light shines within `len` meters of the stop. */
  check: 'clear' | 'ground' | 'lit';
  /** Length of the checked stretch after the stop (m). */
  len: number;
  msg: [string, string];
  /** Human-readable destination shown on the ride-skip button and map HUD. */
  name?: string;
}

export interface RideDef {
  model: 'bangka' | 'jeepney' | 'kalesa';
  /** Path points (vehicle origin, y = ground/water level). */
  path: [number, number, number][];
  speed: number;
  /** Seat offset in vehicle space (x right, y up, z forward). */
  seat: [number, number, number];
  stops?: RideStop[];
  /** Where the player steps off at the end. */
  exit: { pos: [number, number, number]; yaw: number };
  /** Interaction prompt to board. */
  prompt: string;
  /** Tags of the puzzle obstacles on the path (the validator expects the ride to meet them). */
  blockers?: string[];
  /** After the ride the vehicle returns to the start and can be boarded again (a tour). */
  repeat?: boolean;
  /** City driving: wait at red lights (LevelDef.junctions) and queue behind traffic going the same way. */
  cityDriving?: boolean;
}
