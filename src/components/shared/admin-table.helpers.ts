import type { AdminTableTimestamps } from "@/components/shared/admin-table.types";

type RowWithTimestamps = {
  createdAt?: string | null;
  updatedAt?: string | null;
};

/** Default Created / Updated accessors when the row has `createdAt` and `updatedAt`. */
export function adminDefaultTimestamps<T extends RowWithTimestamps>(): AdminTableTimestamps<T> {
  return {
    getCreatedAt: (row) => row.createdAt,
    getUpdatedAt: (row) => row.updatedAt,
  };
}