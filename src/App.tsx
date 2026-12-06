/**
 * App shell: one persistent 3D canvas (menu flyover or gameplay) plus the DOM
 * screens and HUD layered on top, routed by `useGame().screen`.
 */
import { AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';
import { GameCanvas } from '@/engine/GameCanvas';
import { input } from '@/engine/input';
import { useGame, type Screen } from '@/store/gameStore';
import { useSettings } from '@/store/settingsStore';
import { useLoad } from '@/store/loadStore';
import { FpsCounter } from '@/ui/hud/FpsCounter';
import { DevPanel } from '@/ui/DevPanel';
import { Viewfinder } from '@/ui/hud/Viewfinder';
import { FlashFx, HeldPhoto, PlaceFx, PrintFx } from '@/ui/hud/PhotoOverlays';
import { Compass } from '@/ui/hud/Compass';
import { LevelTimer } from '@/ui/hud/LevelTimer';
import { MissionLog, MissionTracker } from '@/ui/hud/MissionTracker';
import { TutorialPrompt } from '@/ui/hud/TutorialPrompt';
import { TarsiHint } from '@/ui/hud/TarsiHint';
import { EmoteWheel } from '@/ui/hud/EmoteWheel';
import { DialogueBox } from '@/ui/hud/DialogueBox';
import { Toasts } from '@/ui/hud/Toasts';
import { Wallet } from '@/ui/hud/Wallet';
import { Crosshair, PhotoBar } from '@/ui/hud/PhotoBar';
import { InteractPrompt } from '@/ui/hud/InteractPrompt';
import { ObjectiveArrow } from '@/ui/hud/ObjectiveArrow';
import { UnderwaterTint } from '@/ui/hud/UnderwaterTint';
import { ClockHud } from '@/ui/hud/ClockHud';
import { TitleScreen } from '@/ui/screens/TitleScreen';
import { MainMenu } from '@/ui/screens/MainMenu';
import { NewGame } from '@/ui/screens/NewGame';
import { LoadGame } from '@/ui/screens/LoadGame';
import { SettingsScreen } from '@/ui/screens/SettingsScreen';
import { AlbumScreen } from '@/ui/screens/AlbumScreen';
import { Credits } from '@/ui/screens/Credits';
import { HowToPlay } from '@/ui/screens/HowToPlay';
import { EndingScreen } from '@/ui/screens/EndingScreen';
import { LoadingScreen } from '@/ui/screens/LoadingScreen';
import { PauseMenu } from '@/ui/screens/PauseMenu';
import { LevelComplete } from '@/ui/screens/LevelComplete';
import { STR } from '@/i18n/strings';
import { useLobby } from '@/store/lobbyStore';
import { useHud } from '@/store/hudStore';
import { MapScreen } from '@/ui/hud/MapScreen';
import { GuideBook, EntryBanner } from '@/ui/hud/GuideBook';
import { LobbyPanels } from '@/ui/lobby/LobbyPanels';
import { JeepneyRide } from '@/ui/lobby/JeepneyRide';
import { RotatePhoneHint, TouchButtons, TouchLookLayer, useTouchHudZoom } from '@/ui/hud/TouchControls';
import { getLevel, MENU_LEVEL } from '@/levels/registry';
import { RideHud } from '@/ui/hud/RideHud';

const PLAY_SCREENS: Screen[] = ['loading', 'game'];

function useGlobalWiring() {
  useEffect(() => {
    input.bindings = useSettings.getState().bindings;
    const unsubSettings = useSettings.subscribe((s) => {
      input.bindings = s.bindings;
    });
    const unsubLock = input.onLock((locked) => {
      const g = useGame.getState();
      g.setLocked(locked);
      if (locked) {
        g.setStarted(true);
        g.setPaused(false);
      } else if (g.screen === 'game' && g.started && !g.result) {
        const lobby = useLobby.getState();
        if (!lobby.panel && !lobby.ride && !useHud.getState().overlay) g.setPaused(true);
      }
    });
    const unsubErr = input.onLockErr((msg) => useGame.getState().setLockError(msg));
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'ControlLeft' || e.code === 'ControlRight') {
        const g = useGame.getState();
        if (g.screen === 'game' && g.started && g.locked && !g.result) {
          e.preventDefault();
          input.exitLock();
        }
      }
      if (e.code === 'Backquote') {
        const g = useGame.getState();
        if (!g.devPanel) input.exitLock();
        g.toggleDevPanel();
      }
    };
    window.addEventListener('keydown', onKey);
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code !== 'ControlLeft' && e.code !== 'ControlRight') return;
      const g = useGame.getState();
      if (g.screen === 'game' && g.started && !g.locked && !g.result && !g.devPanel && !useHud.getState().overlay) input.requestLock();
    };
    window.addEventListener('keyup', onKeyUp);
    return () => {
      unsubSettings();
      unsubLock();
      unsubErr();
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);
}

