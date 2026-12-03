/**
 * The World: every piece of level geometry the photo mechanic can see, cut and
 * duplicate. Pieces are IMMUTABLE (a cut replaces a piece with new pieces), which
 * makes undo snapshots cheap: a snapshot is just an array of piece references.
 *
 * The World owns the THREE meshes (+ outline hulls) and Rapier trimesh colliders
 * for its pieces and keeps them in sync with `setPieces()`.
 */
import * as THREE from 'three';
import type RAPIER_NS from '@dimforge/rapier3d-compat';
import type { MatKey } from '@/art/builder';
import { worldMaterials } from '@/art/materials';
import { makeOutline } from '@/art/outline';

type Rapier = typeof RAPIER_NS;

export interface PieceFlags {
  /** Can be captured in photos (default true). */
  photographable: boolean;
  /** Cannot be cut away by placed photos. */
  anchored: boolean;
}

export interface WorldPiece {
  id: number;
  name: string;
  geometry: THREE.BufferGeometry;
  mat: MatKey;
  collide: boolean;
  castShadow: boolean;
  tags: string[];
  flags: PieceFlags;
}

let nextId = 1;

/** True when no part of the geometry asks for an ink outline (e.g. terrain). */
function noOutline(g: THREE.BufferGeometry) {
  const parts = g.userData.parts as { nc?: number }[] | undefined;
  return !!parts?.length && parts.every((p) => p.nc === 0);
}
export function makePiece(p: Omit<WorldPiece, 'id' | 'flags' | 'tags' | 'castShadow'> & Partial<Pick<WorldPiece, 'flags' | 'tags' | 'castShadow'>>): WorldPiece {
  return {
    tags: [],
    castShadow: p.mat !== 'water' && p.mat !== 'glass',
    ...p,
    // Always a fresh id, even when `p` is a spread of an existing piece (a cut
    // copy): the World diffs by id, so a reused id would keep the old mesh.
    id: nextId++,
    flags: { photographable: true, anchored: false, ...(p.flags ?? {}) },
  };
}

interface Live {
  piece: WorldPiece;
  mesh: THREE.Mesh;
  outline: THREE.Mesh | null;
  collider: RAPIER_NS.Collider | null;
}

export class World {
  readonly group = new THREE.Group();
  private live = new Map<number, Live>();
  private rapier: Rapier | null = null;
  private physics: RAPIER_NS.World | null = null;
  private body: RAPIER_NS.RigidBody | null = null;
  private outlinesOn = true;
  private lodKey = '';

  /**
   * Outline LOD: hide the ink hulls of pieces farther than `dist` from (x, z)
   * (by bounding sphere). Thin outlines far away barely show but cost a draw call each.
   */
  updateOutlineLod(x: number, z: number, dist: number) {
    const key = `${Math.round(x / 4)},${Math.round(z / 4)},${dist},${this.version}`;
    if (key === this.lodKey) return;
    this.lodKey = key;
    for (const l of this.live.values()) {
      if (!l.outline) continue;
      const g = l.piece.geometry;
      if (!g.boundingSphere) g.computeBoundingSphere();
      const bs = g.boundingSphere!;
      const d = Math.hypot(bs.center.x - x, bs.center.z - z) - bs.radius;
      l.outline.visible = this.outlinesOn && d < dist;
    }
  }
  private cullKey = '';
  private cullOff = false;
  /**
   * Draw cull: hide pieces lying entirely beyond `dist` from (x, z) — past the fog's far edge,
   * where they would only be drawn as flat fog color (big maps like Manila draw far less).
   */
  updateDrawCull(x: number, z: number, dist: number) {
    if (this.cullOff) return;
    const key = `${Math.round(x / 6)},${Math.round(z / 6)},${Math.round(dist / 5)},${this.version}`;
    if (key === this.cullKey) return;
    this.cullKey = key;
    for (const l of this.live.values()) {
      const g = l.piece.geometry;
      if (!g.boundingSphere) g.computeBoundingSphere();
      const bs = g.boundingSphere!;
      l.mesh.visible = Math.hypot(bs.center.x - x, bs.center.z - z) - bs.radius < dist;
    }
  }
  /** Draw everything (map capture, place previews); the cull resumes when called with false. */
  showAll(on: boolean) {
    this.cullOff = on;
    this.cullKey = '';
    if (on) for (const l of this.live.values()) l.mesh.visible = true;
  }
  shadows = true;
  /** Bumped on every change; systems can watch it. */
  version = 0;

  constructor() {
    this.group.name = 'World';
  }

  get pieces(): WorldPiece[] {
    return [...this.live.values()].map((l) => l.piece);
  }

  attachPhysics(rapier: Rapier, physics: RAPIER_NS.World) {
    this.rapier = rapier;
    this.physics = physics;
    this.body = physics.createRigidBody(rapier.RigidBodyDesc.fixed());
    for (const l of this.live.values()) this.ensureCollider(l);
  }

  detachPhysics() {
    if (this.physics && this.body) {
      for (const l of this.live.values()) l.collider = null;
      try {
        this.physics.removeRigidBody(this.body);
      } catch {
        /* world may already be freed */
      }
    }
    this.physics = null;
    this.rapier = null;
    this.body = null;
  }

