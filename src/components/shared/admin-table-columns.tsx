/**
 * Shared admin list table columns (counts, sort order, Created/Updated).
 *
 * Resource lists should use {@link AdminTable} (includes Created/Updated automatically).
 * These primitives remain for permissions matrix and internal use by AdminTable.
 */
import type { ReactNode, TdHTMLAttributes, ThHTMLAttributes } from "react";
import { TableCell, TableHeader } from "@/components/ui/table";
import { ADMIN_TABLE_UI } from "@/lib/constants/admin-table-ui.constants";
import { formatAdminDateTime } from "@/lib/utils/format-admin-datetime";
import { cn } from "@/lib/utils/cn";

type TableHeaderProps = ThHTMLAttributes<HTMLTableCellElement>;
type TableCellProps = TdHTMLAttributes<HTMLTableCellElement>;

/** Centered column header (labels such as Field names). */
export function AdminTableCenterHeader({
  children,
  className,
  colClassName,
  ...props
}: TableHeaderProps & { colClassName?: string }) {
  return (
    <TableHeader className={cn("admin-table-th-center", colClassName, className)} {...props}>
      {children}
    </TableHeader>
  );
}

/** Centered header for numeric count columns (`No. of …`). */
export function AdminTableCountHeader({
  children,
  className,
  colClassName,
  ...props
}: TableHeaderProps & { colClassName?: string }) {
  return (
    <TableHeader className={cn("admin-table-th-count", colClassName, className)} {...props}>
      {children}
    </TableHeader>
  );
}

/** Centered body cell for numeric counts. */
export function AdminTableCountCell({
  children,
  className,
  colClassName,
  muted,
  ...props
}: TableCellProps & { colClassName?: string; muted?: boolean }) {
  return (
    <TableCell
      className={cn(
        "admin-table-td-count",
        colClassName,
        muted && "text-[var(--admin-muted)]",
        className
      )}
      {...props}
    >
      {children}
    </TableCell>
  );
}

/** Shorthand count header using {@link ADMIN_TABLE_UI.noOf}. */
export function AdminTableNoOfHeader({
  noun,
  colClassName,
  className,
}: {
  noun: string;
  colClassName?: string;
  className?: string;
}) {
  return (
    <AdminTableCountHeader colClassName={colClassName} className={className}>
      {ADMIN_TABLE_UI.noOf(noun)}
    </AdminTableCountHeader>
  );
}

export function AdminTableSortOrderHeader({ colClassName }: { colClassName?: string }) {
  return (
    <AdminTableCountHeader colClassName={colClassName}>
      {ADMIN_TABLE_UI.sortOrder}
    </AdminTableCountHeader>
  );
}

export function AdminTableSortOrderCell({
  children,
  colClassName,
}: {
  children: ReactNode;
  colClassName?: string;
}) {
  return (
    <AdminTableCountCell colClassName={colClassName}>{children}</AdminTableCountCell>
  );
}

type DateTimeColumn = "created" | "updated";

export function AdminTableDateTimeHeader({
  column,
  colClassName,
  className,
}: {
  column: DateTimeColumn;
  colClassName?: string;
  className?: string;
}) {
  const label = column === "created" ? ADMIN_TABLE_UI.created : ADMIN_TABLE_UI.updated;
  return (
    <TableHeader className={cn("admin-table-th-datetime", colClassName, className)}>
      {label}
    </TableHeader>
  );
}

export function AdminTableDateTimeCell({
  value,
  colClassName,
  className,
}: {
  value: string | undefined | null;
  colClassName?: string;
  className?: string;
}) {
  return (
    <TableCell className={cn("admin-table-td-datetime", colClassName, className)}>
      {formatAdminDateTime(value)}
    </TableCell>
  );
}

const ADMIN_TABLE_DATETIME_COL_CLASS = "admin-table-col-datetime";

export interface AdminTableTimestamps {
  createdAt?: string | null;
  updatedAt?: string | null;
}

/** Two `<col>` entries for Created / Updated (place before actions col in `<colgroup>`). */
export function AdminTableDateTimeCols() {
  return (
    <>
      <col className={ADMIN_TABLE_DATETIME_COL_CLASS} />
      <col className={ADMIN_TABLE_DATETIME_COL_CLASS} />
    </>
  );
}

/** Centered Created + Updated headers (place before `AdminTableActionsHeader`). */
export function AdminTableDateTimeHeaders() {
  return (
    <>
      <AdminTableDateTimeHeader
        column="created"
        colClassName={ADMIN_TABLE_DATETIME_COL_CLASS}
      />
      <AdminTableDateTimeHeader
        column="updated"
        colClassName={ADMIN_TABLE_DATETIME_COL_CLASS}
      />
    </>
  );
}

/** Centered Created + Updated cells for a data row (place before `AdminTableActionsCell`). */
export function AdminTableDateTimeRowCells({ createdAt, updatedAt }: AdminTableTimestamps) {
  return (
    <>
      <AdminTableDateTimeCell
        value={createdAt}
        colClassName={ADMIN_TABLE_DATETIME_COL_CLASS}
      />
      <AdminTableDateTimeCell
        value={updatedAt}
        colClassName={ADMIN_TABLE_DATETIME_COL_CLASS}
      />
    </>
  );
}