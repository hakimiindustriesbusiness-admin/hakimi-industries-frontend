/** Value for `<input type="datetime-local" />`. */
export function toDatetimeLocalInputValue(date: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function datetimeLocalInputToIso(value: string): string {
  if (!value.trim()) return new Date().toISOString();
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return new Date().toISOString();
  return parsed.toISOString();
}

export function isoToDatetimeLocalInputValue(iso?: string | null): string {
  if (!iso) return toDatetimeLocalInputValue();
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return toDatetimeLocalInputValue();
  return toDatetimeLocalInputValue(date);
}