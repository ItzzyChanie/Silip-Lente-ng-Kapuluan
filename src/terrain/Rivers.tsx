/**
 * Rivers as one continuous water ribbon along a spline: the surface follows
 * the carved bed downhill (never stepping up), always sits below both banks,
 * turns to white foam where it drops (rapids), and is swimmable everywhere
 * along it (registered as a curved water volume).
 */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { playerState, respawnSafe } from '@/engine/playerState';
import { toast } from '@/store/hudStore';
import * as THREE from 'three';
import { ModelBuilder } from '@/art/builder';
import { worldMaterials } from '@/art/materials';
import { PAL } from '@/art/palette';
import { registerWater } from '@/engine/water';
import { LAYER_MAP, LAYER_NO_PHOTO } from '@/photo/thumbnail';

export interface RiverDef {
  line: [number, number][];
  /** Water width (narrower than the carved channel). */
  width: number;
  /** Desired surface height at a point (before bank clamping). */
  surface: (x: number, z: number) => number;
  /** Terrain height (banks), to keep the water below them. */
  ground: (x: number, z: number) => number;
  swim?: boolean;
  /** Where another channel joins ([x, z, radius]): its low ground there is water, not a bank to stay under. */
  junctions?: [number, number, number][];
  /** The sea it flows into: the water never drops below this level (it meets the sea flush). */
  floor?: number;
}

interface Sample {
  x: number;
  z: number;
  nx: number;
  nz: number;
  y: number;
  foam: number;
  /** Half-widths of the water to the +normal / −normal side (reach the banks). */
  hl: number;
  hr: number;
  /** Sides (+normal, −normal) that never meet a bank (a junction or open water): tucked at the nominal width. */
  open: [boolean, boolean];
}

/** Largest drop between neighbouring samples (1.5 m apart); bigger drops become ramps, not stair steps. */
const MAX_DROP = 0.25;

export function sampleRiver(r: RiverDef, step = 1.5): Sample[] {
  const out: Sample[] = [];
  for (let i = 0; i < r.line.length - 1; i++) {
    const [ax, az] = r.line[i];
    const [bx, bz] = r.line[i + 1];
    const len = Math.hypot(bx - ax, bz - az);
    const dx = (bx - ax) / len;
    const dz = (bz - az) / len;
    for (let d = 0; d < len - 1e-6; d += step) out.push({ x: ax + dx * d, z: az + dz * d, nx: dz, nz: -dx, y: 0, foam: 0, hl: 0, hr: 0, open: [false, false] });
  }
  const [lx, lz] = r.line[r.line.length - 1];
  const p = out[out.length - 1];
  out.push({ x: lx, z: lz, nx: p.nx, nz: p.nz, y: 0, foam: 0, hl: 0, hr: 0, open: [false, false] });
  // Surface: wanted height, clamped below both banks. A side no higher than the riverbed is not a
  // bank but an opening (another channel joining): it must not drag the whole river down.
  for (const s of out) {
    if (r.junctions?.some(([jx, jz, jr]) => Math.hypot(s.x - jx, s.z - jz) < jr)) {
      s.y = r.surface(s.x, s.z);
      continue;
    }
    const bed = r.ground(s.x, s.z);
    const sides = [r.ground(s.x + s.nx * r.width * 0.55, s.z + s.nz * r.width * 0.55), r.ground(s.x - s.nx * r.width * 0.55, s.z - s.nz * r.width * 0.55)].filter((h) => h > bed + 0.3);
    const bank = sides.length ? Math.min(...sides) : Infinity;
    s.y = Math.min(r.surface(s.x, s.z), bank - 0.35);
  }
  // Water only flows downhill: make it monotonic in the flow direction.
  const down = out[0].y > out[out.length - 1].y;
  const seq = down ? out : [...out].reverse();
  for (let i = 1; i < seq.length; i++) seq[i].y = Math.min(seq[i].y, seq[i - 1].y);
  // No stair steps on sloping ground: a big drop becomes a ramp (upstream water is lowered toward it).
  for (let i = seq.length - 2; i >= 0; i--) seq[i].y = Math.min(seq[i].y, seq[i + 1].y + MAX_DROP);
  for (let i = 1; i < seq.length; i++) seq[i].foam = THREE.MathUtils.clamp((seq[i - 1].y - seq[i].y) / 0.6, 0, 0.9);
  // Never below the riverbed itself, nor below the sea it flows into.
  for (const s of out) s.y = Math.max(s.y, r.ground(s.x, s.z) + 0.25, r.floor ?? -Infinity);
  // Spread the foam a little downstream.
  for (let i = seq.length - 1; i > 1; i--) seq[i].foam = Math.max(seq[i].foam, seq[i - 1].foam * 0.7, seq[i - 2].foam * 0.4);
  // Reach the banks: on each side, the water spreads until the ground rises above it, and tucks
  // a little under the bank. No dry strip below the waterline, no floating sheet edge.
  const maxHalf = r.width / 2 + 10;
  for (const s of out) {
    for (const side of [1, -1] as const) {
      let half = -1;
      for (let t = 0.5; t <= maxHalf; t += 0.5) {
        if (r.ground(s.x + s.nx * t * side, s.z + s.nz * t * side) >= s.y + 0.02) {
          half = t + 0.5;
          break;
        }
      }
      // Never met a bank (a junction / open water): stop at the river's own width, don't sprawl.
      const open = half < 0;
      if (open) half = r.width / 2 + 1;
      if (side > 0) {
        s.hl = Math.max(half, 1);
        s.open[0] = open;
      } else {
        s.hr = Math.max(half, 1);
        s.open[1] = open;
      }
    }
  }
  return out;
}

