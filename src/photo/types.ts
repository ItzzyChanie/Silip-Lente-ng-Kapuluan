import type * as THREE from 'three';
import type { MatKey } from '@/art/builder';
import type { LightPresetId } from '@/art/lightPresets';
import type { PieceFlags } from '@/engine/world';
import type { LensId } from './lenses';

/** A captured piece of geometry stored in CAMERA-LOCAL space. */
export interface PhotoPiece {
  name: string;
  geometry: THREE.BufferGeometry;
  mat: MatKey;
  collide: boolean;
  castShadow: boolean;
  tags: string[];
  flags: PieceFlags;
}

export type PhotoSource = 'camera' | 'poster' | 'lola' | 'double';

/** Full photo data (geometry lives here, outside React state). */
export interface Photo {
  id: string;
  /** Filled in when the background capture finishes (see `ready`). */
  pieces: PhotoPiece[];
  ready: Promise<void>;
  /** Small image used by the HUD/card (dataURL) + its canvas for 3D textures. */
  thumb: string;
  canvas: HTMLCanvasElement;
  lens: LensId;
  vFov: number;
  aspect: number;
  far: number;
  /** Uniform scale applied on placement (Zoom lens). */
  scale: number;
  timeOfDay: LightPresetId;
  tags: string[];
  source: PhotoSource;
  title?: string;
  /** Flash lens in daylight: placing it brings a light along. */
  flash?: boolean;
  /** Which poster / pre-made photo this is (gaps match on it). */
  posterId?: string;
  /** Whole objects wanted by open Missing Object Slots (see photo/slots). */
  whole?: WholeObject[];
}

/** A whole (unclipped) object seen in a photo, kept for Missing Object Slots. World space. */
export interface WholeObject {
  name: string;
  tags: string[];
  geometry: THREE.BufferGeometry;
  mat: MatKey;
  collide: boolean;
  castShadow: boolean;
  /** Share of the object inside the photo (0..1), over `count` sampled vertices. */
  visible: number;
  count: number;
}

/** Lightweight photo info for UI stores. */
export interface PhotoMeta {
  id: string;
  thumb: string;
  lens: LensId;
  tags: string[];
  source: PhotoSource;
  title?: string;
  aspect: number;
}

export function metaOf(p: Photo): PhotoMeta {
  return { id: p.id, thumb: p.thumb, lens: p.lens, tags: p.tags, source: p.source, title: p.title, aspect: p.aspect };
}
