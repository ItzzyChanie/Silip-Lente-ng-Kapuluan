/**
 * Proper closed roofs: an overhanging gable shell with real thickness, solid
 * gable walls filling both ends (no see-through triangles), a ridge cap and
 * fascia boards along the gable edges. Ridge along Z, base at y = 0.
 */
import type { ModelBuilder, PartOpts, Xf } from '@/art/builder';
import { PAL } from '@/art/palette';
import * as S from '@/art/shapes';

export function closedGable(b: ModelBuilder, w: number, d: number, h: number, roof: PartOpts, wall: number, xf: Xf = {}, opts: { thick?: number; overhang?: number; fascia?: number } = {}) {
  const thick = opts.thick ?? 0.18;
  const oh = Math.min(opts.overhang ?? 0.35, w * 0.12, d * 0.12);
  b.at(xf, () => {
    b.add(S.gableRoof(w, d, h, thick), roof, {});
    // Gable walls under the overhang: both ends closed.
    const gw = w - oh * 2;
    const gh = (h * gw) / w - 0.02;
    b.add(S.prism(gw, gh, d - oh * 2), { color: wall, collide: roof.collide }, {});
    // Ridge cap.
    b.box(0.24, 0.14, d + 0.04, { color: roof.color, r: 0.03, collide: false, jitter: 0 }, { pos: [0, h - 0.03, 0] });
    // Fascia boards along the gable edges at both ends.
    const L = Math.hypot(w / 2, h);
    const a = Math.atan2(h, w / 2);
    for (const z of [-d / 2, d / 2])
      for (const s of [-1, 1]) b.box(L, 0.16, 0.06, { color: opts.fascia ?? PAL.narraDark, r: 0, collide: false, jitter: 0 }, { pos: [(s * w) / 4, h / 2 - 0.05, z], rot: [0, 0, -s * a] });
  });
}
