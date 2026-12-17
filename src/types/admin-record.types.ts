export type AdminRecordMode = "create" | "edit" | "view";

export function adminRecordModeFromSearchParam(value: string | null): Exclude<AdminRecordMode, "create"> {
  return value === "edit" ? "edit" : "view";
}