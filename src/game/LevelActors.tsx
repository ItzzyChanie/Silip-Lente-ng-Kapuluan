/**
 * Living things in a level: NPCs, Tarsi, and hub-only extras (kalesa).
 * NPC actions in the hub open building panels (store, terminal...).
 */
import { useCallback } from 'react';
import { Npc } from '@/characters/Npc';
import { TarsiCompanion } from '@/characters/Tarsi3D';
import type { NpcDef } from '@/characters/npcTypes';
import { input } from '@/engine/input';
import { useGame } from '@/store/gameStore';
import { useLobby, type LobbyPanel } from '@/store/lobbyStore';
import type { LevelDef } from '@/levels/types';
import { Kalesa } from './Kalesa';
import { useTarsiState } from './LevelFeatures';

export function LevelActors({ level, play }: { level: LevelDef; play: boolean }) {
  const tarsiWith = useTarsiState((s) => s.withPlayer);
  const onAction = useCallback((action: string, _def: NpcDef) => {
    if (action === 'album') {
      input.exitLock();
      useGame.getState().go('album', 'game');
      return;
    }
    // Let the NPC's line show for a moment, then open the panel with a free cursor.
    window.setTimeout(() => {
      input.exitLock();
      useLobby.getState().open(action as LobbyPanel);
    }, 450);
  }, []);

  return (
    <>
      {level.npcs?.map((n) => <Npc key={n.id} def={n} onAction={play ? onAction : undefined} />)}
      {play && tarsiWith && <TarsiCompanion hub={!!level.hub} />}
      {level.hub && <Kalesa />}
      {level.kalesa && <Kalesa center={level.kalesa.center} hx={level.kalesa.hx} hz={level.kalesa.hz} y={level.kalesa.y ?? 0.12} radius={Math.min(5, level.kalesa.hz - 0.5)} />}
    </>
  );
}
