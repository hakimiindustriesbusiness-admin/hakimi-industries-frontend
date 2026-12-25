"use client";

import { createPortal } from "react-dom";
import type { CSSProperties, ReactNode } from "react";

interface AdminFloatingMenuPortalProps {
  open: boolean;
  style: CSSProperties | undefined;
  children: ReactNode;
  menuRef?: React.RefObject<HTMLDivElement | null>;
}

export function AdminFloatingMenuPortal({
  open,
  style,
  children,
  menuRef,
}: AdminFloatingMenuPortalProps) {
  if (!open || !style || typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <div
      ref={menuRef}
      data-theme-scope="admin"
      className="admin-floating-menu-portal"
      style={style}
    >
      {children}
    </div>,
    document.body
  );
}