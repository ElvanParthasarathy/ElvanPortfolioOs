import { create } from "zustand";
import { createTaskbarSlice, type TaskbarSlice } from "./slices/taskbar";
import { createSystemSlice, type SystemSlice } from "./slices/system";
import { createUserSlice, type UserSlice } from "./slices/user";

export const useStore = create<TaskbarSlice & SystemSlice & UserSlice>((...a) => ({
  ...createTaskbarSlice(...a),
  ...createSystemSlice(...a),
  ...createUserSlice(...a)
}));
