"use client";

import { Fragment, useMemo } from "react";
import { AdminTableActionsCell, AdminTableActionsHeader } from "@/components/shared/admin-table-actions";
import {
  AdminTableCenterHeader,
  AdminTableCountCell,
  AdminTableCountHeader,
  AdminTableDateTimeCols,
  AdminTableDateTimeHeaders,
  AdminTableDateTimeRowCells,
  AdminTableNoOfHeader,
  AdminTableSortOrderCell,
  AdminTableSortOrderHeader,
} from "@/components/shared/admin-table-columns";
import { AdminTableText } from "@/components/shared/admin-table-text";
import { ADMIN_TABLE_UI } from "@/lib/constants/admin-table-ui.constants";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils/cn";
import type { AdminTableColumn, AdminTableProps } from "@/components/shared/admin-table.types";

export type {
  AdminTableActions,
  AdminTableColumn,
  AdminTableCustomColumn,
  AdminTableNoOfColumn,
  AdminTableProps,
  AdminTableStatusColumn,
  AdminTableTextColumn,
  AdminTableTimestamps,
} from "@/components/shared/admin-table.types";
export { adminDefaultTimestamps } from "@/components/shared/admin-table.helpers";

function isAfterTimestamps<T>(column: AdminTableColumn<T>) {
  return column.placement === "afterTimestamps";
}

function renderColumnHeader<T>(column: AdminTableColumn<T>) {
  switch (column.type) {
    case "text":
      return (
        <TableHeader className={cn(column.colClass, column.headerClassName)}>
          {column.header}
        </TableHeader>
      );
    case "centerText":
      return (
        <AdminTableCenterHeader colClassName={column.colClass}>
          {column.header}
        </AdminTableCenterHeader>
      );
    case "count":
      return (
        <AdminTableCountHeader colClassName={column.colClass}>
          {column.header}
        </AdminTableCountHeader>
      );
    case "noOf":
      return <AdminTableNoOfHeader noun={column.noun} colClassName={column.colClass} />;
    case "sortOrder":
      return <AdminTableSortOrderHeader colClassName={column.colClass} />;
    case "status":
      return (
        <TableHeader className={column.colClass}>{column.header ?? ADMIN_TABLE_UI.status}</TableHeader>
      );
    case "custom":
      return (
        <TableHeader className={cn(column.colClass, column.headerClassName)}>
          {column.header}
        </TableHeader>
      );
    default:
      return null;
  }
}

function renderColumnCell<T>(column: AdminTableColumn<T>, row: T) {
  switch (column.type) {
    case "text": {
      const value = column.getValue(row);
      const tooltip = column.getTooltip?.(row);
      return (
        <TableCell className={cn(column.colClass, column.emphasis && "font-medium", column.cellClassName)}>
          <AdminTableText tooltip={tooltip}>{value}</AdminTableText>
        </TableCell>
      );
    }
    case "centerText":
      return (
        <TableCell className={column.colClass}>
          <AdminTableText>{column.getValue(row)}</AdminTableText>
        </TableCell>
      );
    case "count": {
      const muted =
        typeof column.muted === "function" ? column.muted(row) : Boolean(column.muted);
      return (
        <AdminTableCountCell colClassName={column.colClass} muted={muted}>
          {column.getValue(row)}
        </AdminTableCountCell>
      );
    }
    case "noOf":
      return (
        <AdminTableCountCell colClassName={column.colClass}>
          {column.getValue(row)}
        </AdminTableCountCell>
      );
    case "sortOrder":
      return (
        <AdminTableSortOrderCell colClassName={column.colClass}>
          {column.getValue(row)}
        </AdminTableSortOrderCell>
      );
    case "status": {
      const active = column.getActive(row);
      return (
        <TableCell className={column.colClass}>
          <Badge variant={active ? "success" : "danger"}>
            {active
              ? (column.activeLabel ?? "Active")
              : (column.inactiveLabel ?? "Inactive")}
          </Badge>
        </TableCell>
      );
    }
    case "custom":
      return (
        <TableCell className={cn(column.colClass, column.cellClassName)}>
          {column.render(row)}
        </TableCell>
      );
    default:
      return null;
  }
}

function ColGroupCol<T>({ column }: { column: AdminTableColumn<T> }) {
  return <col className={column.colClass} style={column.colStyle} />;
}

/**
 * Config-driven admin list table. Pass column definitions (JSON-like config),
 * timestamp accessors, and row actions — Created/Updated and sticky Actions
 * are applied in one place for every resource list.
 */
export function AdminTable<T>({
  rows,
  rowKey,
  columns,
  tableClassName,
  timestamps,
  actions,
}: AdminTableProps<T>) {
  const { beforeTimestamps, afterTimestamps } = useMemo(() => {
    const before: AdminTableColumn<T>[] = [];
    const after: AdminTableColumn<T>[] = [];
    for (const column of columns) {
      if (isAfterTimestamps(column)) after.push(column);
      else before.push(column);
    }
    return { beforeTimestamps: before, afterTimestamps: after };
  }, [columns]);

  const actionsColClass =
    actions.actionCount === 5
      ? "admin-table-col-actions admin-table-col-actions--5"
      : actions.actionCount === 4
        ? "admin-table-col-actions admin-table-col-actions--4"
        : "admin-table-col-actions admin-table-col-actions--3";

  return (
    <Table variant="admin" className={tableClassName}>
      <colgroup>
        {beforeTimestamps.map((column) => (
          <ColGroupCol key={column.id} column={column} />
        ))}
        <AdminTableDateTimeCols />
        {afterTimestamps.map((column) => (
          <ColGroupCol key={column.id} column={column} />
        ))}
        <col className={actionsColClass} />
      </colgroup>
      <TableHead>
        <TableRow>
          {beforeTimestamps.map((column) => (
            <Fragment key={column.id}>{renderColumnHeader(column)}</Fragment>
          ))}
          <AdminTableDateTimeHeaders />
          {afterTimestamps.map((column) => (
            <Fragment key={column.id}>{renderColumnHeader(column)}</Fragment>
          ))}
          <AdminTableActionsHeader actionCount={actions.actionCount} />
        </TableRow>
      </TableHead>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={rowKey(row)}>
            {beforeTimestamps.map((column) => (
              <Fragment key={column.id}>{renderColumnCell(column, row)}</Fragment>
            ))}
            <AdminTableDateTimeRowCells
              createdAt={timestamps.getCreatedAt(row)}
              updatedAt={timestamps.getUpdatedAt(row)}
            />
            {afterTimestamps.map((column) => (
              <Fragment key={column.id}>{renderColumnCell(column, row)}</Fragment>
            ))}
            <AdminTableActionsCell actionCount={actions.actionCount}>
              {actions.render(row)}
            </AdminTableActionsCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

/** @deprecated Use {@link AdminTable} */
export const AdminDataTable = AdminTable;