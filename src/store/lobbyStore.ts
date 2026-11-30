/** Which hub panel is open (store, terminal, studio...) + the jeepney ride overlay. */
import { create } from 'zustand';
import { emit } from '@/game/progressEvents';

export type LobbyPanel = 'church' | 'store' | 'terminal' | 'studio' | 'board' | 'workshop' | null;

interface LobbyState {
  panel: LobbyPanel;
  /** Level being travelled to by jeepney (ride animation), or null. */
  ride: string | null;
  open: (p: LobbyPanel) => void;
  close: () => void;
  startRide: (levelId: string) => void;
  endRide: () => void;
}

export const useLobby = create<LobbyState>()((set) => ({
  panel: null,
  ride: null,
  open: (panel) => {
    if (panel) emit({ type: 'panel', panel });
    set({ panel });
  },
  close: () => set({ panel: null }),
  startRide: (ride) => {
    emit({ type: 'ride', levelId: ride });
    set({ ride, panel: null });
  },
  endRide: () => set({ ride: null }),
}));
