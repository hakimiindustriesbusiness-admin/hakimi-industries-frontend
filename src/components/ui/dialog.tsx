"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { HiOutlineXMark } from "react-icons/hi2";
import { cn } from "@/lib/utils/cn";
import { useThemeScope } from "@/providers/theme-provider";

const sizeClassMap = {
  sm: "admin-modal-panel--sm",
  md: "admin-modal-panel--md",
  lg: "admin-modal-panel--lg",
} as const;

export interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  headerIcon?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  className?: string;
  panelClassName?: string;
  size?: keyof typeof sizeClassMap;
}

export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  headerIcon,
  children,
  footer,
  className,
  panelClassName,
  size = "md",
}: DialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const themeScope = useThemeScope();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onOpenChange(false);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onOpenChange]);

  if (!open || typeof document === "undefined") return null;

  const describedBy = description ? descriptionId : undefined;

  return createPortal(
    <div
      className={cn("admin-modal-root", className)}
      data-theme-scope={themeScope ?? undefined}
    >
      <div className="admin-modal-viewport">
        <button
          type="button"
          className="admin-modal-overlay"
          aria-label="Close dialog overlay"
          onClick={() => onOpenChange(false)}
        />
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          aria-describedby={describedBy}
          className={cn("admin-modal-panel", sizeClassMap[size], panelClassName)}
        >
          <header className="admin-modal-header">
            <div className="admin-modal-header-bar" aria-hidden />
            <div className="admin-modal-header-inner">
              <div className="admin-modal-header-copy">
                {headerIcon && <span className="admin-modal-header-icon">{headerIcon}</span>}
                <div className="admin-modal-header-text">
                  <h2 id={titleId} className="admin-modal-title">
                    {title}
                  </h2>
                  {description && (
                    <p id={descriptionId} className="admin-modal-description">
                      {description}
                    </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                className="admin-modal-close"
                onClick={() => onOpenChange(false)}
                aria-label="Close"
              >
                <HiOutlineXMark className="h-5 w-5" aria-hidden />
              </button>
            </div>
          </header>

          {children && <div className="admin-modal-body">{children}</div>}

          {footer && <footer className="admin-modal-footer">{footer}</footer>}
        </div>
      </div>
    </div>,
    document.body
  );
}