/**
 * Collectibles: spinning Piso coins, glowing Liwanag orbs and film refills.
 * Collected ids are remembered per level in the save so coins don't respawn.
 */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { playerState } from '@/engine/playerState';
import { registerPoi } from '@/engine/pois';
import { useGame } from '@/store/gameStore';
import { usePhotoUI } from '@/store/photoStore';
import { activeSave, levelRecord, useSave } from '@/store/saveStore';
import { popup, toast } from '@/store/hudStore';
import { LAYER_NO_PHOTO } from '@/photo/thumbnail';
import { sfx } from '@/audio/sfx';
import { sparkleBurst } from './Sparkles';
import { onCollect } from './progressEvents';

export interface CollectibleDef {
  id: string;
  kind: 'piso' | 'liwanag' | 'film';
  pos: [number, number, number];
  value?: number;
}

const coinMat = new THREE.MeshToonMaterial({ color: 0xffc93c, emissive: 0x8a5a10, emissiveIntensity: 0.35 });
const coinEdge = new THREE.MeshToonMaterial({ color: 0xd9962a });
const orbMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 2.2, 2.6), toneMapped: false });
const filmMat = new THREE.MeshToonMaterial({ color: 0x2b2b30 });
const filmLabel = new THREE.MeshToonMaterial({ color: 0xe23b3b });

/** Already-collected coins/orbs come back as see-through "ghosts": they still
 * count for challenges on replays but don't pay out again. */
const ghostMat = new THREE.MeshBasicMaterial({ color: 0xfff6d8, transparent: true, opacity: 0.38, depthWrite: false });

function CollectibleMesh({ def, ghost, onTaken }: { def: CollectibleDef; ghost: boolean; onTaken: () => void }) {
  const ref = useRef<THREE.Group>(null);
  const taken = useRef(false);
  const base = useMemo(() => new THREE.Vector3(...def.pos), [def]);
  const m = (mat: THREE.Material) => (ghost ? ghostMat : mat);

  useEffect(() => {
    ref.current?.traverse((o) => o.layers.set(LAYER_NO_PHOTO));
    if (def.kind === 'liwanag' && !ghost) return registerPoi({ id: `col:${def.id}`, pos: base, kind: 'mission' });
  }, [def, base, ghost]);

  useFrame(({ clock }) => {
    const g = ref.current;
    if (!g || taken.current) return;
    const t = clock.elapsedTime + base.x;
    g.rotation.y = t * 2.2;
    g.position.set(base.x, base.y + 0.55 + Math.sin(t * 2.5) * 0.12, base.z);
    const p = playerState.position;
    const dx = p.x - base.x;
    const dz = p.z - base.z;
    const dy = p.y + 0.8 - (base.y + 0.55);
    if (dx * dx + dz * dz < 1.1 * 1.1 && Math.abs(dy) < 1.4) {
      taken.current = true;
      g.visible = false;
      onTaken();
    }
  });

  return (
    <group ref={ref}>
      {def.kind === 'piso' && (
        <>
          <mesh material={m(coinMat)} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.32, 0.32, 0.07, 20]} />
          </mesh>
          <mesh material={m(coinEdge)} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.32, 0.04, 6, 20]} />
          </mesh>
          <mesh material={m(coinEdge)} position={[0, 0, 0.04]}>
            <boxGeometry args={[0.08, 0.3, 0.01]} />
          </mesh>
        </>
      )}
      {def.kind === 'liwanag' && (
        <>
          <mesh material={m(orbMat)}>
            <icosahedronGeometry args={[0.28, 1]} />
          </mesh>
          <mesh>
            <icosahedronGeometry args={[0.42, 1]} />
            <meshBasicMaterial color={0x9fe8ff} transparent opacity={0.25} depthWrite={false} toneMapped={false} />
          </mesh>
        </>
      )}
      {def.kind === 'film' && (
        <>
          <mesh material={m(filmMat)} castShadow>
            <cylinderGeometry args={[0.2, 0.2, 0.4, 14]} />
          </mesh>
          <mesh material={m(filmLabel)}>
            <cylinderGeometry args={[0.205, 0.205, 0.18, 14]} />
          </mesh>
        </>
      )}
    </group>
  );
}

export function Collectibles({ levelId, defs }: { levelId: string; defs: CollectibleDef[] }) {
  const resetKey = useGame((s) => s.resetKey);
  const epoch = useGame((s) => s.levelEpoch);
  // Snapshot of what was already collected when this run started.
  const got = useMemo(() => {
    const save = activeSave();
    return new Set(save ? levelRecord(save, levelId).coins : []);
  }, [levelId, resetKey, epoch]); // eslint-disable-line react-hooks/exhaustive-deps

  const take = (d: CollectibleDef, ghost: boolean) => {
    const at = new THREE.Vector3(d.pos[0], d.pos[1] + 0.6, d.pos[2]);
    if (ghost) {
      popup(at, '✓', '#fff6d8');
      sparkleBurst(at, 0xfff6d8, 12);
      sfx.select();
    } else if (d.kind === 'piso') {
      const v = d.value ?? 25;
      useSave.getState().update((s) => ({ piso: s.piso + v }));
      popup(at, `+${v} ₱`, '#ffc93c');
      sparkleBurst(at, 0xffc93c);
      sfx.pickup();
    } else if (d.kind === 'liwanag') {
      const v = d.value ?? 1;
      useSave.getState().update((s) => ({ liwanag: s.liwanag + v }));
      popup(at, `+${v} Liwanag`, '#9fe8ff');
      sparkleBurst(at, 0x9fe8ff, 50);
      sfx.place();
      toast('reward', 'Liwanag fragment!', 'Gamitin sa Workshop ni Lola.');
    } else {
      const v = d.value ?? 5;
      usePhotoUI.setState((s) => ({ film: Math.min(s.film + v, s.filmMax + 10) }));
      popup(at, `+${v} film`, '#ff8a3d');
      sparkleBurst(at, 0xff8a3d);
      sfx.pickup();
    }
    useSave.getState().update((s) => {
      const rec = levelRecord(s, levelId);
      if (d.kind === 'film') return {};
      return { levels: { ...s.levels, [levelId]: { ...rec, coins: [...new Set([...rec.coins, d.id])] } } };
    });
    onCollect(levelId, d, ghost);
  };

  return (
    <>
      {defs.map((d) => {
        const ghost = d.kind !== 'film' && got.has(d.id);
        return <CollectibleMesh key={`${d.id}:${resetKey}:${epoch}`} def={d} ghost={ghost} onTaken={() => take(d, ghost)} />;
      })}
    </>
  );
}
