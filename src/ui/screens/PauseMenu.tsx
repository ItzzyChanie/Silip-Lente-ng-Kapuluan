/**
 * In-level overlay whenever the mouse is free: first a "Click to play" card with
 * the controls, afterwards the Pause menu (Resume, Settings, Album, Restart, Quit).
 */
import { AnimatePresence, motion } from 'framer-motion';
import { BookImage, Bus, Flag, Home, MousePointerClick, Play, RotateCcw, Settings } from 'lucide-react';
import { respawnPlayer } from '@/engine/playerState';
import { useLobby } from '@/store/lobbyStore';
import { useHud } from '@/store/hudStore';
import { useSettings } from '@/store/settingsStore';
import { WelcomeContent } from '../hud/GuideBook';
import { useMemo } from 'react';
import { input } from '@/engine/input';
import { levelClock, formatTime } from '@/engine/levelClock';
import { useGame } from '@/store/gameStore';
import { useSave } from '@/store/saveStore';
import { restartLevel } from '@/photo/actions';
import { unlockAudio } from '@/audio/sfx';
import { getLevel } from '@/levels/registry';
import { MenuButton, MenuCard } from '../kit';
import { STR } from '@/i18n/strings';

function resume() {
  unlockAudio();
  input.requestLock();
}

export function PauseMenu() {
  const screen = useGame((s) => s.screen);
  const locked = useGame((s) => s.locked);
  const started = useGame((s) => s.started);
  const result = useGame((s) => s.result);
  const devPanel = useGame((s) => s.devPanel);
  const lockError = useGame((s) => s.lockError);
  const levelId = useGame((s) => s.levelId);
  const tip = useMemo(() => STR.tips[Math.floor(Math.random() * STR.tips.length)], [started, locked]); // eslint-disable-line react-hooks/exhaustive-deps
  const panel = useLobby((s) => s.panel);
  const ride = useLobby((s) => s.ride);
  const overlay = useHud((s) => s.overlay);
  const show = screen === 'game' && !locked && !result && !devPanel && !panel && !ride && !overlay;
  const level = getLevel(levelId);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key={started ? 'pause' : 'start'}
          className="absolute inset-0 z-30 flex items-center justify-center bg-ink/35 backdrop-blur-[2px]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(e) => {
            if (!started && e.target === e.currentTarget) resume();
          }}
        >
          {!started ? (
            <MenuCard title={level.welcome?.title ?? level.name} subtitle={level.welcome?.subtitle ?? STR.gameSubtitle} width={level.welcome && useSettings.getState().tutorials ? 'w-[min(96vw,860px)]' : 'w-[min(94vw,480px)]'} footer={<><MenuButton variant="primary" icon={<MousePointerClick className="h-6 w-6" />} label={input.touch ? STR.tapToPlay : STR.clickToPlay} onClick={resume} className="justify-center text-2xl short:text-xl" />{lockError && <p className="mt-2 text-center text-sm font-bold text-jeep-red">{lockError}</p>}</>}>
              {level.welcome && useSettings.getState().tutorials && <WelcomeContent level={level} />}
              {!(level.welcome && useSettings.getState().tutorials) && !input.touch && (
              <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-1.5 text-left text-sm">
                {STR.controlList.map(([k, label]) => (
                  <div key={k} className="flex items-center gap-2">
                    <span className="keycap">{k}</span>
                    <span>{label}</span>
                  </div>
                ))}
              </div>
              )}
              <p className="mt-4 rounded-2xl bg-jeep-yellow/30 px-3 py-2 text-sm italic short:hidden">{tip}</p>
            </MenuCard>
          ) : (
            <MenuCard title={STR.paused} subtitle={`${getLevel(levelId).name} · ${formatTime(levelClock.time)}`} onBack={resume} width="w-[min(94vw,400px)] short:w-[min(96vw,780px)]">
              <div className="flex flex-col gap-2.5 short:grid short:grid-cols-3 short:gap-2 short:[&>button]:text-base">
                <MenuButton variant="primary" icon={<Play className="h-6 w-6" />} label={STR.resume} onClick={resume} />
                <MenuButton
                  icon={<Flag className="h-6 w-6" />}
                  label="Respawn"
                  hint="Aangat nang kaunti, tapos babagsak sa huling checkpoint."
                  onClick={() => {
                    respawnPlayer();
                    resume();
                  }}
                />
                <LabelToggles />
                <MenuButton icon={<Settings className="h-6 w-6" />} label={STR.menu.settings} onClick={() => useGame.getState().go('settings', 'game')} />
                <MenuButton icon={<BookImage className="h-6 w-6" />} label={STR.menu.album} onClick={() => useGame.getState().go('album', 'game')} />
                <MenuButton
                  icon={<RotateCcw className="h-6 w-6" />}
                  label={STR.pause.restart}
                  onClick={() => {
                    restartLevel();
                    useGame.getState().setStarted(false);
                  }}
                />
                {!getLevel(levelId).hub && <MenuButton icon={<Bus className="h-6 w-6" />} label={STR.lobby.backToPlaza} onClick={backToPlaza} />}
                <MenuButton icon={<Home className="h-6 w-6" />} label={STR.pause.quit} hint={STR.pause.quitHint} onClick={quitToMenu} />
              </div>
            </MenuCard>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Leave the current level and ride back to the hub. */
export function backToPlaza() {
  useSave.getState().update((s) => ({ playTime: s.playTime + Math.round(levelClock.time % 30) }));
  input.exitLock();
  const g = useGame.getState();
  g.setResult(null);
  g.startLevel('lobby');
}

/** Leave the current level and ride the jeepney straight to another world. */
export function rideToWorld(levelId: string) {
  useSave.getState().update((s) => ({ playTime: s.playTime + Math.round(levelClock.time % 30) }));
  input.exitLock();
  // The result card stays up underneath the ride overlay; startLevel clears it.
  useLobby.getState().startRide(levelId);
}

export function quitToMenu() {
  useSave.getState().update((s) => ({ playTime: s.playTime + Math.round(levelClock.time % 30) }));
  input.exitLock();
  const g = useGame.getState();
  g.setResult(null);
  g.setStarted(false);
  g.go('menu');
}

/** Quick show/hide for the floating labels (same switches as Settings → Gabay). */
function LabelToggles() {
  const s = useSettings();
  const chips: [string, boolean, (v: boolean) => void][] = [
    ['Pangalan ng lugar', s.showPlaceLabels, (v) => s.set({ showPlaceLabels: v })],
    ['Mga gabay', s.showGuides, (v) => s.set({ showGuides: v })],
    ['Pangalan ng tao', s.showNpcNames, (v) => s.set({ showNpcNames: v })],
  ];
  return (
    <div className="rounded-2xl border-2 border-ink/20 bg-white/60 px-3 py-2 short:order-last short:col-span-2 short:py-1.5">
      <p className="mb-1.5 text-left font-display text-sm font-extrabold short:mb-1">Mga label sa mundo</p>
      <div className="flex flex-wrap gap-1.5">
        {chips.map(([label, on, set]) => (
          <button
            key={label}
            data-nav
            aria-pressed={on}
            onClick={() => set(!on)}
            className={`rounded-full border-2 px-2.5 py-1 font-display text-sm font-bold transition-colors short:py-0.5 ${on ? 'border-ink bg-jeep-yellow text-ink' : 'border-ink/30 bg-white/70 text-ink/50 line-through'}`}
          >
            {on ? '👁 ' : '🚫 '}
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
