/**
 * Per-level features:
 *  - HiddenTarsi: Tarsi hides once in every level; find him (E) and he follows you.
 *  - ZoneMarkers: glowing rings where a "place a photo here" objective wants a photo.
 *  - TikbalangLoop: an endlessly repeating street until a photo of the exit is placed in it.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { create } from 'zustand';
import { registerInteractable } from '@/engine/interact';
import { registerPoi } from '@/engine/pois';
import { playerState, teleportPlayer } from '@/engine/playerState';
import { useGame } from '@/store/gameStore';
import { useMissions } from '@/store/missionStore';
import { activeSave, levelRecord, useSave } from '@/store/saveStore';
import { popup, toast } from '@/store/hudStore';
import { LAYER_NO_PHOTO } from '@/photo/thumbnail';
import { sfx } from '@/audio/sfx';
import { buildTarsi } from '@/characters/Tarsi3D';
import { equippedNow } from '@/game/cosmetics';
import { activeZones } from './missions';
import { emit, subscribe } from './progressEvents';
import { sparkleBurst } from './Sparkles';
import type { LevelDef } from '@/levels/types';

/** Whether Tarsi is with the player in the current level (companion visibility). */
export const useTarsiState = create<{ withPlayer: boolean }>()(() => ({ withPlayer: true }));

export function HiddenTarsi({ level }: { level: LevelDef }) {
  const epoch = useGame((s) => s.levelEpoch);
  const resetKey = useGame((s) => s.resetKey);
  const [found, setFound] = useState(false);
  const t = useMemo(() => {
    const m = buildTarsi(equippedNow('tarsi'));
    m.root.scale.setScalar(1.4);
    return m;
  }, []);
  const spot = level.tarsiSpot;
  const pos = useMemo(() => (spot ? new THREE.Vector3(...spot) : new THREE.Vector3()), [spot]);

  useEffect(() => {
    const already = !!activeSave() && levelRecord(activeSave()!, level.id).tarsiFound;
    const hiding = !!spot && !already;
    setFound(!hiding);
    useTarsiState.setState({ withPlayer: !hiding });
    // Only for the level being entered (a level switch briefly re-runs this for the old one).
    if (!hiding || useGame.getState().levelId !== level.id) return;
    const t = window.setTimeout(() => toast('info', 'Nasaan si Tarsi?', 'Nagtago si Tarsi sa lugar na ito. Hanapin mo siya!'), 3500);
    return () => window.clearTimeout(t);
  }, [level, spot, epoch, resetKey]);

  useEffect(() => {
    if (!spot || found) return;
    const take = () => {
      setFound(true);
      useTarsiState.setState({ withPlayer: true });
      const at = pos.clone().add(new THREE.Vector3(0, 0.8, 0));
      popup(at, 'Tarsi found!', '#ffc93c');
      sparkleBurst(at, 0xffc93c, 40);
      sfx.place();
      useSave.getState().update((s) => {
        const rec = levelRecord(s, level.id);
        return { levels: { ...s.levels, [level.id]: { ...rec, tarsiFound: true } }, piso: s.piso + 50 };
      });
      toast('reward', 'Nahanap mo si Tarsi!', '+₱50 · Sasama na siya sa \'yo.');
      emit({ type: 'tarsiFound', levelId: level.id });
    };
    const offI = registerInteractable({ id: 'hidden-tarsi', position: pos, radius: 3, prompt: 'Ayan ka pala, Tarsi!', onInteract: take });
    const offP = registerPoi({ id: 'hidden-tarsi', pos, kind: 'tarsi' });
    return () => {
      offI();
      offP();
    };
  }, [spot, found, pos, level]);

  useFrame(({ clock }) => {
    if (!spot) return;
    const k = clock.elapsedTime;
    t.root.visible = !found;
    t.root.position.set(pos.x, pos.y + Math.max(0, Math.sin(k * 1.3)) * 0.25, pos.z);
    t.root.rotation.y = Math.sin(k * 0.6) * 0.8;
    t.head.rotation.z = Math.sin(k * 2.1) * 0.2;
  });

  useEffect(() => {
    t.root.traverse((o) => o.layers.set(LAYER_NO_PHOTO));
  }, [t]);

  if (!spot) return null;
  return <primitive object={t.root} />;
}

/** Pulsing rings on the ground where the main mission wants a photo placed. */
export function ZoneMarkers() {
  const missions = useMissions((s) => s.missions);
  const zones = useMemo(() => activeZones(), [missions]); // eslint-disable-line react-hooks/exhaustive-deps
  const mat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.4, 0.6), transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }),
    [],
  );
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    mat.opacity = 0.35 + Math.sin(clock.elapsedTime * 3) * 0.2;
    group.current?.children.forEach((c, i) => {
      c.rotation.y = clock.elapsedTime * 0.5 + i;
    });
  });
  return (
    <group ref={group}>
      {zones.map(({ id, zone }) => (
        <mesh key={id} position={[zone.pos[0], zone.pos[1] + 0.05, zone.pos[2]]} material={mat} layers={LAYER_NO_PHOTO}>
          <cylinderGeometry args={[zone.radius, zone.radius, 0.6, 32, 1, true]} />
        </mesh>
      ))}
    </group>
  );
}

/** The Tikbalang's trick: the street repeats forever until shown the way out. */
export function TikbalangLoop({ level }: { level: LevelDef }) {
  const loop = level.loop;
  const st = useRef({ broken: false, warned: false });
  const epoch = useGame((s) => s.levelEpoch);
  const resetKey = useGame((s) => s.resetKey);

  useEffect(() => {
    st.current = { broken: false, warned: false };
  }, [epoch, resetKey]);

  useEffect(() => {
    if (!loop) return;
    return subscribe((e) => {
      if (st.current.broken || e.type !== 'photoPlaced' || !e.tags.includes(loop.breakTag)) return;
      // The spell breaks when the way out is shown from INSIDE the loop.
      const p = playerState.position;
      const inLoop = p.x > loop.x0 && p.x < loop.x1 && p.z < loop.startZ && p.z > loop.triggerZ - 3;
      if (!inLoop) return;
      st.current.broken = true;
      sfx.place();
      toast('unlock', 'Nasira ang sumpa ng Tikbalang!', 'Nakita na ang daan palabas. Diretso lang!');
    });
  }, [loop]);

  useFrame(() => {
    if (!loop || st.current.broken || playerState.pendingTeleport) return;
    const p = playerState.position;
    if (p.x < loop.x0 || p.x > loop.x1 || p.z > loop.triggerZ || p.z < loop.triggerZ - 3) return;
    const v = playerState.velocity.clone();
    teleportPlayer(new THREE.Vector3(p.x, p.y, p.z + loop.period));
    playerState.velocity.copy(v); // seamless: keep walking
    if (!st.current.warned) {
      st.current.warned = true;
      sfx.undo();
      toast('warning', 'Teka... nandito na ako kanina?', 'Parang paulit-ulit ang kalye. Gawa ito ng Tikbalang!');
    }
  });
  return null;
}
