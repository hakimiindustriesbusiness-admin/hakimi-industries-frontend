"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

interface DropdownMenuProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger: ReactNode;
  children: ReactNode;
  align?: "start" | "end";
  panelClassName?: string;
}

export function DropdownMenu({
  open,
  onOpenChange,
  trigger,
  children,
  align = "end",
  panelClassName,
}: DropdownMenuProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onOpenChange(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [open, onOpenChange]);

  return (
    <div ref={ref} className="relative inline-block text-left">
      <div onClick={() => onOpenChange(!open)}>{trigger}</div>
      {open && (
        <div
          className={cn(
            "absolute z-40 mt-2 min-w-[min(18rem,92vw)] overflow-hidden rounded-[var(--radius-lg)] border border-[var(--admin-border)] bg-[var(--admin-surface)] shadow-[var(--shadow-md)]",
            align === "end" ? "right-0" : "left-0",
            panelClassName
          )}
        >
          {children}
        </div>
      )}
    </div>
  );
}

export function DropdownMenuItem({
  children,
  onClick,
  destructive,
  icon,
  className,
}: {
  children: ReactNode;
  onClick?: () => void;
  destructive?: boolean;
  icon?: ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      className={cn(
        "flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm transition",
        destructive
          ? "text-[var(--admin-danger)] hover:bg-red-50"
          : "text-[var(--admin-foreground)] hover:bg-[var(--admin-muted-surface)]",
        className
      )}
      onClick={onClick}
    >
      {icon}
      <span>{children}</span>
    </button>
  );
}