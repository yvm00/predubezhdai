import { create } from 'zustand';

interface PreloaderState {
  isAppReady: boolean;
  setAppReady: (ready: boolean) => void;
}

export const usePreloaderStore = create<PreloaderState>((set) => ({
  isAppReady: false,
  setAppReady: (ready) => set({ isAppReady: ready }),
}));