  setOutlines(on: boolean) {
    this.outlinesOn = on;
    for (const l of this.live.values()) if (l.outline) l.outline.visible = on;
    this.lodKey = '';
  }

  setShadows(on: boolean) {
    this.shadows = on;
    for (const l of this.live.values()) {
      l.mesh.castShadow = on && l.piece.castShadow;
      l.mesh.receiveShadow = on;
    }
  }

  /**
   * Names of solid pieces a (yaw-rotated) box overlaps, skipping pieces with
   * any of `skipTags` (terrain). Used by the dev path/route validator.
   */
  overlapping(center: { x: number; y: number; z: number }, half: { x: number; y: number; z: number }, yaw = 0, skipTags: string[] = ['ground']): string[] {
    if (!this.physics || !this.rapier) return [];
    const byHandle = new Map<number, WorldPiece>();
    for (const l of this.live.values()) if (l.collider) byHandle.set(l.collider.handle, l.piece);
    const shape = new this.rapier.Cuboid(half.x, half.y, half.z);
    const q = { x: 0, y: Math.sin(yaw / 2), z: 0, w: Math.cos(yaw / 2) };
    const out = new Set<string>();
    this.physics.intersectionsWithShape(center, q, shape, (c) => {
      const p = byHandle.get(c.handle);
      if (p && !p.tags.some((t) => skipTags.includes(t))) out.add(p.name);
      return true;
    });
    return [...out];
  }

  /** Height of the first solid surface below (x, fromY, z), or null. */
  surfaceBelow(x: number, fromY: number, z: number, maxDist = 8, excludePiece?: number): number | null {
    if (!this.physics || !this.rapier) return null;
    const ex = excludePiece !== undefined ? this.live.get(excludePiece)?.collider ?? undefined : undefined;
    const hit = this.physics.castRay(new this.rapier.Ray({ x, y: fromY, z }, { x: 0, y: -1, z: 0 }), maxDist, true, undefined, undefined, ex);
    return hit ? fromY - hit.timeOfImpact : null;
  }

  /** Replace the whole piece set, reusing meshes/colliders of unchanged pieces. */
  setPieces(pieces: WorldPiece[]) {
    const keep = new Set(pieces.map((p) => p.id));
    for (const [id, l] of this.live) if (!keep.has(id)) this.removeLive(id, l);
    for (const p of pieces) if (!this.live.has(p.id)) this.addLive(p);
    this.version++;
  }

  add(p: WorldPiece) {
    if (!this.live.has(p.id)) this.addLive(p);
    this.version++;
  }

  /** Find the mesh for a piece (used by raycasts / photo capture). */
  meshOf(id: number) {
    return this.live.get(id)?.mesh;
  }

  clear() {
    for (const [id, l] of this.live) this.removeLive(id, l);
    this.version++;
  }

  private addLive(piece: WorldPiece) {
    const mats = worldMaterials();
    const mesh = new THREE.Mesh(piece.geometry, mats[piece.mat]);
    mesh.name = piece.name;
    mesh.castShadow = this.shadows && piece.castShadow;
    mesh.receiveShadow = this.shadows;
    mesh.matrixAutoUpdate = false;
    mesh.userData.pieceId = piece.id;
    if (piece.mat === 'water' || piece.mat === 'glass') mesh.renderOrder = 2;
    this.group.add(mesh);

    let outline: THREE.Mesh | null = null;
    if (piece.mat === 'toon' && !noOutline(piece.geometry)) {
      outline = makeOutline(piece.geometry);
      outline.matrixAutoUpdate = false;
      outline.visible = this.outlinesOn;
      this.group.add(outline);
    }
    const l: Live = { piece, mesh, outline, collider: null };
    this.live.set(piece.id, l);
    this.ensureCollider(l);
  }

  private ensureCollider(l: Live) {
    if (!this.rapier || !this.physics || !this.body || !l.piece.collide || l.collider) return;
    const g = l.piece.geometry;
    const pos = g.attributes.position.array as Float32Array;
    const idx = g.index ? new Uint32Array(g.index.array) : new Uint32Array([...Array(g.attributes.position.count).keys()]);
    if (idx.length < 3) return;
    const flags = this.rapier.TriMeshFlags?.FIX_INTERNAL_EDGES;
    const desc = this.rapier.ColliderDesc.trimesh(new Float32Array(pos), idx, flags);
    desc.setFriction(0.6);
    l.collider = this.physics.createCollider(desc, this.body);
    (l.collider as unknown as { userData?: unknown }).userData = { pieceId: l.piece.id };
  }

  private removeLive(id: number, l: Live) {
    this.group.remove(l.mesh);
    if (l.outline) this.group.remove(l.outline);
    if (l.collider && this.physics) {
      try {
        this.physics.removeCollider(l.collider, false);
      } catch {
        /* already gone */
      }
    }
    this.live.delete(id);
    // NOTE: geometry is NOT disposed here; undo snapshots may still reference it.
    // The photo system's GeometryPool releases geometries no snapshot uses.
  }
}

/** The active level's world (one at a time). */
export const world = new World();
