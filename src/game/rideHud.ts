import { create } from 'zustand';
import type { RideDef } from '@/levels/types';

interface RideHudState {
  levelId: string | null;
  model: RideDef['model'] | null;
  position: [number, number, number];
  yaw: number;
  canDismount: boolean;
  canSkip: boolean;
  destination: string;
  skip: (() => void) | null;
}

export const useRideHud = create<RideHudState>()(() => ({
  levelId: null,
  model: null,
  position: [0, 0, 0],
  yaw: 0,
  canDismount: false,
  canSkip: false,
  destination: '',
  skip: null,
}));
