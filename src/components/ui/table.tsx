import type { HTMLAttributes, TableHTMLAttributes, TdHTMLAttributes, ThHTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

type TableVariant = "default" | "admin";

interface TableProps extends TableHTMLAttributes<HTMLTableElement> {
  variant?: TableVariant;
}

export function Table({ className, variant = "default", ...props }: TableProps) {
  if (variant === "admin") {
    return (
      <div className="admin-table-scroll">
        <table className={cn("admin-table", className)} {...props} />
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto rounded-[var(--radius-lg)] border border-[var(--admin-border)]">
      <table className={cn("w-full min-w-[640px] text-sm", className)} {...props} />
    </div>
  );
}

export function TableHead({ className, ...props }: HTMLAttributes<HTMLTableSectionElement>) {
  return (
    <thead
      className={cn("bg-[var(--admin-muted-surface)] text-left text-[var(--admin-muted)]", className)}
      {...props}
    />
  );
}

export function TableBody({ className, ...props }: HTMLAttributes<HTMLTableSectionElement>) {
  return <tbody className={cn("divide-y divide-[var(--admin-border)]", className)} {...props} />;
}

export function TableRow({ className, ...props }: HTMLAttributes<HTMLTableRowElement>) {
  return (
    <tr
      className={cn(
        "bg-[var(--admin-surface)] transition hover:bg-[var(--admin-muted-surface)]/60",
        "admin-table-row",
        className
      )}
      {...props}
    />
  );
}

export function TableHeader({ className, ...props }: ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th
      className={cn(
        "px-4 py-3 text-xs font-semibold uppercase tracking-wide",
        "admin-table-th",
        className
      )}
      {...props}
    />
  );
}

export function TableCell({ className, ...props }: TdHTMLAttributes<HTMLTableCellElement>) {
  return (
    <td className={cn("px-4 py-3 text-[var(--admin-foreground)]", "admin-table-td", className)} {...props} />
  );
}