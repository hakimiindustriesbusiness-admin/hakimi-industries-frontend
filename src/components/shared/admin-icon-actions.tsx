"use client";

import { useCallback, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils/cn";

export type AdminIconActionTone = "default" | "danger" | "success";
export type AdminIconActionSize = "default" | "compact";

interface AdminIconActionToolbarProps {
  children: ReactNode;
  className?: string;
  /** Muted pill background (card / panel headers). */
  clustered?: boolean;
}

export function AdminIconActionToolbar({
  children,
  className,
  clustered = false,
}: AdminIconActionToolbarProps) {
  return (
    <div
      className={cn(
        "admin-icon-action-toolbar",
        clustered && "admin-icon-action-toolbar--clustered",
        className
      )}
    >
      {children}
    </div>
  );
}

interface AdminIconActionButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  tone?: AdminIconActionTone;
  size?: AdminIconActionSize;
  children: ReactNode;
  showTooltip?: boolean;
}

export function AdminIconActionButton({
  label,
  tone = "default",
  size = "default",
  showTooltip = true,
  className,
  children,
  onMouseEnter,
  onMouseLeave,
  onFocus,
  onBlur,
  ...props
}: AdminIconActionButtonProps) {
  const anchorRef = useRef<HTMLButtonElement>(null);
  const [tipState, setTipState] = useState<{ top: number; left: number; visible: boolean }>({
    top: 0,
    left: 0,
    visible: false,
  });

  const showTip = useCallback(() => {
    if (!showTooltip) return;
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
  }, [showTooltip]);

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
          "admin-icon-action-btn",
          size === "compact" && "admin-icon-action-btn--compact",
          tone === "danger" && "admin-icon-action-btn--danger",
          tone === "success" && "admin-icon-action-btn--success",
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

      {showTooltip &&
        tipState.visible &&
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