/** `<input type="date" />` value from API ISO string. */
export function quotationExpirationDateInputValue(iso: string | null | undefined): string {
  if (!iso?.trim()) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** API `expirationDate` from date-only form value. */
export function quotationExpirationDateToApi(dateOnly: string | undefined): string | null {
  const trimmed = dateOnly?.trim();
  if (!trimmed) return null;
  return new Date(`${trimmed}T12:00:00.000Z`).toISOString();
}

export function formatQuotationExpirationDisplay(iso: string | null | undefined): string {
  if (!iso?.trim()) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}