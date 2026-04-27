import { create } from "zustand";

import { STORAGE_KEYS } from "../lib/constants";
import type { User } from "../types";

type AuthState = {
  user: User | null;
  accessToken: string | null;
  isHydrated: boolean;
  setAuth: (args: { user: User; accessToken: string }) => void;
  setUser: (user: User | null) => void;
  setAccessToken: (token: string | null) => void;
  logout: () => void;
  hydrateFromStorage: () => void;
};

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  accessToken: null,
  isHydrated: false,

  setAuth: ({ user, accessToken }) => {
    localStorage.setItem(STORAGE_KEYS.accessToken, accessToken);
    set({ user, accessToken });
  },

  setUser: (user) => set({ user }),

  setAccessToken: (token) => {
    if (token) {
      localStorage.setItem(STORAGE_KEYS.accessToken, token);
    } else {
      localStorage.removeItem(STORAGE_KEYS.accessToken);
    }
    set({ accessToken: token });
  },

  logout: () => {
    localStorage.removeItem(STORAGE_KEYS.accessToken);
    set({ user: null, accessToken: null });
  },

  hydrateFromStorage: () => {
    const token = localStorage.getItem(STORAGE_KEYS.accessToken);
    if (token && !get().accessToken) {
      set({ accessToken: token, isHydrated: true });
      return;
    }
    set({ isHydrated: true });
  },
}));

