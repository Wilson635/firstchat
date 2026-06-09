import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export interface UserProfile {
  id: number;
  username: string;
  displayName: string;
  email: string;
  department?: string;
  title?: string;
  phone?: string;
  avatarPath?: string;
  role: "user" | "system_admin";
  presenceStatus: "online" | "away" | "busy" | "offline";
  statusMessage?: string;
}

interface AuthState {
  user: UserProfile | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  setUser: (user: UserProfile, token: string) => void;
  clearAuth: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  updatePresence: (status: UserProfile["presenceStatus"]) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
      setUser: (user, token) =>
        set({ user, token, isAuthenticated: true, error: null }),
      clearAuth: () =>
        set({ user: null, token: null, isAuthenticated: false }),
      setLoading: (isLoading) => set({ isLoading }),
      setError: (error) => set({ error }),
      updatePresence: (presenceStatus) =>
        set((state) =>
          state.user ? { user: { ...state.user, presenceStatus } } : {}
        ),
    }),
    {
      name: "enterprise-chat-auth",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ token: state.token }),
    }
  )
);
