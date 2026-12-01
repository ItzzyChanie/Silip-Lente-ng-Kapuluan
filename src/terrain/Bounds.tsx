/**
 * Invisible walls. Only used behind something that visually explains why you
 * can't go further (dense trees, a row of houses, the sea, a cliff).
 */
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import type { LevelDef } from '@/levels/types';

export function Bounds({ walls }: { walls: NonNullable<LevelDef['walls']> }) {
  return (
    <RigidBody type="fixed" colliders={false}>
      {walls.map((w, i) => (
        <CuboidCollider
          key={i}
          args={[(w.max[0] - w.min[0]) / 2, (w.max[1] - w.min[1]) / 2, (w.max[2] - w.min[2]) / 2]}
          position={[(w.min[0] + w.max[0]) / 2, (w.min[1] + w.max[1]) / 2, (w.min[2] + w.max[2]) / 2]}
        />
      ))}
    </RigidBody>
  );
}
