/**
 * Map screen (M): the level from above with every registry place, you, the
 * current objective, Liwanag Portal, and the collectibles near places you've
 * explored. Visited viewpoints can be fast-travelled to.
 */
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { LocateFixed, MapPin, Minus, Navigation, Plus } from 'lucide-react';
import { CloseButton, ScrollArea, useBackdropDismiss } from '../kit';
import { forTouch } from '../touchText';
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
import { useHudUnzoom } from './TouchControls';

const MAX_ZOOM = 5;
/** Minor places (stalls, signs) only get a label once zoomed in this far. */
const MINOR_ZOOM = 2;
/** Width of the side panel (title, current goal, fast travel) in rem. */
const SIDE_REM = 15;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** Map view: zoom 1 = whole level; (cx, cy) = view center as fractions of the level. */
type View = { z: number; cx: number; cy: number };
function clampView(v: View): View {
  const z = clamp(v.z, 1, MAX_ZOOM);
  const h = 0.5 / z;
  return { z, cx: clamp(v.cx, h, 1 - h), cy: clamp(v.cy, h, 1 - h) };
}
/** Zoom to `z` keeping the level point under screen fraction (sx, sy) in place. */
function zoomAt(v: View, z: number, sx = 0.5, sy = 0.5): View {
  const fx = v.cx + (sx - 0.5) / v.z;
  const fy = v.cy + (sy - 0.5) / v.z;
  const nz = clamp(z, 1, MAX_ZOOM);
  return clampView({ z: nz, cx: fx - (sx - 0.5) / nz, cy: fy - (sy - 0.5) / nz });
}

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
  const [view, setView] = useState<View>({ z: 1, cx: 0.5, cy: 0.5 });
  const box = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  // Phones shrink the HUD; the map is shown at full size so names stay readable.
  const unzoom = useHudUnzoom();
  useEffect(() => {
    if (!open) return;
    setView({ z: 1, cx: 0.5, cy: 0.5 });
    pointers.current.clear();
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
  /** Level (x, z) → position inside the map box at the current zoom/pan. */
  const at = (x: number, z: number) => ({
    left: `${(((x - x0) / W - view.cx) * view.z + 0.5) * 100}%`,
    top: `${(((z - z0) / H - view.cy) * view.z + 0.5) * 100}%`,
  });
  const frac = (clientX: number, clientY: number) => {
    const r = box.current!.getBoundingClientRect();
    return { sx: (clientX - r.left) / r.width, sy: (clientY - r.top) / r.height, w: r.width, h: r.height };
  };
  const centerOnMe = () => setView((v) => clampView({ ...v, z: Math.max(v.z, 2.5), cx: (playerState.position.x - x0) / W, cy: (playerState.position.z - z0) / H }));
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
  const dismiss = useBackdropDismiss(closeOverlay);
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
        <motion.div className="pointer-events-auto absolute inset-0 z-40 flex items-center justify-center bg-ink/60" style={unzoom} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} {...dismiss}>
          <div className="card relative flex max-w-[96vw] gap-4 p-4 pt-6 short:gap-3 short:p-3 short:pt-5">
            <div className="jeep-stripe absolute inset-x-0 top-0 h-3 rounded-t-3xl" />
            <div
              ref={box}
              className={`relative flex-none select-none overflow-hidden rounded-2xl border-4 border-ink/80 bg-[#9ac78a] ${view.z > 1 ? 'cursor-grab active:cursor-grabbing' : ''}`}
              // Sized from the level's real shape so the map is never stretched:
              // as tall as the screen allows, narrower if the side panel needs room.
              style={{ aspectRatio: `${W} / ${H}`, width: `min(calc(96vw - ${SIDE_REM + 3}rem), calc((94vh - 3rem) * ${W / H}))`, touchAction: 'none' }}
              onWheel={(e) => {
                const { sx, sy } = frac(e.clientX, e.clientY);
                setView((v) => zoomAt(v, v.z * (e.deltaY < 0 ? 1.25 : 0.8), sx, sy));
              }}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
              }}
              onPointerMove={(e) => {
                const ps = pointers.current;
                const prev = ps.get(e.pointerId);
                if (!prev) return;
                if (ps.size >= 2) {
                  // Pinch: zoom by the change in finger distance, around their midpoint.
                  const [a, b] = [...ps.entries()].map(([id, p]) => (id === e.pointerId ? { x: e.clientX, y: e.clientY } : p));
                  const [a0, b0] = [...ps.values()];
                  const d0 = Math.hypot(a0.x - b0.x, a0.y - b0.y);
                  const d1 = Math.hypot(a.x - b.x, a.y - b.y);
                  const { sx, sy } = frac((a.x + b.x) / 2, (a.y + b.y) / 2);
                  if (d0 > 10) setView((v) => zoomAt(v, v.z * (d1 / d0), sx, sy));
                } else {
                  // Drag: pan.
                  const { w, h } = frac(e.clientX, e.clientY);
                  const dx = e.clientX - prev.x;
                  const dy = e.clientY - prev.y;
                  setView((v) => clampView({ ...v, cx: v.cx - dx / (w * v.z), cy: v.cy - dy / (h * v.z) }));
                }
                ps.set(e.pointerId, { x: e.clientX, y: e.clientY });
              }}
              onPointerUp={(e) => pointers.current.delete(e.pointerId)}
              onPointerCancel={(e) => pointers.current.delete(e.pointerId)}
            >
              {image && (
                <img
                  src={image}
                  className="pointer-events-none absolute max-w-none object-fill"
                  draggable={false}
                  style={{ width: `${view.z * 100}%`, height: `${view.z * 100}%`, left: `${(0.5 - view.cx * view.z) * 100}%`, top: `${(0.5 - view.cy * view.z) * 100}%` }}
                />
              )}
              {(level.places ?? []).filter((p) => !p.minor || view.z >= MINOR_ZOOM).map((p) => (
                <div key={p.id} className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full border-[1.5px] border-ink/60 px-1 font-bold leading-[14px] text-ink ${p.minor ? 'bg-white/70 text-[8px]' : 'bg-capiz/90 text-[9px]'}`} style={at(p.pos[0], p.pos[2])}>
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
              <div className="absolute right-2 top-2 flex flex-col gap-1.5" onPointerDown={(e) => e.stopPropagation()}>
                {([
                  ['Mag-zoom in', <Plus key="i" className="h-5 w-5" />, () => setView((v) => zoomAt(v, v.z * 1.5))],
                  ['Mag-zoom out', <Minus key="o" className="h-5 w-5" />, () => setView((v) => zoomAt(v, v.z / 1.5))],
                  ['Nasaan ako?', <LocateFixed key="c" className="h-5 w-5" />, centerOnMe],
                ] as const).map(([label, icon, fn]) => (
                  <button key={label} type="button" aria-label={label} title={label} className="flex h-9 w-9 items-center justify-center rounded-xl border-[3px] border-ink/70 bg-white shadow-chunky active:bg-jeep-yellow" onClick={fn}>
                    {icon}
                  </button>
                ))}
              </div>
            </div>
            {/* Side panel: as tall as the map (never taller), scrolls with the ↓ arrow. */}
            <div className="relative flex-none" style={{ width: `${SIDE_REM}rem` }}>
              <div className="absolute inset-0 flex flex-col">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="font-display text-2xl font-extrabold leading-tight text-jeep-red short:text-xl">Mapa</h2>
                    <p className="truncate font-display font-bold leading-tight text-narra short:text-sm">{level.name}</p>
                  </div>
                  <CloseButton onClose={closeOverlay} label="Isara ang mapa" />
                </div>
                <ScrollArea wrapClassName="mt-2 flex-1" className="flex h-full flex-col gap-2 pb-1 short:gap-1.5">
                  {cur && (
                    <div className="rounded-2xl border-2 border-jeep-red/40 bg-white p-2 text-sm short:text-xs">
                      <p className="font-extrabold text-jeep-red">Ngayon:</p>
                      <p>{forTouch(cur.def.text)}</p>
                      {target?.name && <p className="mt-1 font-bold text-jeep-blue">📍 {target.name}</p>}
                    </div>
                  )}
                  <p className="mt-1 font-extrabold leading-tight short:text-sm">Fast travel (mga natanaw mo na)</p>
                  {(level.places ?? []).filter((p) => p.travel).map((p) => (
                    <button key={p.id} className="btn-ghost justify-start text-left text-sm disabled:opacity-40" disabled={!viewpoints.has(p.id)} onClick={() => travel(p.id)}>
                      {ICON[p.icon]} {p.name}
                      {!viewpoints.has(p.id) && <span className="ml-1 text-[10px]">(puntahan muna)</span>}
                    </button>
                  ))}
                  <p className="mt-auto text-xs font-bold text-ink/60 short:text-[10px] short:leading-snug">{input.touch ? 'Pinch o +/− para mag-zoom · i-drag para gumalaw' : 'Scroll o +/− para mag-zoom · i-drag para gumalaw · M / Esc para isara'} · ● Piso ● Liwanag ● Film (sa mga napuntahan mo)</p>
                </ScrollArea>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
