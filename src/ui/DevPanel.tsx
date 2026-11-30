/**
 * Developer panel (toggle with the ` key): lighting presets, graphics presets,
 * physics debug view and respawn. Handy for testing the art toolkit.
 */
import { motion } from 'framer-motion';
import { Bug, RotateCcw, Sun, X } from 'lucide-react';
import { LIGHT_PRESETS, type LightPresetId } from '@/art/lightPresets';
import type { GraphicsPreset } from '@/engine/graphics';
import { respawnPlayer } from '@/engine/playerState';
import { input } from '@/engine/input';
import { useGame } from '@/store/gameStore';
import { useSettings } from '@/store/settingsStore';
import { STR } from '@/i18n/strings';
import { usePhotoUI } from '@/store/photoStore';
import { restartLevel } from '@/photo/actions';

export function DevPanel() {
  const open = useGame((s) => s.devPanel);
  const light = useGame((s) => s.lightPreset);
  const physicsDebug = useGame((s) => s.physicsDebug);
  const graphics = useSettings((s) => s.graphics);
  const showFps = useSettings((s) => s.showFps);
  const unlimitedFilm = usePhotoUI((s) => s.unlimitedFilm);
  if (!open) return null;
  const game = useGame.getState();
  const set = useSettings.getState().set;

  const chip = (active: boolean) =>
    `rounded-xl border-2 border-ink/70 px-2.5 py-1 text-sm font-bold capitalize ${active ? 'bg-jeep-yellow' : 'bg-white hover:bg-capiz'}`;

  return (
    <motion.div
      className="card absolute left-3 top-3 z-40 w-72 p-4"
      initial={{ x: -30, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-display text-xl font-bold">{STR.devPanel}</h2>
        <button className="rounded-lg p-1 hover:bg-ink/10" onClick={() => game.toggleDevPanel()} aria-label="Close">
          <X className="h-5 w-5" />
        </button>
      </div>
      <p className="mb-1 flex items-center gap-1 text-xs font-bold uppercase text-narra">
        <Sun className="h-3.5 w-3.5" /> {STR.lighting}
      </p>
      <div className="mb-3 flex flex-wrap gap-1.5">
        {(Object.keys(LIGHT_PRESETS) as LightPresetId[]).map((id) => (
          <button key={id} className={chip(id === light)} onClick={() => game.setLightPreset(id)}>
            {id}
          </button>
        ))}
      </div>
      <p className="mb-1 text-xs font-bold uppercase text-narra">{STR.graphics}</p>
      <div className="mb-3 flex gap-1.5">
        {(['low', 'medium', 'high'] as GraphicsPreset[]).map((g) => (
          <button key={g} className={chip(g === graphics)} onClick={() => set({ graphics: g })}>
            {g}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-1.5">
        <button className={chip(physicsDebug)} onClick={() => game.setPhysicsDebug(!physicsDebug)}>
          <Bug className="mr-1 inline h-4 w-4" />
          {STR.physicsDebug}
        </button>
        <button className={chip(showFps)} onClick={() => set({ showFps: !showFps })}>
          {STR.fps}
        </button>
        <button
          className={chip(false)}
          onClick={() => {
            respawnPlayer();
            game.toggleDevPanel();
            input.requestLock();
          }}
        >
          <RotateCcw className="mr-1 inline h-4 w-4" />
          {STR.respawn}
        </button>
        <button
          className={chip(false)}
          onClick={() => {
            restartLevel();
            game.toggleDevPanel();
            input.requestLock();
          }}
        >
          {STR.restartLevel}
        </button>
        <button className={chip(unlimitedFilm)} onClick={() => usePhotoUI.getState().set({ unlimitedFilm: !unlimitedFilm })}>
          {STR.unlimitedFilm}
        </button>
      </div>
    </motion.div>
  );
}
