import type { ThHTMLAttributes, TdHTMLAttributes } from "react";
import { TableCell, TableHeader } from "@/components/ui/table";
import { cn } from "@/lib/utils/cn";

export function AdminTableActionsHeader({
  className,
  children = "Actions",
  ...props
}: ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <TableHeader className={cn("admin-table-th-actions", className)} {...props}>
      {children}
    </TableHeader>
  );
}

export function AdminTableActionsCell({
  className,
  children,
  ...props
}: TdHTMLAttributes<HTMLTableCellElement>) {
  return (
    <TableCell className={cn("admin-table-td-actions", className)} {...props}>
      <div className="admin-table-row-actions">{children}</div>
    </TableCell>
  );
}
