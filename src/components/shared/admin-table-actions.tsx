import type { ThHTMLAttributes, TdHTMLAttributes } from "react";
import { TableCell, TableHeader } from "@/components/ui/table";
import { cn } from "@/lib/utils/cn";

export type AdminTableActionCount = 3 | 4 | 5;

function actionSlotClass(actionCount: AdminTableActionCount) {
  if (actionCount === 5) return "admin-table-actions-slot--5";
  if (actionCount === 4) return "admin-table-actions-slot--4";
  return "admin-table-actions-slot--3";
}

export function AdminTableActionsHeader({
  className,
  children = "Actions",
  actionCount = 3,
  ...props
}: ThHTMLAttributes<HTMLTableCellElement> & { actionCount?: AdminTableActionCount }) {
  return (
    <TableHeader
      className={cn("admin-table-th-actions", actionSlotClass(actionCount), className)}
      {...props}
    >
      {children}
    </TableHeader>
  );
}

export function AdminTableActionsCell({
  className,
  children,
  actionCount = 3,
  ...props
}: TdHTMLAttributes<HTMLTableCellElement> & { actionCount?: AdminTableActionCount }) {
  return (
    <TableCell
      className={cn("admin-table-td-actions", actionSlotClass(actionCount), className)}
      {...props}
    >
      <div className="admin-icon-action-toolbar admin-icon-action-toolbar--table">{children}</div>
    </TableCell>
  );
}