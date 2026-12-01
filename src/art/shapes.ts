/**
 * Primitive shape builders for the art toolkit. Each returns an INDEXED BufferGeometry
 * centered on the origin with `position` + `normal` only. The ModelBuilder adds the
 * shared attributes (color, sway, pattern) when parts are added to a model.
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/** Strip everything but position/normal and guarantee an index buffer. */
export function cleanGeometry(g: THREE.BufferGeometry, smooth = false): THREE.BufferGeometry {
  for (const name of Object.keys(g.attributes)) {
    if (name !== 'position' && name !== 'normal') g.deleteAttribute(name);
  }
  if (smooth) {
    g.deleteAttribute('normal');
    g = mergeVertices(g, 1e-4);
    g.computeVertexNormals();
  } else if (!g.index) {
    const count = g.attributes.position.count;
    const idx = new Uint32Array(count);
    for (let i = 0; i < count; i++) idx[i] = i;
    g.setIndex(new THREE.BufferAttribute(idx, 1));
  }
  if (!g.attributes.normal) g.computeVertexNormals();
  return g;
}

/** Bevelled box: the core of the chunky blocky look. */
export function roundedBox(w: number, h: number, d: number, r = 0.08, seg = 2) {
  const rr = Math.max(0.001, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001));
  return cleanGeometry(new RoundedBoxGeometry(w, h, d, seg, rr));
}

export function box(w: number, h: number, d: number) {
  return cleanGeometry(new THREE.BoxGeometry(w, h, d));
}

/** Shape kinds for the photo cutter (see photo/parts.ts). Default: closed convex. */
function markKind<T extends THREE.BufferGeometry>(g: T, kind: 0 | 1 | 2): T {
  g.userData.kind = kind;
  return g;
}

export function cylinder(rTop: number, rBottom: number, h: number, radial = 12, open = false) {
  return markKind(cleanGeometry(new THREE.CylinderGeometry(rTop, rBottom, h, radial, 1, open)), open ? 2 : 0);
}

/** Cylinder with soft bevelled rims (lathe profile). */
export function roundedCylinder(r: number, h: number, bevel = 0.06, radial = 16) {
  const b = Math.min(bevel, r * 0.5, h * 0.5);
  const pts: THREE.Vector2[] = [new THREE.Vector2(0, -h / 2)];
  const arc = (cx: number, cy: number, a0: number, a1: number) => {
    for (let i = 0; i <= 3; i++) {
      const a = a0 + ((a1 - a0) * i) / 3;
      pts.push(new THREE.Vector2(cx + Math.cos(a) * b, cy + Math.sin(a) * b));
    }
  };
  arc(r - b, -h / 2 + b, -Math.PI / 2, 0);
  arc(r - b, h / 2 - b, 0, Math.PI / 2);
  pts.push(new THREE.Vector2(0, h / 2));
  return cleanGeometry(new THREE.LatheGeometry(pts, radial), true);
}

export function sphere(r: number, w = 12, h = 8) {
  return cleanGeometry(new THREE.SphereGeometry(r, w, h));
}

/** Low-poly blob for foliage / clouds (smooth normals, slightly lumpy). */
export function blob(r: number, detail = 1, lump = 0.12, seed = 1) {
  const g = new THREE.IcosahedronGeometry(r, detail);
  const p = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = Math.sin(v.x * 3.1 + seed) * Math.cos(v.y * 2.7 + seed * 2) * Math.sin(v.z * 3.3 + seed * 3);
    v.multiplyScalar(1 + n * lump);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  return cleanGeometry(g, true);
}

export function torus(r: number, tube: number, radial = 8, tubular = 20, arc = Math.PI * 2) {
  // Partial arcs are open at the ends.
  return markKind(cleanGeometry(new THREE.TorusGeometry(r, tube, radial, tubular, arc)), arc < Math.PI * 2 - 1e-3 ? 2 : 1);
}

export function capsule(r: number, len: number, cap = 4, radial = 10) {
  return cleanGeometry(new THREE.CapsuleGeometry(r, len, cap, radial));
}

export function cone(r: number, h: number, radial = 12) {
  return cleanGeometry(new THREE.ConeGeometry(r, h, radial));
}

/** Triangular ramp: low edge at -z, high edge at +z. Base sits on y = 0. */
export function wedge(w: number, h: number, d: number) {
  const shape = new THREE.Shape();
  shape.moveTo(-d / 2, 0);
  shape.lineTo(d / 2, 0);
  shape.lineTo(d / 2, h);
  shape.closePath();
  const g = new THREE.ExtrudeGeometry(shape, { depth: w, bevelEnabled: false });
  g.translate(0, 0, -w / 2);
  g.rotateY(-Math.PI / 2);
  return cleanGeometry(g);
}

