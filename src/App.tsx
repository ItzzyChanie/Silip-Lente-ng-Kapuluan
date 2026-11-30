/**
 * App shell: the 3D canvas plus DOM overlays (HUD, menus). Screen routing will
 * grow here in Phase 2 (title, menus, saves).
 */
import { useEffect } from 'react';
import { GameCanvas } from '@/engine/GameCanvas';
import { input } from '@/engine/input';
import { useGame } from '@/store/gameStore';
import { useSettings } from '@/store/settingsStore';
import { ClickToPlay } from '@/ui/hud/ClickToPlay';
import { FpsCounter } from '@/ui/hud/FpsCounter';
import { DevPanel } from '@/ui/DevPanel';
import { Viewfinder } from '@/ui/hud/Viewfinder';
import { FlashFx, HeldPhoto, PhotoToast, PlaceFx, PrintFx } from '@/ui/hud/PhotoOverlays';
import { Crosshair, PhotoBar } from '@/ui/hud/PhotoBar';
import { InteractPrompt } from '@/ui/hud/InteractPrompt';
import { STR } from '@/i18n/strings';
import { testPlaza } from '@/levels/testPlaza';

function useGlobalWiring() {
  useEffect(() => {
    // Keep input bindings synced with settings.
    input.bindings = useSettings.getState().bindings;
    const unsubSettings = useSettings.subscribe((s) => {
      input.bindings = s.bindings;
    });
    const unsubLock = input.onLock((locked) => useGame.getState().setLocked(locked));
    const unsubErr = input.onLockErr((msg) => useGame.getState().setLockError(msg));
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Backquote') {
        const g = useGame.getState();
        if (!g.devPanel) input.exitLock();
        g.toggleDevPanel();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      unsubSettings();
      unsubLock();
      unsubErr();
      window.removeEventListener('keydown', onKey);
    };
  }, []);
}

export default function App() {
  useGlobalWiring();
  const showFps = useSettings((s) => s.showFps);
  const devPanel = useGame((s) => s.devPanel);
  const contextLost = useGame((s) => s.contextLost);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#8fd3ff]">
      <GameCanvas level={testPlaza} />
      <Viewfinder />
      <HeldPhoto />
      <PlaceFx />
      <Crosshair />
      <InteractPrompt />
      <PhotoBar />
      <PrintFx />
      <FlashFx />
      <PhotoToast />
      <ClickToPlay />
      <DevPanel />
      {(showFps || devPanel) && <FpsCounter />}
      {contextLost && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-ink/70">
          <div className="card p-6 text-center">
            <p className="mb-3 font-display text-xl">{STR.graphicsReset}</p>
            <button className="btn btn-primary" onClick={() => window.location.reload()}>
              {STR.reload}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
