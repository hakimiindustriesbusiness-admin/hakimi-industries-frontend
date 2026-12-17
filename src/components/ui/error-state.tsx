import { HiOutlineExclamationTriangle } from "react-icons/hi2";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

interface ErrorStateProps {
  title?: string;
  message: string;
  action?: ReactNode;
  className?: string;
}

export function ErrorState({
  title = "Something went wrong",
  message,
  action,
  className,
}: ErrorStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-[var(--radius-lg)] border border-red-200 bg-red-50/50 px-6 py-10 text-center",
        className
      )}
    >
      <HiOutlineExclamationTriangle className="mb-3 h-8 w-8 text-[var(--admin-danger)]" />
      <h3 className="text-base font-semibold text-[var(--admin-foreground)]">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-[var(--admin-muted)]">{message}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}