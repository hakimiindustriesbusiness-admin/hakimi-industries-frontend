"use client";

import { useCallback, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils/cn";

export type AdminTableIconButtonTone = "default" | "danger" | "success";

interface AdminTableIconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  tone?: AdminTableIconButtonTone;
  children: ReactNode;
}

export function AdminTableIconButton({
  label,
  tone = "default",
  className,
  children,
  onMouseEnter,
  onMouseLeave,
  onFocus,
  onBlur,
  ...props
}: AdminTableIconButtonProps) {
  const anchorRef = useRef<HTMLButtonElement>(null);
  const [tipState, setTipState] = useState<{ top: number; left: number; visible: boolean }>({
    top: 0,
    left: 0,
    visible: false,
  });

  const showTip = useCallback(() => {
    const anchor = anchorRef.current;
    if (!anchor) return;
    const rect = anchor.getBoundingClientRect();
    const tipWidth = 140;
    const left = Math.min(
      Math.max(8, rect.left + rect.width / 2 - tipWidth / 2),
      window.innerWidth - tipWidth - 8
    );
    setTipState({
      top: rect.bottom + 8,
      left,
      visible: true,
    });
  }, []);

  const hideTip = useCallback(() => {
    setTipState((s) => ({ ...s, visible: false }));
  }, []);

  return (
    <>
      <button
        ref={anchorRef}
        type="button"
        aria-label={label}
        title={label}
        className={cn(
          "admin-table-icon-btn",
          tone === "danger" && "admin-table-icon-btn--danger",
          tone === "success" && "admin-table-icon-btn--success",
          className
        )}
        onMouseEnter={(e) => {
          showTip();
          onMouseEnter?.(e);
        }}
        onMouseLeave={(e) => {
          hideTip();
          onMouseLeave?.(e);
        }}
        onFocus={(e) => {
          showTip();
          onFocus?.(e);
        }}
        onBlur={(e) => {
          hideTip();
          onBlur?.(e);
        }}
        {...props}
      >
        {children}
      </button>

      {tipState.visible &&
        typeof document !== "undefined" &&
        createPortal(
          <div data-theme-scope="admin">
            <div
              role="tooltip"
              className="admin-table-tooltip-floating admin-table-tooltip-floating--compact"
              style={{ top: tipState.top, left: tipState.left }}
            >
              {label}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}