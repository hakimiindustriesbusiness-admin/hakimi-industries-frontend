import type { CSSProperties } from "react";

/** Option rows visible in admin dropdown menus before scrolling. */
export const ADMIN_DROPDOWN_VISIBLE_ROWS = 4;

/** Shared open-menu surface (portal) — keep in sync with `admin.css` dropdown portal rules. */
export const ADMIN_DROPDOWN_PORTAL_SURFACE_STYLE: CSSProperties = {
  backgroundColor: "#ffffff",
  border: "1.5px solid rgba(201, 152, 60, 0.72)",
  borderRadius: "0.75rem",
  boxShadow:
    "0 4px 6px -2px rgba(1, 28, 56, 0.08), 0 14px 32px -12px rgba(1, 28, 56, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.85)",
};

/**
 * Pixel height per option row — keep in sync with
 * `--admin-dropdown-option-row-height` in `admin.css`.
 */
export const ADMIN_DROPDOWN_OPTION_ROW_PX = 34;

/** Vertical padding inside the menu panel (top + bottom). */
export const ADMIN_DROPDOWN_MENU_PADDING_PX = 12;

/** Search field block above options when `enableSearch` is on. */
export const ADMIN_DROPDOWN_SEARCH_HEADER_PX = 56;

/** Preferred max panel height showing {@link ADMIN_DROPDOWN_VISIBLE_ROWS} rows. */
export function adminDropdownMenuMaxHeightPx(
  optionCount?: number,
  visibleRows: number = ADMIN_DROPDOWN_VISIBLE_ROWS
): number {
  const rows =
    optionCount != null && optionCount < visibleRows ? optionCount : visibleRows;
  return ADMIN_DROPDOWN_OPTION_ROW_PX * Math.max(rows, 1) + ADMIN_DROPDOWN_MENU_PADDING_PX;
}