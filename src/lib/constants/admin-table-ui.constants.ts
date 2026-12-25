/** Shared admin list table column labels and helpers. */
export const ADMIN_TABLE_UI = {
  created: "Created",
  updated: "Updated",
  sortOrder: "Sort order",
  status: "Status",
  actions: "Actions",
  /** Centered count columns, e.g. `No. of active fields`. */
  noOf: (noun: string) => `No. of ${noun}`,
} as const;