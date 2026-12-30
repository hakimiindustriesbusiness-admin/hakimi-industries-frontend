"use client";

import { useLayoutEffect, useState, type CSSProperties, type RefObject } from "react";
import {
  ADMIN_DROPDOWN_OPTION_ROW_PX,
  ADMIN_DROPDOWN_SEARCH_HEADER_PX,
  ADMIN_DROPDOWN_VISIBLE_ROWS,
  adminDropdownMenuMaxHeightPx,
} from "@/lib/constants/admin-dropdown-ui.constants";

const MENU_GAP_PX = 6;

export function useAdminFloatingMenu(
  open: boolean,
  anchorRef: RefObject<HTMLElement | null>,
  optionsLength: number,
  searchable = false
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
      const searchExtra = searchable ? ADMIN_DROPDOWN_SEARCH_HEADER_PX : 0;
      const preferredMaxHeight = adminDropdownMenuMaxHeightPx(optionsLength) + searchExtra;
      const openUp = spaceBelow < preferredMaxHeight * 0.6 && spaceAbove > spaceBelow;
      const available = Math.max(
        ADMIN_DROPDOWN_OPTION_ROW_PX + 8 + searchExtra,
        openUp ? spaceAbove : spaceBelow
      );
      const panelHeight = Math.min(preferredMaxHeight, available);
      const needsScroll = optionsLength > ADMIN_DROPDOWN_VISIBLE_ROWS;

      const sizeStyle: CSSProperties = {
        display: "flex",
        flexDirection: "column",
        maxHeight: panelHeight,
        overflowX: "hidden",
        overflowY: "hidden",
        ...(needsScroll ? { height: panelHeight } : { height: "auto" }),
      };

      if (openUp) {
        setStyle({
          position: "fixed",
          left: rect.left,
          width: rect.width,
          bottom: window.innerHeight - rect.top + MENU_GAP_PX,
          zIndex: 11000,
          visibility: "visible",
          ...sizeStyle,
        });
      } else {
        setStyle({
          position: "fixed",
          left: rect.left,
          width: rect.width,
          top: rect.bottom + MENU_GAP_PX,
          zIndex: 11000,
          visibility: "visible",
          ...sizeStyle,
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
  }, [open, anchorRef, optionsLength, searchable]);

  return open ? style : undefined;
}