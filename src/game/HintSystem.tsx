/**
 * Tarsi hints (T). Hints follow the current objective and come in tiers:
 * 1) where to go, 2) what to do there, 3) exactly how. When the player has
 * been on the same objective for 90 s, Tarsi offers a hint. The number of
 * hints per level depends on difficulty (Chill unlimited, Normal 3, Mahirap 1,
 * Batikan none). Falls back to the level's general hints.
 */
import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { input } from '@/engine/input';
import { playerState } from '@/engine/playerState';
import { levelClock } from '@/engine/levelClock';
import { showHint } from '@/store/hudStore';
import { useGame } from '@/store/gameStore';
import { activeSave } from '@/store/saveStore';
import { DIFFICULTIES } from './difficulty';
import { emit } from './progressEvents';
import { currentObjective } from './guidance';
import type { LevelDef } from '@/levels/types';

const HUB_HINTS = [
  'Eeek! Kausapin mo si Mang Kanor sa Jeepney Terminal para bumiyahe!',
  'Si Lola Remy ay nasa harap ng simbahan. Mano po ka muna!',
  'Hold G para sa emote wheel. Sayaw tayo!',
  'May mga Piso sa paligid ng plaza... hanapin mo!',
];

const STUCK_SECONDS = 90;

export function HintSystem({ level }: { level: LevelDef }) {
  const st = useRef({ used: 0, idx: 0, tiers: new Map<string, number>(), objKey: '', since: 0, offered: false });
  const epoch = useGame((s) => s.levelEpoch);
  const resetKey = useGame((s) => s.resetKey);
  useEffect(() => {
    st.current = { used: 0, idx: 0, tiers: new Map(), objKey: '', since: 0, offered: false };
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
    const diff = DIFFICULTIES[activeSave()?.difficulty ?? 'normal'];
    const limit = level.hub ? Infinity : diff.hints;
    // Stuck for a while on the same objective: Tarsi offers help (once per objective).
    if (cur && !s.offered && levelClock.running && levelClock.time - s.since > STUCK_SECONDS && s.used < limit) {
      s.offered = true;
      showHint('Mukhang nahihirapan ka... Pindutin ang T at tutulungan kita!');
    }
    if (!input.locked || playerState.frozen || !input.pressed('hint')) return;
    if (s.used >= limit) {
      showHint(limit === 0 ? "Batikan ka na! Walang hint sa mode na ito. Kaya mo 'yan!" : "Ubos na ang hint ko dito... pero naniniwala ako sa 'yo!");
      return;
    }
    let text: string | undefined;
    const tiered = cur?.def.hints;
    if (tiered?.length) {
      const tier = s.tiers.get(key) ?? 0;
      text = `${['Saan:', 'Ano:', 'Paano:'][Math.min(tier, 2)]} ${tiered[Math.min(tier, tiered.length - 1)]}`;
      s.tiers.set(key, tier + 1);
    } else {
      const hints = level.hub ? HUB_HINTS : level.hints ?? [];
      if (!hints.length) {
        showHint('Hmm... wala akong maisip dito. Mag-explore ka muna!');
        return;
      }
      text = hints[Math.min(s.idx, hints.length - 1)];
      s.idx++;
    }
    s.used++;
    const left = limit === Infinity ? '' : ` (${limit - s.used} na lang)`;
    showHint(text + left);
    emit({ type: 'hint' });
  });
  return null;
}
