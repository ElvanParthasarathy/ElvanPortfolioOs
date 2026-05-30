import type { StateCreator } from "zustand";
import { enterFullScreen, exitFullScreen } from "~/shared/utils";

export interface SystemSlice {
  dark: boolean;
  volume: number;
  muted: boolean;
  brightness: number;
  wifi: boolean;
  bluetooth: boolean;
  airdrop: boolean;
  fullscreen: boolean;
  autoArrangeIcons: boolean;
  alignToGrid: boolean;
  toggleDark: () => void;
  toggleWIFI: () => void;
  toggleBluetooth: () => void;
  toggleAirdrop: () => void;
  toggleFullScreen: (v: boolean) => void;
  toggleAutoArrange: () => void;
  toggleAlignToGrid: () => void;
  setVolume: (v: number) => void;
  toggleMute: () => void;
  setBrightness: (v: number) => void;
}

export const createSystemSlice: StateCreator<SystemSlice> = (set) => ({
  dark: window.matchMedia('(prefers-color-scheme: dark)').matches,
  volume: 100,
  muted: false,
  brightness: 80,
  wifi: true,
  bluetooth: true,
  airdrop: true,
  fullscreen: false,
  autoArrangeIcons: false,
  alignToGrid: true,
  toggleDark: () =>
    set((state) => {
      if (!state.dark) document.documentElement.classList.add("dark");
      else document.documentElement.classList.remove("dark");
      return { dark: !state.dark };
    }),
  toggleWIFI: () => set((state) => ({ wifi: !state.wifi })),
  toggleBluetooth: () => set((state) => ({ bluetooth: !state.bluetooth })),
  toggleAirdrop: () => set((state) => ({ airdrop: !state.airdrop })),
  toggleFullScreen: (v) =>
    set(() => {
      v ? enterFullScreen() : exitFullScreen();
      return { fullscreen: v };
    }),
  toggleAutoArrange: () => set((state) => ({ autoArrangeIcons: !state.autoArrangeIcons })),
  toggleAlignToGrid: () => set((state) => ({ alignToGrid: !state.alignToGrid })),
  setVolume: (v) => set(() => ({ volume: v, muted: v === 0 })),
  toggleMute: () => set((state) => ({ muted: !state.muted })),
  setBrightness: (v) => set(() => ({ brightness: v }))
});
