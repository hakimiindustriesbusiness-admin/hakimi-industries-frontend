import { z } from "zod";
import {
  ADMIN_SORT_ORDER_MAX,
  adminSortOrderSchemaMinZero,
} from "@/lib/constants/admin-sort-order.constants";

const categoryNameSchema = z
  .string()
  .trim()
  .min(1, "Name is required.")
  .max(200, "Name cannot exceed 200 characters.");

const descriptionSchema = z
  .string()
  .trim()
  .max(2000, "Description cannot exceed 2000 characters.")
  .optional()
  .or(z.literal(""));

const statusSchema = z.enum(["active", "inactive"], {
  message: "Select a status.",
});

const createSortOrderSchema = z
  .number({ message: "Sort order must be a number." })
  .or(z.nan())
  .transform((val) => (Number.isNaN(val) ? 1 : val))
  .pipe(
    z
      .number()
      .int("Sort order must be a whole number.")
      .min(0, "Sort order cannot be negative.")
      .max(ADMIN_SORT_ORDER_MAX, "Sort order cannot exceed 9999.")
  );

const baseBusinessCategoryFormSchema = z.object({
  name: categoryNameSchema,
  description: descriptionSchema,
  status: statusSchema,
});

export const businessCategoryCreateFormSchema = baseBusinessCategoryFormSchema.extend({
  sortOrder: createSortOrderSchema,
});

export const businessCategoryEditFormSchema = baseBusinessCategoryFormSchema.extend({
  sortOrder: adminSortOrderSchemaMinZero,
});

export type BusinessCategoryCreateFormValues = z.input<typeof businessCategoryCreateFormSchema>;
export type BusinessCategoryCreateFormOutput = z.output<typeof businessCategoryCreateFormSchema>;
export type BusinessCategoryEditFormValues = z.input<typeof businessCategoryEditFormSchema>;
export type BusinessCategoryEditFormOutput = z.output<typeof businessCategoryEditFormSchema>;