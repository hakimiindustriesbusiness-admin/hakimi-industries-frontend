export type ActiveStatusFilter = "all" | "active" | "inactive";

export const ACTIVE_STATUS_FILTER_OPTIONS: {
  value: ActiveStatusFilter;
  label: string;
}[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];