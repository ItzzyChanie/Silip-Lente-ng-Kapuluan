/**
 * Map screen (M): the level from above with every registry place, you, the
 * current objective, Liwanag Portal, and the collectibles near places you've
 * explored. Visited viewpoints can be fast-travelled to.
 */
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { MapPin, Navigation, X } from 'lucide-react';
import * as THREE from 'three';
import { playerState, teleportPlayer } from '@/engine/playerState';
import { input } from '@/engine/input';
import { useHud } from '@/store/hudStore';
import { useGame } from '@/store/gameStore';
import { activeSave, levelRecord } from '@/store/saveStore';
import { getLevel } from '@/levels/registry';
import { ICON } from '@/game/WorldLabels';
import { currentObjective, objectiveTarget } from '@/game/guidance';
import { explored, useMap } from '@/game/mapState';
import { sfx } from '@/audio/sfx';
import { useRideHud } from '@/game/rideHud';

export function closeOverlay() {
  useHud.setState({ overlay: null });
  input.requestLock();
}

export function MapScreen() {
  const open = useHud((s) => s.overlay === 'map');
  const levelId = useGame((s) => s.levelId);
  const cameraMode = useGame((s) => s.cameraMode);
  const image = useMap((s) => s.image);
  const bounds = useMap((s) => s.bounds);
  const [, tick] = useState(0);
  useEffect(() => {
    if (!open) return;
    const id = window.setInterval(() => tick((t) => t + 1), 300);
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'KeyM' || e.code === 'Escape') closeOverlay();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearInterval(id);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);
  const level = getLevel(levelId);
  const [x0, z0, x1, z1] = bounds;
  const W = x1 - x0;
  const H = z1 - z0;
  const at = (x: number, z: number) => ({ left: `${((x - x0) / W) * 100}%`, top: `${((z - z0) / H) * 100}%` });
  const P = playerState.position;
  const playerHeading = cameraMode === 'third' ? playerState.bodyYaw : playerState.yaw;
  const cur = open ? currentObjective() : null;
  const target = cur ? objectiveTarget(level, cur.def) : null;
  const save = activeSave();
  const got = new Set(save ? levelRecord(save, level.id).coins : []);
  const viewpoints = useMap.getState().viewpoints;
  const ride = useRideHud((s) => s.levelId === levelId ? s.position : null);
  const rideYaw = useRideHud((s) => s.yaw);
  const rideModel = useRideHud((s) => s.model);
  const travel = (id: string) => {
    const pl = level.places?.find((p) => p.id === id);
    if (!pl?.travel) return;
    teleportPlayer(new THREE.Vector3(...pl.travel), playerState.yaw);
    sfx.place();
    closeOverlay();
  };
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="pointer-events-auto absolute inset-0 z-40 flex items-center justify-center bg-ink/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="card flex max-h-[94vh] w-[min(96vw,1100px)] gap-4 p-4 pt-6">
            <div className="jeep-stripe absolute inset-x-0 top-0 h-3 rounded-t-3xl" />
            <div className="relative aspect-square max-h-[86vh] flex-1 overflow-hidden rounded-2xl border-4 border-ink/80 bg-[#9ac78a]" style={{ aspectRatio: `${W} / ${H}` }}>
              {image && <img src={image} className="absolute inset-0 h-full w-full object-fill" draggable={false} />}
              {(level.places ?? []).filter((p) => !p.minor).map((p) => (
                <div key={p.id} className="absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full border-2 border-ink/70 bg-capiz/90 px-1.5 text-[11px] font-extrabold leading-5 text-ink" style={at(p.pos[0], p.pos[2])}>
                  {ICON[p.icon]} {p.name}
                </div>
              ))}
              {(level.collectibles ?? []).filter((c) => !got.has(c.id) && explored(c.pos[0], c.pos[2])).map((c) => (
                <div key={c.id} className="absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-ink/80" style={{ ...at(c.pos[0], c.pos[2]), background: c.kind === 'piso' ? '#ffc93c' : c.kind === 'liwanag' ? '#9fe8ff' : '#ff8a3d' }} />
              ))}
              {level.goal && (
                <div className="absolute -translate-x-1/2 -translate-y-1/2 text-2xl drop-shadow" style={at(level.goal.pos[0], level.goal.pos[2])}>
                  ✨
                </div>
              )}
              {target && (
                <div className="absolute -translate-x-1/2 -translate-y-full text-jeep-red drop-shadow" style={at(target.pos.x, target.pos.z)}>
                  <MapPin className="h-8 w-8 fill-jeep-yellow" />
                </div>
              )}
              {ride && (
                <div title="Kinaroroonan ni Mang Kanor" className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-ink/80 bg-jeep-yellow px-1 text-base leading-5 shadow" style={at(ride[0], ride[2])}>
                  <span className="block" style={{ transform: `rotate(${-rideYaw * 180 / Math.PI}deg)` }}>{rideModel === 'jeepney' ? '🚙' : rideModel === 'bangka' ? '🛶' : '🐴'}</span>
                </div>
              )}
              <div className="absolute -translate-x-1/2 -translate-y-1/2" style={at(P.x, P.z)}>
                <Navigation className="h-7 w-7 fill-jeep-blue text-white drop-shadow" style={{ transform: `rotate(${(-playerHeading * 180) / Math.PI}deg)` }} />
              </div>
            </div>
            <div className="flex w-64 flex-col gap-2 overflow-y-auto">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-extrabold text-jeep-red">Mapa</h2>
                <button className="btn-ghost p-1" onClick={closeOverlay}>
                  <X className="h-5 w-5" />
                </button>
              </div>
              <p className="font-display font-bold text-narra">{level.name}</p>
              {cur && (
                <div className="rounded-2xl border-2 border-jeep-red/40 bg-white p-2 text-sm">
                  <p className="font-extrabold text-jeep-red">Ngayon:</p>
                  <p>{cur.def.text}</p>
                  {target?.name && <p className="mt-1 font-bold text-jeep-blue">📍 {target.name}</p>}
                </div>
              )}
              <p className="mt-1 font-extrabold">Fast travel (mga natanaw mo na)</p>
              {(level.places ?? []).filter((p) => p.travel).map((p) => (
                <button key={p.id} className="btn-ghost justify-start text-left text-sm disabled:opacity-40" disabled={!viewpoints.has(p.id)} onClick={() => travel(p.id)}>
                  {ICON[p.icon]} {p.name}
                  {!viewpoints.has(p.id) && <span className="ml-1 text-[10px]">(puntahan muna)</span>}
                </button>
              ))}
              <p className="mt-auto text-xs font-bold text-ink/60">M / Esc para isara · ● Piso ● Liwanag ● Film (sa mga napuntahan mo)</p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
