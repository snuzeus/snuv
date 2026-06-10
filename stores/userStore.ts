import { create } from "zustand";

interface UserState {
  userId: string | null;
  name: string | null;
  department: string | null;
  setUser: (user: { userId: string; name: string; department: string }) => void;
  clearUser: () => void;
}

// 클라이언트에서 localStorage로 즉시 초기화 (useEffect 딜레이 없이 첫 렌더부터 userId 사용 가능)
function getInitialUser() {
  if (typeof window === "undefined") return { userId: null, name: null, department: null };
  try {
    const raw = localStorage.getItem("snuv_user");
    if (!raw) return { userId: null, name: null, department: null };
    const { userId, name, department } = JSON.parse(raw);
    return { userId: userId ?? null, name: name ?? null, department: department ?? null };
  } catch {
    return { userId: null, name: null, department: null };
  }
}

export const useUserStore = create<UserState>((set) => ({
  ...getInitialUser(),
  setUser: ({ userId, name, department }) => set({ userId, name, department }),
  clearUser: () => set({ userId: null, name: null, department: null }),
}));
