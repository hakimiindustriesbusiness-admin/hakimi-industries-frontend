/** Normalise #RGB to #RRGGBB for `<input type="color">`. */
export function hexToColorPickerValue(value: string | undefined | null): string {
  const raw = value?.trim() ?? "";
  if (!raw || raw === "inherit") return "#000000";
  if (/^#[0-9a-fA-F]{6}$/.test(raw)) return raw.toLowerCase();
  if (/^#[0-9a-fA-F]{3}$/.test(raw)) {
    const [, r, g, b] = raw;
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  return "#000000";
}

export function isWebsiteMediaHexColor(value: string): boolean {
  return /^(inherit|#[0-9a-fA-F]{3}|#[0-9a-fA-F]{6})$/.test(value.trim());
}