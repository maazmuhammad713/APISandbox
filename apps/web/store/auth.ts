"use client";
import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: string;
}

interface AuthState {
  token: string | null;
  user: AuthUser | null;
  setAuth: (token: string, user: AuthUser) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      setAuth: (token, user) => set({ token, user }),
      clearAuth: () => set({ token: null, user: null }),
    }),
    { name: "mockapi-auth" }
  )
);

const subscribeToNothing = () => () => {};

/**
 * False while React takes over the server's HTML, because the saved sign-in is
 * not visible yet. Wait for this before treating a missing token as signed out.
 */
export function useAuthReady() {
  return useSyncExternalStore(subscribeToNothing, () => true, () => false);
}
