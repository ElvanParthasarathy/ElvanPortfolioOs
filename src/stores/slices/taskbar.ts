import type { StateCreator } from "zustand";

export interface TaskbarSlice {
  taskbarSize: number;
  taskbarMag: number;
  setTaskbarSize: (v: number) => void;
  setTaskbarMag: (v: number) => void;
}

export const createTaskbarSlice: StateCreator<TaskbarSlice> = (set) => ({
  taskbarSize: 50,
  taskbarMag: 2,
  setTaskbarSize: (v) => set(() => ({ taskbarSize: v })),
  setTaskbarMag: (v) => set(() => ({ taskbarMag: v }))
});
