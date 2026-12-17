"use client";

import { create } from "zustand";
import type { PublicUser } from "@/features/admin/auth/types/auth.types";

interface AuthState {
  user: PublicUser | null;
  requiresPasswordChange: boolean;
  isHydrated: boolean;
  setSession: (user: PublicUser, requiresPasswordChange?: boolean) => void;
  clearSession: () => void;
  setHydrated: (value: boolean) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  requiresPasswordChange: false,
  isHydrated: false,
  setSession: (user, requiresPasswordChange = false) =>
    set({ user, requiresPasswordChange, isHydrated: true }),
  clearSession: () =>
    set({ user: null, requiresPasswordChange: false, isHydrated: true }),
  setHydrated: (value) => set({ isHydrated: value }),
}));