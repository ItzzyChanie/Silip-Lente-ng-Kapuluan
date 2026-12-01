/**
 * Frame-loop HUD logic: Tab mission log, and first-time tutorial triggers
 * that follow what the player is doing.
 */
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { input } from '@/engine/input';
import { playerState } from '@/engine/playerState';
import { useInteract } from '@/engine/interact';
import { useGame } from '@/store/gameStore';
import { useHud } from '@/store/hudStore';
import { usePhotoUI } from '@/store/photoStore';
import { dismissTutorial, tutorial } from './tutorials';
import type { LevelDef } from '@/levels/types';

export function HudController({ level }: { level: LevelDef }) {
  const t = useRef({ time: 0 });
  useFrame((_, dt) => {
    const g = useGame.getState();
    if (g.screen !== 'game' || !g.started) return;
    if (input.locked && input.pressed('missionLog')) useHud.setState((s) => ({ missionLog: !s.missionLog }));
    if (input.locked && !playerState.frozen && (input.pressed('map') || input.pressed('guide'))) {
      const which = input.pressed('map') ? 'map' : 'guide';
      useHud.setState({ overlay: which, missionLog: false });
      if (which === 'map') window.dispatchEvent(new Event('silip:map-open'));
      input.exitLock();
    }
    if (!input.locked) return;
    t.current.time += dt;
    const time = t.current.time;
    const ui = usePhotoUI.getState();

    if (level.hub) {
      if (time > 1) tutorial('move');
      if (useInteract.getState().targetId) tutorial('talk');
      if (time > 40) tutorial('emote');
      if (time > 70) tutorial('view');
      return;
    }
    if (time > 1.5) tutorial('camera');
    if (ui.mode === 'aim') {
      dismissTutorial('camera');
      tutorial('snap');
    }
    if (ui.slots.length > 0 && ui.mode !== 'hold') {
      dismissTutorial('snap');
      tutorial('hold');
    }
    if (ui.mode === 'hold') {
      dismissTutorial('hold');
      tutorial('place');
    }
    if (ui.canUndo) {
      dismissTutorial('place');
      tutorial('undo');
    }
    if (time > 60) tutorial('hint');
  });
  return null;
}
