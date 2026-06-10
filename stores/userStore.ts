import { create } from "zustand";

interface UserState {
  userId: string | null;
  name: string | null;
  department: string | null;
  setUser: (user: { userId: string; name: string; department: string }) => void;
  clearUser: () => void;
}

export const useUserStore = create<UserState>((set) => ({
  userId: null,
  name: null,
  department: null,
  setUser: ({ userId, name, department }) => set({ userId, name, department }),
  clearUser: () => set({ userId: null, name: null, department: null }),
}));
