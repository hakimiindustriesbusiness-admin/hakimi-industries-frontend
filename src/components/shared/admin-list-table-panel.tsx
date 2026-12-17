import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

interface AdminListTablePanelProps {
  children: ReactNode;
  className?: string;
}

export function AdminListTablePanel({ children, className }: AdminListTablePanelProps) {
  return <div className={cn("admin-list-table-panel", className)}>{children}</div>;
}