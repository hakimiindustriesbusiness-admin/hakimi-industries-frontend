"use client";

import { createPortal } from "react-dom";
import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { ADMIN_DROPDOWN_PORTAL_SURFACE_STYLE } from "@/lib/constants/admin-dropdown-ui.constants";

interface AdminFloatingMenuPortalProps {
  open: boolean;
  style: CSSProperties | undefined;
  children: ReactNode;
  menuRef?: React.RefObject<HTMLDivElement | null>;
  className?: string;
  /** Applies the standard white + gold-border menu surface on the portal root. */
  dropdownSurface?: boolean;
}

export function AdminFloatingMenuPortal({
  open,
  style,
  children,
  menuRef,
  className,
  dropdownSurface = false,
}: AdminFloatingMenuPortalProps) {
  if (!open || !style || typeof document === "undefined") {
    return null;
  }

  const mergedStyle: CSSProperties = dropdownSurface
    ? { ...ADMIN_DROPDOWN_PORTAL_SURFACE_STYLE, ...style }
    : style;

  return createPortal(
    <div
      ref={menuRef}
      data-theme-scope="admin"
      className={cn(
        "admin-floating-menu-portal",
        dropdownSurface && "admin-floating-menu-portal--dropdown",
        className
      )}
      style={mergedStyle}
    >
      {children}
    </div>,
    document.body
  );
}