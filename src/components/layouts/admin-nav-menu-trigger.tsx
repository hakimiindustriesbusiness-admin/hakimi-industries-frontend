"use client";

import { cn } from "@/lib/utils/cn";

interface AdminNavMenuTriggerProps {
  open: boolean;
  onToggle: () => void;
}

export function AdminNavMenuTrigger({ open, onToggle }: AdminNavMenuTriggerProps) {
  return (
    <button
      type="button"
      className={cn("admin-nav-menu-trigger", open && "admin-nav-menu-trigger--open")}
      onClick={onToggle}
      aria-label={open ? "Close menu" : "Open menu"}
      aria-expanded={open}
    >
      <span className="admin-nav-menu-bars" aria-hidden>
        <span />
        <span />
        <span />
      </span>
    </button>
  );
}