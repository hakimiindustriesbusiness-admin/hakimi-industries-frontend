"use client";

import { create } from "zustand";

export type ToastVariant = "error" | "success" | "info";

export interface ToastItem {
  id: string;
  message: string;
  variant: ToastVariant;
}

const TOAST_DURATION_MS = 6_000;
const MAX_VISIBLE_TOASTS = 4;

interface ToastState {
  toasts: ToastItem[];
  push: (message: string, variant?: ToastVariant) => void;
  dismiss: (id: string) => void;
}

const dismissTimers = new Map<string, number>();

function createToastId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `toast-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export const useToastStore = create<ToastState>((set, get) => ({
  toasts: [],
  push: (message, variant = "error") => {
    const trimmed = message.trim();
    if (!trimmed) return;

    const id = createToastId();
    set((state) => ({
      toasts: [...state.toasts, { id, message: trimmed, variant }].slice(-MAX_VISIBLE_TOASTS),
    }));

    const timer = window.setTimeout(() => {
      dismissTimers.delete(id);
      get().dismiss(id);
    }, TOAST_DURATION_MS);
    dismissTimers.set(id, timer);
  },
  dismiss: (id) => {
    const timer = dismissTimers.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      dismissTimers.delete(id);
    }
    set((state) => ({
      toasts: state.toasts.filter((toast) => toast.id !== id),
    }));
  },
}));