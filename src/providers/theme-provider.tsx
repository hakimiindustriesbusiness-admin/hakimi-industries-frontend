"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { getActiveThemePreset, type ThemePresetId } from "@/config/appearance/theme.config";
import type { ThemePreset } from "@/config/appearance/presets/hakimi-default";

type ThemeScope = "admin" | "website";

interface ThemeContextValue {
  scope: ThemeScope;
  preset: ThemePreset;
  presetId: ThemePresetId;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

interface ThemeProviderProps {
  scope: ThemeScope;
  children: ReactNode;
}

export function ThemeProvider({ scope, children }: ThemeProviderProps) {
  const value = useMemo<ThemeContextValue>(
    () => ({
      scope,
      preset: getActiveThemePreset(),
      presetId: "hakimi-default",
    }),
    [scope]
  );

  return (
    <ThemeContext.Provider value={value}>
      <div data-theme-scope={scope} className="min-h-dvh">
        {children}
      </div>
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return context;
}

export function useThemeScope(): ThemeScope | null {
  return useContext(ThemeContext)?.scope ?? null;
}