function Hud() {
  const hudScale = useSettings((s) => s.hudScale);
  const zoom = useTouchHudZoom();
  return (
    <div className="pointer-events-none absolute inset-0 origin-center" style={{ transform: hudScale !== 1 ? `scale(${hudScale})` : undefined, zoom: zoom !== 1 ? zoom : undefined }}>
      <UnderwaterTint />
      <ObjectiveArrow />
      <Viewfinder />
      <HeldPhoto />
      <PlaceFx />
      <Crosshair />
      <InteractPrompt />
      <PhotoBar />
      <PrintFx />
      <FlashFx />
      <Compass />
      <Wallet />
      <ClockHud />
      <LevelTimer />
      <MissionTracker />
      <TutorialPrompt />
      <TarsiHint />
      <EmoteWheel />
      <DialogueBox />
      <MissionLog />
      <EntryBanner />
      <MapScreen />
      <GuideBook />
      <Toasts />
    </div>
  );
}

export default function App() {
  useGlobalWiring();
  const screen = useGame((s) => s.screen);
  const returnTo = useGame((s) => s.returnTo);
  const levelId = useGame((s) => s.levelId);
  const showFps = useSettings((s) => s.showFps);
  const devPanel = useGame((s) => s.devPanel);
  const contextLost = useGame((s) => s.contextLost);

  const inLevel = PLAY_SCREENS.includes(screen) || ((screen === 'settings' || screen === 'album') && returnTo === 'game');
  const level = inLevel ? getLevel(levelId) : MENU_LEVEL;
  const mode: 'play' | 'menu' = inLevel ? 'play' : 'menu';
  // Entering a level: the loading screen paints first and says so (useLoad.prepare);
  // only then does the canvas get the new world. Mounting a big world freezes the
  // page for a while, and the player should be looking at the loading screen by
  // then, not at a stuck menu.
  const levelEpoch = useGame((s) => s.levelEpoch);
  const prepared = useLoad((s) => s.levelId === levelId && s.epoch === levelEpoch);
  const [shown, setShown] = useState({ level, mode });
  useEffect(() => {
    if (shown.level === level && shown.mode === mode) return;
    if (screen === 'loading' && !prepared) return;
    setShown({ level, mode });
  }, [level, mode, screen, shown, prepared]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#8fd3ff]">
      <GameCanvas level={shown.level} mode={shown.mode} />
      {screen === 'game' && <TouchLookLayer />}
      {screen === 'game' && <Hud />}
      {screen === 'game' && <TouchButtons />}
      <AnimatePresence mode="wait">
        {screen === 'title' && <TitleScreen key="title" />}
        {screen === 'menu' && <MainMenu key="menu" />}
        {screen === 'newGame' && <NewGame key="new" />}
        {screen === 'load' && <LoadGame key="load" />}
        {screen === 'settings' && <SettingsScreen key="settings" />}
        {screen === 'album' && <AlbumScreen key="album" />}
        {screen === 'credits' && <Credits key="credits" />}
        {screen === 'howto' && <HowToPlay key="howto" />}
        {screen === 'ending' && <EndingScreen key="ending" />}
        {screen === 'loading' && <LoadingScreen key="loading" />}
      </AnimatePresence>
      {screen === 'game' && <PauseMenu />}
      {screen === 'game' && <LevelComplete />}
      {screen === 'game' && <RideHud />}
      {screen === 'game' && <LobbyPanels />}
      <JeepneyRide />
      <RotatePhoneHint />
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