/** Extrude any 2D shape (XY plane) along Z with a soft bevel, centered on Z. */
export function extrude(shape: THREE.Shape, depth: number, bevel = 0.03, curveSegments = 10, convex = false) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.001, depth - bevel * 2),
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments,
  });
  g.translate(0, 0, -depth / 2 + bevel);
  return markKind(cleanGeometry(g), convex ? 0 : 1);
}

/** Wall slab with a round-topped arch opening. Base on y = 0. */
export function archWall(w: number, h: number, d: number, openW: number, openH: number) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0);
  s.lineTo(w / 2, 0);
  s.lineTo(w / 2, h);
  s.lineTo(-w / 2, h);
  s.closePath();
  const r = openW / 2;
  const hole = new THREE.Path();
  hole.moveTo(-r, 0);
  hole.lineTo(-r, openH - r);
  hole.absarc(0, openH - r, r, Math.PI, 0, true);
  hole.lineTo(r, 0);
  hole.closePath();
  s.holes.push(hole);
  return extrude(s, d, 0.03, 14);
}

/** Free-standing semicircular arch (two legs + curved top). Base on y = 0. */
export function arch(w: number, h: number, d: number, thickness: number) {
  const r = w / 2;
  const ri = r - thickness;
  const legH = h - r;
  const s = new THREE.Shape();
  s.moveTo(-r, 0);
  s.lineTo(-r, legH);
  s.absarc(0, legH, r, Math.PI, 0, true);
  s.lineTo(r, 0);
  s.lineTo(ri, 0);
  s.lineTo(ri, legH);
  s.absarc(0, legH, ri, 0, Math.PI, false);
  s.lineTo(-ri, 0);
  s.closePath();
  return extrude(s, d, 0.03, 16);
}

/** Gable roof (triangular prism) spanning X, ridge along Z. Base on y = 0. */
export function gableRoof(w: number, d: number, h: number, thick = 0.12) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0);
  s.lineTo(0, h);
  s.lineTo(w / 2, 0);
  s.lineTo(w / 2 - thick, 0);
  s.lineTo(0, h - thick * 1.4);
  s.lineTo(-w / 2 + thick, 0);
  s.closePath();
  return extrude(s, d, 0.03, 2);
}

/** Solid triangular prism (pediment, gable wall): base w on y = 0, apex at h, depth d along Z. */
export function prism(w: number, h: number, d: number) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0);
  s.lineTo(w / 2, 0);
  s.lineTo(0, h);
  s.closePath();
  return extrude(s, d, 0.03, 2, true);
}

/** Pyramid hip roof (square base, scaled later for rectangles). Base on y = 0. */
export function hipRoof(w: number, d: number, h: number) {
  const g = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1);
  g.rotateY(Math.PI / 4);
  g.translate(0, 0.5, 0);
  g.scale(w, h, d);
  return cleanGeometry(g);
}

/** Subdivided box (enough vertices for smooth per-vertex effects like water foam). */
export function slab(w: number, h: number, d: number, segW = 8, segD = 8) {
  return cleanGeometry(new THREE.BoxGeometry(w, h, d, segW, 1, segD));
}

/**
 * Flat ground slab spanning [x0,x1]×[z0,z1] with rectangular holes, top at y = 0.
 * A single closed mesh, so there are no outline seams between ground tiles.
 */
export function groundWithHoles(x0: number, x1: number, z0: number, z1: number, holes: { x0: number; x1: number; z0: number; z1: number }[], depth = 2) {
  const s = new THREE.Shape();
  s.moveTo(x0, -z0);
  s.lineTo(x1, -z0);
  s.lineTo(x1, -z1);
  s.lineTo(x0, -z1);
  s.closePath();
  for (const h of holes) {
    const p = new THREE.Path();
    p.moveTo(h.x0, -h.z0);
    p.lineTo(h.x0, -h.z1);
    p.lineTo(h.x1, -h.z1);
    p.lineTo(h.x1, -h.z0);
    p.closePath();
    s.holes.push(p);
  }
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false });
  g.rotateX(-Math.PI / 2);
  g.translate(0, -depth, 0);
  return markKind(cleanGeometry(g), holes.length ? 1 : 0);
}

/** Disc with concentric rings on top (for radial per-vertex effects like water foam). */
export function ringedDisc(r: number, h = 0.04, rings = 6, radial = 32) {
  const pts: THREE.Vector2[] = [new THREE.Vector2(0, -h / 2), new THREE.Vector2(r, -h / 2)];
  for (let i = rings; i >= 0; i--) pts.push(new THREE.Vector2(Math.max(0.0001, (r * i) / rings), h / 2));
  return cleanGeometry(new THREE.LatheGeometry(pts, radial));
}

/** Thin disc (water surfaces, rugs, plates). */
export function disc(r: number, h = 0.02, radial = 24) {
  return cleanGeometry(new THREE.CylinderGeometry(r, r, h, radial));
}
