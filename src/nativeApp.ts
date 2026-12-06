/**
 * Android app (APK) glue. The hardware/gesture Back button acts like Esc:
 * pause while playing, close the open panel or menu, and leave the app
 * (minimize) from the title / main menu.
 */
import { NATIVE } from './platform';
import { input } from './engine/input';
import { useGame } from './store/gameStore';
import { useHud } from './store/hudStore';

function pressEscape() {
  const o = { code: 'Escape', key: 'Escape', bubbles: true };
  window.dispatchEvent(new KeyboardEvent('keydown', o));
  window.dispatchEvent(new KeyboardEvent('keyup', o));
}

export function installNativeApp() {
  if (!NATIVE) return;
  void import('@capacitor/app').then(({ App }) => {
    void App.addListener('backButton', () => {
      const g = useGame.getState();
      if (useHud.getState().missionLog) {
        useHud.setState({ missionLog: false });
        return;
      }
      if (g.screen === 'game' && input.locked) {
        input.exitLock();
        return;
      }
      if (g.screen === 'title' || g.screen === 'menu') {
        void App.minimizeApp();
        return;
      }
      pressEscape();
    });
  });
}
