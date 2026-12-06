import { AnimatePresence, motion } from 'framer-motion';
import { FastForward, Navigation } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { playerState } from '@/engine/playerState';
import { useGame } from '@/store/gameStore';
import { useMap } from '@/game/mapState';
import { useRideHud } from '@/game/rideHud';
import { input } from '@/engine/input';

const SIZE = 200;
const MAP_SPAN = 68;

function Minimap() {
  const levelId = useGame((s) => s.levelId);
  const cameraMode = useGame((s) => s.cameraMode);
  const image = useMap((s) => s.levelId === levelId ? s.image : null);
  const bounds = useMap((s) => s.bounds);
  const rideLevel = useRideHud((s) => s.levelId);
  const rideModel = useRideHud((s) => s.model);
  const ridePosition = useRideHud((s) => s.position);
  const rideYaw = useRideHud((s) => s.yaw);
  // In third person the avatar faces its movement heading while the camera
  // can orbit independently. Point the map marker with the avatar, not camera.
  const playerHeading = cameraMode === 'third' ? playerState.bodyYaw : playerState.yaw;
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setTick((v) => v + 1), 120);
    return () => window.clearInterval(id);
  }, []);
  void tick;

  const [x0, z0, x1, z1] = bounds;
  const scale = SIZE / MAP_SPAN;
  const left = SIZE / 2 - (playerState.position.x - x0) * scale;
  const top = SIZE / 2 - (playerState.position.z - z0) * scale;
  const sameLevelRide = rideLevel === levelId;
  const vehicleIcon = rideModel === 'jeepney' ? '🚙' : rideModel === 'bangka' ? '🛶' : rideModel === 'kalesa' ? '🐴' : '';
  const jeepLeft = SIZE / 2 + (ridePosition[0] - playerState.position.x) * scale;
  const jeepTop = SIZE / 2 + (ridePosition[2] - playerState.position.z) * scale;
  return (
    <div aria-label="Minimap" className="pointer-events-none absolute bottom-3 left-3 z-20 h-[200px] w-[200px] overflow-hidden rounded-full border-[5px] border-ink/80 bg-[#82ad77] shadow-chunky">
      {image && <img alt="" src={image} draggable={false} className="absolute max-w-none" style={{ width: (x1 - x0) * scale, height: (z1 - z0) * scale, left, top }} />}
      {sameLevelRide && Math.abs(jeepLeft - SIZE / 2) < SIZE * 0.75 && Math.abs(jeepTop - SIZE / 2) < SIZE * 0.75 && (
        <span className="absolute z-10 -translate-x-1/2 -translate-y-1/2 text-base drop-shadow" style={{ left: jeepLeft, top: jeepTop, transform: `translate(-50%,-50%) rotate(${-rideYaw * 180 / Math.PI}deg)` }} aria-label="Jeep">
          {vehicleIcon}
        </span>
      )}
      <span className="absolute left-1/2 top-1/2 z-20" style={{ transform: `translate(-50%,-50%) rotate(${-playerHeading * 180 / Math.PI}deg)` }} aria-label="Manlalaro">
        <Navigation className="h-6 w-6 fill-jeep-blue text-white drop-shadow" />
      </span>
      <span className="absolute bottom-4 left-0 right-0 z-20 mx-auto w-fit rounded-full bg-ink/70 px-2 py-0.5 text-[9px] font-extrabold text-white">Ikaw{sameLevelRide ? ` · ${vehicleIcon} Sasakyan` : ''}</span>
    </div>
  );
}

export function RideHud() {
  const screen = useGame((s) => s.screen);
  const canSkip = useRideHud((s) => s.canSkip);
  const destination = useRideHud((s) => s.destination);
  const [fading, setFading] = useState(false);
  const [busy, setBusy] = useState(false);
  const skipRef = useRef<() => void>(() => {});

  const skip = () => {
    if (busy || !useRideHud.getState().canSkip) return;
    setBusy(true);
    setFading(true);
    window.setTimeout(() => {
      useRideHud.getState().skip?.();
      window.setTimeout(() => setFading(false), 120);
      window.setTimeout(() => setBusy(false), 760);
    }, 320);
  };

  skipRef.current = skip;
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code !== 'Enter' || event.repeat || !useRideHud.getState().canSkip) return;
      event.preventDefault();
      skipRef.current();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  if (screen !== 'game') return null;
  return (
    <>
      {/* Phones: no minimap (it sits where the joystick goes); the Map button opens the full map. */}
      {!input.touch && <Minimap />}
      <AnimatePresence>
        {canSkip && (
          <motion.button
            type="button"
            onClick={skip}
            disabled={busy}
            className="pointer-events-auto absolute bottom-5 right-5 z-[45] flex items-center gap-2 rounded-2xl border-4 border-ink/80 bg-jeep-yellow px-4 py-2 font-display font-extrabold text-ink shadow-chunky hover:bg-white disabled:opacity-60"
            initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }}
          >
            <FastForward className="h-5 w-5" />
            Laktawan papuntang {destination}
            <span className="rounded-md border-2 border-ink/30 bg-white/70 px-1.5 py-0.5 text-xs">Enter</span>
          </motion.button>
        )}
      </AnimatePresence>
      <motion.div aria-hidden className="pointer-events-none absolute inset-0 z-[46] bg-black" animate={{ opacity: fading ? 1 : 0 }} transition={{ duration: 0.32 }} />
    </>
  );
}
