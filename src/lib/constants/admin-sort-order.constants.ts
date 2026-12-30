import { z } from "zod";

export const ADMIN_SORT_ORDER_MAX = 9999;
export const ADMIN_SORT_ORDER_MIN_ONE = 1;
export const ADMIN_SORT_ORDER_MIN_ZERO = 0;

export const adminSortOrderSchemaMinOne = z
  .number({ message: "Sort order must be a number." })
  .int("Sort order must be a whole number.")
  .min(ADMIN_SORT_ORDER_MIN_ONE, "Sort order must be at least 1.")
  .max(ADMIN_SORT_ORDER_MAX, "Sort order cannot exceed 9999.");

export const adminSortOrderSchemaMinZero = z
  .number({ message: "Sort order must be a number." })
  .int("Sort order must be a whole number.")
  .min(ADMIN_SORT_ORDER_MIN_ZERO, "Sort order cannot be negative.")
  .max(ADMIN_SORT_ORDER_MAX, "Sort order cannot exceed 9999.");