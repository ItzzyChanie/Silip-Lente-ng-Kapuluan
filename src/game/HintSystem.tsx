/**
 * Tarsi hints: H shows the level's next hint. Hints per level depend on
 * difficulty (Chill unlimited, Normal 3, Mahirap 1, Batikan none).
 */
import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { input } from '@/engine/input';
import { playerState } from '@/engine/playerState';
import { showHint } from '@/store/hudStore';
import { useGame } from '@/store/gameStore';
import { activeSave } from '@/store/saveStore';
import { DIFFICULTIES } from './difficulty';
import { emit } from './progressEvents';
import type { LevelDef } from '@/levels/types';

const HUB_HINTS = [
  'Eeek! Kausapin mo si Mang Kanor sa terminal para bumiyahe!',
  'Si Lola Remy ay nasa harap ng simbahan. Mano po ka muna!',
  'Hold G para sa emote wheel. Sayaw tayo!',
  'May mga Piso sa paligid ng plaza... hanapin mo!',
];

export function HintSystem({ level }: { level: LevelDef }) {
  const st = useRef({ used: 0, idx: 0 });
  const epoch = useGame((s) => s.levelEpoch);
  const resetKey = useGame((s) => s.resetKey);
  useEffect(() => {
    st.current = { used: 0, idx: 0 };
  }, [epoch, resetKey]);

  useFrame(() => {
    if (!input.locked || playerState.frozen || !input.pressed('hint')) return;
    const hints = level.hub ? HUB_HINTS : level.hints ?? [];
    if (!hints.length) {
      showHint('Hmm... wala akong maisip dito. Mag-explore ka muna!');
      return;
    }
    const diff = DIFFICULTIES[activeSave()?.difficulty ?? 'normal'];
    const limit = level.hub ? Infinity : diff.hints;
    const s = st.current;
    if (s.used >= limit) {
      showHint(limit === 0 ? 'Batikan ka na! Walang hint sa mode na ito. Kaya mo \'yan!' : 'Ubos na ang hint ko dito... pero naniniwala ako sa \'yo!');
      return;
    }
    s.used++;
    const text = hints[Math.min(s.idx, hints.length - 1)];
    s.idx++;
    const left = limit === Infinity ? '' : ` (${limit - s.used} na lang)`;
    showHint(text + left);
    emit({ type: 'hint' });
  });
  return null;
}
