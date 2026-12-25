import type { CSSProperties, ReactNode } from "react";
import type { AdminTableActionCount } from "@/components/shared/admin-table-actions";

/** Column definition for {@link AdminTable}. */
export type AdminTableColumn<T> =
  | AdminTableTextColumn<T>
  | AdminTableCenterTextColumn<T>
  | AdminTableCountColumn<T>
  | AdminTableNoOfColumn<T>
  | AdminTableSortOrderColumn<T>
  | AdminTableStatusColumn<T>
  | AdminTableCustomColumn<T>;

interface AdminTableColumnBase {
  id: string;
  colClass?: string;
  colStyle?: CSSProperties;
  /** Render after Created/Updated (default: before). */
  placement?: "beforeTimestamps" | "afterTimestamps";
}

export interface AdminTableTextColumn<T> extends AdminTableColumnBase {
  type: "text";
  header: string;
  headerClassName?: string;
  cellClassName?: string;
  emphasis?: boolean;
  getValue: (row: T) => string;
  getTooltip?: (row: T) => string | undefined;
}

export interface AdminTableCenterTextColumn<T> extends AdminTableColumnBase {
  type: "centerText";
  header: string;
  getValue: (row: T) => string;
}

export interface AdminTableCountColumn<T> extends AdminTableColumnBase {
  type: "count";
  header: string;
  muted?: boolean | ((row: T) => boolean);
  getValue: (row: T) => number | string;
}

export interface AdminTableNoOfColumn<T> extends AdminTableColumnBase {
  type: "noOf";
  noun: string;
  getValue: (row: T) => number | string;
}

export interface AdminTableSortOrderColumn<T> extends AdminTableColumnBase {
  type: "sortOrder";
  getValue: (row: T) => number | string;
}

export interface AdminTableStatusColumn<T> extends AdminTableColumnBase {
  type: "status";
  header?: string;
  getActive: (row: T) => boolean;
  activeLabel?: string;
  inactiveLabel?: string;
}

export interface AdminTableCustomColumn<T> extends AdminTableColumnBase {
  type: "custom";
  header: ReactNode;
  headerClassName?: string;
  cellClassName?: string;
  render: (row: T) => ReactNode;
}

export interface AdminTableTimestamps<T> {
  getCreatedAt: (row: T) => string | null | undefined;
  getUpdatedAt: (row: T) => string | null | undefined;
}

export interface AdminTableActions<T> {
  actionCount: AdminTableActionCount;
  render: (row: T) => ReactNode;
}

export interface AdminTableProps<T> {
  rows: T[];
  rowKey: (row: T) => string;
  columns: AdminTableColumn<T>[];
  tableClassName?: string;
  timestamps: AdminTableTimestamps<T>;
  actions: AdminTableActions<T>;
}

/** @deprecated Use {@link AdminTableColumn} */
export type AdminDataTableColumn<T> = AdminTableColumn<T>;
/** @deprecated Use {@link AdminTableProps} */
export type AdminDataTableProps<T> = AdminTableProps<T>;