function ribbonGeometry(samples: Sample[]) {
  // Three columns across (bank, center, bank): the water shader reads `sway`
  // as foam, so banks get a soft edge and rapids turn white.
  const pos: number[] = [];
  const foam: number[] = [];
  const across = [1, 0, -1];
  for (let i = 0; i < samples.length - 1; i++) {
    const a = samples[i];
    const b = samples[i + 1];
    for (let c = 0; c < 2; c++) {
      const u0 = across[c];
      const u1 = across[c + 1];
      const v = (s: Sample, u: number) => { const h = u > 0 ? s.hl : s.hr; return [s.x + s.nx * h * u, s.y, s.z + s.nz * h * u, Math.min(1, Math.abs(u) * 0.4 + s.foam)]; };
      const quad = [v(a, u0), v(a, u1), v(b, u0), v(b, u1)];
      for (const k of [0, 1, 2, 1, 3, 2]) {
        pos.push(quad[k][0], quad[k][1], quad[k][2]);
        foam.push(quad[k][3]);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  // Through the builder so the water shader gets its attributes.
  const b = new ModelBuilder(7);
  b.add(g, { color: PAL.water, mat: 'water', jitter: 0, collide: false, outline: false, swayFn: () => 0 });
  const built = b.build()[0].geometry;
  const sway = built.attributes.sway as THREE.BufferAttribute | undefined;
  if (sway) for (let i = 0; i < Math.min(sway.count, foam.length); i++) sway.setX(i, foam[i]);
  return built;
}

/** Is (x, z) over the water (within the sample's half-width on that side)? */
function inWater(samples: Sample[], x: number, z: number) {
  const n = nearest(samples, x, z);
  const side = (x - n.s.x) * n.s.nx + (z - n.s.z) * n.s.nz;
  return { n, inside: Math.abs(side) <= (side >= 0 ? n.s.hl : n.s.hr) };
}

function nearest(samples: Sample[], x: number, z: number) {
  let best = 0;
  let bd = Infinity;
  for (let i = 0; i < samples.length; i++) {
    const d = (samples[i].x - x) ** 2 + (samples[i].z - z) ** 2;
    if (d < bd) {
      bd = d;
      best = i;
    }
  }
  return { s: samples[best], d: Math.sqrt(bd) };
}

function River({ def }: { def: RiverDef }) {
  const samples = useMemo(() => sampleRiver(def), [def]);
  const mesh = useMemo(() => {
    const m = new THREE.Mesh(ribbonGeometry(samples), worldMaterials().water);
    m.layers.set(LAYER_NO_PHOTO);
    m.layers.enable(LAYER_MAP);
    m.receiveShadow = true;
    return m;
  }, [def, samples]);
  useEffect(() => () => mesh.geometry.dispose(), [mesh]);
  useEffect(() => {
    const xs = samples.map((s) => s.x);
    const zs = samples.map((s) => s.z);
    const pad = def.width / 2 + 11;
    const off = registerWater({
      min: [Math.min(...xs) - pad, Math.min(...zs) - pad],
      max: [Math.max(...xs) + pad, Math.max(...zs) + pad],
      surface: () => samples[0].y,
      swim: def.swim !== false,
      contains: (x, z) => inWater(samples, x, z).inside,
      surfaceAt: (x, z) => nearest(samples, x, z).s.y,
    });
    return () => {
      off();
    };
  }, [def, samples]);
  // A strong current (no swimming): falling in sends you back to safe ground.
  const cool = useRef(0);
  useFrame((_, dt) => {
    if (def.swim !== false) return;
    cool.current = Math.max(0, cool.current - dt);
    const p = playerState.position;
    if (cool.current > 0 || playerState.ride) return;
    const { n, inside } = inWater(samples, p.x, p.z);
    if (inside && p.y < n.s.y - 0.4) {
      cool.current = 1.5;
      toast('warning', 'Malakas ang agos!', 'Hindi ligtas lumangoy dito. Ibinalik kita sa pampang.');
      respawnSafe();
    }
  });
  return <primitive object={mesh} />;
}

export function Rivers({ defs }: { defs: RiverDef[] }) {
  return (
    <>
      {defs.map((d, i) => (
        <River key={i} def={d} />
      ))}
    </>
  );
}
