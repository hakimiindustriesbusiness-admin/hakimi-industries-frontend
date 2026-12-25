/** Default attribute code from label (create only — do not auto-update on edit). */
export function specificationCodeFromLabel(label: string): string {
  const normalized = label
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
  return normalized.slice(0, 64);
}