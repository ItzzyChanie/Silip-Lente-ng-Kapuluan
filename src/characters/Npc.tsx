/**
 * NPC: blocky rig + kinematic capsule, a routine (idle / path / circle),
 * floating name tag, bouncing "!" marker, ambient speech bubbles and an E
 * interaction that says a line and triggers a level action.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { activeGround } from '@/terrain/activeGround';
import { timeScale } from '@/engine/timeScale';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { CapsuleCollider, RigidBody, type RapierRigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { BlockyRig } from './rig';
import type { NpcDef } from './npcTypes';
import { registerInteractable } from '@/engine/interact';
import { registerPoi } from '@/engine/pois';
import { npcLive, tracking } from '@/game/guidance';
import { setFlag } from '@/game/levelScript';
import { claimTalkReward, npcMarker, talkState } from '@/game/talkStates';
import { useMissions } from '@/store/missionStore';
import { playerState, PLAYER_HALF_HEIGHT, PLAYER_RADIUS } from '@/engine/playerState';
import { LAYER_NO_PHOTO } from '@/photo/thumbnail';
import { sfx } from '@/audio/sfx';
import { useDialogue } from '@/game/dialogue';
import { emit } from '@/game/progressEvents';
import { usePhotoUI } from '@/store/photoStore';
import { session } from '@/photo/session';
import { activeSave, useSave } from '@/store/saveStore';
import { useSettings } from '@/store/settingsStore';
import { GRAPHICS } from '@/engine/graphics';

const _to = new THREE.Vector3();

export function Npc({ def, onAction }: { def: NpcDef; onAction?: (action: string, def: NpcDef) => void }) {
  const rig = useMemo(() => {
    const r = new BlockyRig(def.outfit);
    r.root.traverse((o) => o.layers.set(LAYER_NO_PHOTO));
    r.root.scale.setScalar(def.scale ?? 1);
    return r;
  }, [def]);
  const body = useRef<RapierRigidBody>(null);
  const [bubble, setBubble] = useState<string | null>(null);
  const [showTags, setShowTags] = useState(false);
  const showNames = useSettings((st) => st.showNpcNames);
  const showGuides = useSettings((st) => st.showGuides);
  const st = useRef({
    pos: new THREE.Vector3(...def.pos),
    yaw: def.yaw,
    target: 0,
    wait: 0,
    angle: (def.id.length * 1.7) % (Math.PI * 2),
    chatterT: 4 + Math.random() * 8,
    bubbleT: 0,
    speaking: false,
    near: false,
  });
  const ipos = useMemo(() => new THREE.Vector3(...def.pos), [def]);

  useEffect(() => () => rig.dispose(), [rig]);
  useEffect(() => {
    const pos = st.current.pos;
    npcLive.set(def.id, pos);
    return () => {
      if (npcLive.get(def.id) === pos) npcLive.delete(def.id);
    };
  }, [def]);
  // Marker follows the mission state ("!" → nothing / "✓" once their task is done).
  const missions = useMissions((m) => m.missions);
  const marker = useMemo(() => npcMarker(def), [def, missions]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!marker || marker === '✓') return;
    return registerPoi({ id: `npc:${def.id}`, pos: ipos, kind: 'npc', label: def.name });
  }, [def, ipos, marker]);

  // Interaction (E): face the player, say the line, trigger the action.
  useEffect(() => {
    if (!def.interact) return;
    return registerInteractable({
      id: `npc:${def.id}`,
      position: ipos,
      radius: 3.4 * Math.max(1, (def.scale ?? 1) * 0.8), // giants (the Kapre) can be talked to from further away
      prompt: def.interact.prompt,
      onInteract: () => {
        const s = st.current;
        rig.playEmote('wave');
        sfx.select();
        const it = def.interact!;
        // Condition-based talk: what they say depends on what's done.
        const ts = talkState(def);
        emit({ type: 'talk', npcId: def.id });
        const ui = usePhotoUI.getState();
        if (ui.selected !== null) {
          const held = session.photos.get(ui.slots[ui.selected]?.id ?? '');
          if (held) emit({ type: 'deliver', npcId: def.id, tags: held.tags });
        }
        if (ts) {
          claimTalkReward(def, ts);
          if (ts.setFlag) setFlag(ts.setFlag);
          if (ts.track) tracking.id = ts.track;
        }
        const dialogue = ts ? ts.dialogue : it.dialogue;
        if (dialogue) {
          useDialogue.getState().start(resolveDialogue(dialogue), (action) => onAction?.(action, def));
          return;
        }
        s.speaking = true;
        s.bubbleT = 3.5;
        setBubble(ts?.line ?? it.line);
        if (it.action) onAction?.(it.action, def);
      },
    });
  }, [def, ipos, onAction, rig]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.1) * timeScale.value;
    const s = st.current;
    const r = def.routine;
    let speed = 0;
    if (r.kind === 'path') {
      const pts = r.points;
      if (s.wait > 0) {
        s.wait -= dt;
      } else {
        const [tx, tz] = pts[s.target % pts.length];
        _to.set(tx - s.pos.x, 0, tz - s.pos.z);
        const d = _to.length();
        const v = r.speed ?? 1.3;
        if (d < 0.1) {
          s.target++;
          s.wait = r.pause ?? 2;
          if (r.emoteAtStops) rig.playEmote(r.emoteAtStops);
        } else {
          _to.normalize();
          s.pos.addScaledVector(_to, Math.min(d, v * dt));
          s.yaw = turn(s.yaw, Math.atan2(_to.x, _to.z), dt * 8);
          speed = v;
        }
      }
    } else if (r.kind === 'circle') {
      s.angle += (r.speed / r.radius) * dt;
      const nx = r.center[0] + Math.cos(s.angle) * r.radius;
      const nz = r.center[1] + Math.sin(s.angle) * r.radius;
      s.yaw = Math.atan2(nx - s.pos.x, nz - s.pos.z);
      s.pos.set(nx, s.pos.y, nz);
      speed = r.speed;
    } else if (r.kind === 'sit') {
      if (rig.emote !== 'sit') rig.playEmote('sit');
    } else if (r.emote && !rig.emote && Math.random() < dt * 0.25) {
      rig.playEmote(r.emote);
    }
    // Walkers follow the terrain.
    if (r.kind === 'path' || r.kind === 'circle') s.pos.y = activeGround(s.pos.x, s.pos.z, def.pos[1]);

    // Face the player when they're close and the NPC is standing still.
    const dx = playerState.position.x - s.pos.x;
    const dz = playerState.position.z - s.pos.z;
    const distSq = dx * dx + dz * dz;
    s.near = distSq < 14 * 14;
    const tagVisible = distSq < 24 * 24;
    // Far away: hidden and paused (big maps have many townsfolk).
    const farDist = GRAPHICS[useSettings.getState().graphics].npcDistance;
    const far = distSq > farDist * farDist;
    rig.root.visible = !far;
    rig.setFar(distSq > 28 * 28);
    if (tagVisible !== showTags) setShowTags(tagVisible);
    if (speed === 0 && distSq < 5 * 5) s.yaw = turn(s.yaw, Math.atan2(dx, dz), dt * 4);

    // Ambient chatter.
    if (s.bubbleT > 0) {
      s.bubbleT -= dt;
      if (s.bubbleT <= 0) {
        setBubble(null);
        s.speaking = false;
      }
    } else if (def.chatter?.length && s.near) {
      s.chatterT -= dt;
      if (s.chatterT < 0) {
        s.chatterT = 9 + Math.random() * 10;
        s.bubbleT = 3.5;
        setBubble(def.chatter[Math.floor(Math.random() * def.chatter.length)]);
      }
    }

    rig.root.position.copy(s.pos);
    rig.root.rotation.y = s.yaw;
    if (!far) rig.update({ locomotion: speed > 2.2 ? 'run' : speed > 0 ? 'walk' : 'idle', speed01: Math.min(1, speed / 4), sinceLand: 10, dt });
    ipos.set(s.pos.x, s.pos.y + 1, s.pos.z);
    body.current?.setNextKinematicTranslation({ x: s.pos.x, y: s.pos.y + PLAYER_HALF_HEIGHT + PLAYER_RADIUS, z: s.pos.z });
  });

  return (
    <>
      <RigidBody ref={body} type="kinematicPosition" colliders={false} position={[def.pos[0], def.pos[1] + PLAYER_HALF_HEIGHT + PLAYER_RADIUS, def.pos[2]]}>
        <CapsuleCollider args={[PLAYER_HALF_HEIGHT, PLAYER_RADIUS * 0.9]} />
      </RigidBody>
      <primitive object={rig.root}>
        {showTags && (
        <Html position={[0, 2.25, 0]} center zIndexRange={[15, 0]} style={{ pointerEvents: 'none' }}>
          <div className="flex select-none flex-col items-center gap-1">
            {bubble && (
              <div className="animate-[pop_0.25s_ease-out] relative max-w-[220px] rounded-2xl border-[3px] border-ink/80 bg-white px-3 py-1.5 text-center font-display text-sm font-bold leading-snug text-ink shadow-chunky">
                {bubble}
                <div className="absolute -bottom-[9px] left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-b-[3px] border-r-[3px] border-ink/80 bg-white" />
              </div>
            )}
            {marker && showGuides && !bubble && (
              <div className="animate-bounce font-display text-3xl font-extrabold text-jeep-yellow [-webkit-text-stroke:2px_#2a1f1a]">{marker}</div>
            )}
            {def.nameTag && showNames && (
              <div className="whitespace-nowrap rounded-full border-2 border-ink/70 bg-ink/70 px-2 py-0.5 font-display text-xs font-bold text-white">{def.name}</div>
            )}
          </div>
        </Html>
        )}
      </primitive>
    </>
  );
}

/** Some NPCs pick a script based on story progress. */
function resolveDialogue(id: string) {
  if (id !== 'lola') return id;
  const save = activeSave();
  if (save?.stats.lolaIntro) return 'lola-again';
  useSave.getState().update((s) => ({ stats: { ...s.stats, lolaIntro: 1 } }));
  return 'lola-intro';
}

function turn(from: number, to: number, k: number) {
  let d = to - from;
  d = Math.atan2(Math.sin(d), Math.cos(d));
  return from + d * Math.min(1, k);
}
