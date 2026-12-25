"use client";

import { useLayoutEffect, useState, type CSSProperties, type RefObject } from "react";

const MENU_GAP_PX = 6;
const DEFAULT_MAX_HEIGHT_PX = 224;

export function useAdminFloatingMenu(
  open: boolean,
  anchorRef: RefObject<HTMLElement | null>,
  optionsLength: number
) {
  const [style, setStyle] = useState<CSSProperties>({ visibility: "hidden" });

  useLayoutEffect(() => {
    if (!open) return;

    const update = () => {
      const anchor = anchorRef.current;
      if (!anchor) return;

      const rect = anchor.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom - MENU_GAP_PX;
      const spaceAbove = rect.top - MENU_GAP_PX;
      const openUp = spaceBelow < 140 && spaceAbove > spaceBelow;
      const available = openUp ? spaceAbove : spaceBelow;
      const maxHeight = Math.max(120, Math.min(DEFAULT_MAX_HEIGHT_PX, available));

      if (openUp) {
        setStyle({
          position: "fixed",
          left: rect.left,
          width: rect.width,
          bottom: window.innerHeight - rect.top + MENU_GAP_PX,
          maxHeight,
          zIndex: 10050,
          visibility: "visible",
        });
      } else {
        setStyle({
          position: "fixed",
          left: rect.left,
          width: rect.width,
          top: rect.bottom + MENU_GAP_PX,
          maxHeight,
          zIndex: 10050,
          visibility: "visible",
        });
      }
    };

    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [open, anchorRef, optionsLength]);

  return open ? style : undefined;
}