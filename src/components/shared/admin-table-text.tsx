"use client";

import { useCallback, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils/cn";

interface AdminTableTextProps {
  children: string;
  className?: string;
  /** When set, tooltip shows this instead of `children`. */
  tooltip?: string;
}

/** Ellipsis cell text with portal tooltip on hover (full value). */
export function AdminTableText({ children, className, tooltip }: AdminTableTextProps) {
  const tip = tooltip ?? children;
  const anchorRef = useRef<HTMLSpanElement>(null);
  const [tipState, setTipState] = useState<{ top: number; left: number; visible: boolean }>({
    top: 0,
    left: 0,
    visible: false,
  });

  const showTip = useCallback(() => {
    const anchor = anchorRef.current;
    if (!anchor) return;

    const rect = anchor.getBoundingClientRect();
    const left = Math.min(rect.left, window.innerWidth - 16 - 240);
    setTipState({
      top: rect.bottom + 8,
      left: Math.max(8, left),
      visible: true,
    });
  }, []);

  const hideTip = useCallback(() => {
    setTipState((s) => ({ ...s, visible: false }));
  }, []);

  if (!children?.trim() || children === "—") {
    return <span className="admin-table-text admin-table-text--empty">—</span>;
  }

  return (
    <>
      <span
        ref={anchorRef}
        className={cn("admin-table-text admin-table-text--interactive", className)}
        title={tip}
        tabIndex={0}
        onMouseEnter={showTip}
        onMouseLeave={hideTip}
        onFocus={showTip}
        onBlur={hideTip}
      >
        <span className="admin-table-text-ellipsis">{children}</span>
      </span>

      {tipState.visible &&
        typeof document !== "undefined" &&
        createPortal(
          <div data-theme-scope="admin">
            <div
              role="tooltip"
              className="admin-table-tooltip-floating"
              style={{ top: tipState.top, left: tipState.left }}
            >
              {tip}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}