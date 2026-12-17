import { hakimiDefaultPreset } from "./presets/hakimi-default";

export const activeThemePresetId = "hakimi-default";

const presets = {
  "hakimi-default": hakimiDefaultPreset,
} as const;

export type ThemePresetId = keyof typeof presets;

export function getActiveThemePreset() {
  const preset = presets[activeThemePresetId as ThemePresetId];
  return preset ?? hakimiDefaultPreset;
}

export const themeConfig = {
  activePresetId: activeThemePresetId,
  presets,
  getActive: getActiveThemePreset,
} as const;