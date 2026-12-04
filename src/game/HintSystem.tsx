/**
 * T opens Tarsi's Liwanag hint shop. A gentle reminder is offered after the
 * player has spent a while on the same objective.
 */
import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { input } from '@/engine/input';
import { playerState } from '@/engine/playerState';
import { levelClock } from '@/engine/levelClock';
import { showHint, useHud } from '@/store/hudStore';
import { useGame } from '@/store/gameStore';
import { currentObjective } from './guidance';

const STUCK_SECONDS = 90;

export function HintSystem() {
  const st = useRef({ objKey: '', since: 0, offered: false });
  const epoch = useGame((s) => s.levelEpoch);
  const resetKey = useGame((s) => s.resetKey);
  useEffect(() => {
    st.current = { objKey: '', since: 0, offered: false };
  }, [epoch, resetKey]);

  useFrame(() => {
    const s = st.current;
    const cur = currentObjective();
    const key = cur ? `${cur.missionId}:${cur.def.id}` : '';
    if (key !== s.objKey) {
      s.objKey = key;
      s.since = levelClock.time;
      s.offered = false;
    }
    // Stuck for a while on the same objective: Tarsi offers help (once per objective).
    if (cur && !s.offered && levelClock.running && levelClock.time - s.since > STUCK_SECONDS) {
      s.offered = true;
      showHint('Mukhang nahihirapan ka... Pindutin ang T at tutulungan kita!');
    }
    if (!input.locked || playerState.frozen || !input.pressed('hint')) return;
    useHud.setState({ overlay: 'hint', missionLog: false, hint: null });
    input.exitLock();
  });
  return null;
}
