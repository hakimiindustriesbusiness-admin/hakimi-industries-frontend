import { z } from "zod";
import { adminSortOrderSchemaMinOne } from "@/lib/constants/admin-sort-order.constants";
import type { StoredMediaObject } from "@/types/media.types";

const mongoIdRegex = /^[a-f\d]{24}$/i;

const categoryImageFormSchema = z
  .object({
    key: z.string().min(1),
    url: z.string().url(),
  })
  .nullable()
  .optional();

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

export const createMainCategoryFormSchema = z.object({
  name: categoryNameSchema,
  description: descriptionSchema,
  sortOrder: adminSortOrderSchemaMinOne,
  image: categoryImageFormSchema,
});

export const createSubCategoryFormSchema = z.object({
  name: categoryNameSchema,
  parentId: z
    .string()
    .min(1, "Parent category is required.")
    .regex(mongoIdRegex, "Select a valid parent category."),
  description: descriptionSchema,
  sortOrder: adminSortOrderSchemaMinOne,
  image: categoryImageFormSchema,
});

export const editMainCategoryFormSchema = z.object({
  name: categoryNameSchema,
  description: descriptionSchema,
  sortOrder: adminSortOrderSchemaMinOne,
  image: categoryImageFormSchema,
  isActive: z.boolean(),
});

export const editSubCategoryFormSchema = z.object({
  name: categoryNameSchema,
  parentId: z
    .string()
    .min(1, "Parent category is required.")
    .regex(mongoIdRegex, "Select a valid parent category."),
  description: descriptionSchema,
  sortOrder: adminSortOrderSchemaMinOne,
  image: categoryImageFormSchema,
  isActive: z.boolean(),
});

export type CreateMainCategoryFormValues = z.infer<typeof createMainCategoryFormSchema>;
export type CreateSubCategoryFormValues = z.infer<typeof createSubCategoryFormSchema>;
export type EditMainCategoryFormValues = z.infer<typeof editMainCategoryFormSchema>;
export type EditSubCategoryFormValues = z.infer<typeof editSubCategoryFormSchema>;

export type CategoryImageFormValue = StoredMediaObject | null | undefined;