import { create } from 'zustand';

export type CursorMode = 'ring' | 'invert';

interface CursorState {
  mode: CursorMode;
  setMode: (mode: CursorMode) => void;
}

export const useCursorStore = create<CursorState>((set) => ({
  mode: 'ring', 
  setMode: (mode) => set({ mode }),
}));
