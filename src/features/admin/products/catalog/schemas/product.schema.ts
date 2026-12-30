import { z } from "zod";
import { adminSortOrderSchemaMinZero } from "@/lib/constants/admin-sort-order.constants";
import {
  PRODUCT_GST_TYPE_OPTIONS,
  PRODUCT_GST_VALUE_MAX,
  PRODUCT_GST_VALUE_MIN,
} from "@/lib/constants/product-catalog.constants";
import type { StoredMediaObject } from "@/types/media.types";

const productGstTypeValues = PRODUCT_GST_TYPE_OPTIONS.map((option) => option.value) as [
  (typeof PRODUCT_GST_TYPE_OPTIONS)[number]["value"],
  ...(typeof PRODUCT_GST_TYPE_OPTIONS)[number]["value"][],
];

const productGstFields = {
  hsnCode: z.string().trim().max(20, "HSN code cannot exceed 20 characters."),
  gstApplicable: z.boolean(),
  gstType: z.enum(productGstTypeValues),
  gstValue: z
    .number({ message: "Enter a valid GST value." })
    .min(PRODUCT_GST_VALUE_MIN, `GST value must be at least ${PRODUCT_GST_VALUE_MIN}.`)
    .max(PRODUCT_GST_VALUE_MAX, `GST value cannot exceed ${PRODUCT_GST_VALUE_MAX}.`),
};

const mongoIdRegex = /^[a-f\d]{24}$/i;

const productImageFormSchema = z.object({
  key: z.string().min(1),
  url: z.string().url(),
  alt: z.string().trim().min(1, "Alt text is required."),
});

const galleryImageFormSchema = productImageFormSchema.extend({
  sortOrder: adminSortOrderSchemaMinZero,
});

const productSeoFormSchema = z.object({
  metaTitle: z
    .string()
    .trim()
    .min(1, "Meta title is required.")
    .max(200, "Meta title cannot exceed 200 characters."),
  metaDescription: z
    .string()
    .trim()
    .min(1, "Meta description is required.")
    .max(500, "Meta description cannot exceed 500 characters."),
  metaKeywordsInput: z.string().trim().max(2000, "Keywords are too long."),
});

export const productGstFormDefaults = {
  hsnCode: "",
  gstApplicable: true,
  gstType: "percentage" as const,
  gstValue: 0,
};

const sharedProductFields = {
  ...productGstFields,
  name: z
    .string()
    .trim()
    .min(1, "Name is required.")
    .max(200, "Name cannot exceed 200 characters."),
  categoryId: z
    .string()
    .min(1, "Category is required.")
    .regex(mongoIdRegex, "Select a valid category."),
  subcategoryId: z
    .string()
    .min(1, "Subcategory is required.")
    .regex(mongoIdRegex, "Select a valid subcategory."),
  shortDescription: z
    .string()
    .trim()
    .min(1, "Short description is required.")
    .max(500, "Short description cannot exceed 500 characters."),
  fullDescription: z
    .string()
    .trim()
    .min(1, "Full description is required.")
    .max(10000, "Full description cannot exceed 10000 characters."),
  thumbnailImage: productImageFormSchema,
  galleryImages: z.array(galleryImageFormSchema).max(20, "At most 20 gallery images."),
  seo: productSeoFormSchema,
};

export const createProductFormSchema = z
  .object({
    ...sharedProductFields,
  })
  .superRefine((data, ctx) => {
    if (!data.thumbnailImage.key?.trim() || !data.thumbnailImage.url?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Thumbnail image is required.",
        path: ["thumbnailImage"],
      });
    }
  });

export const editProductFormSchema = z.object({
  ...sharedProductFields,
  sortOrder: adminSortOrderSchemaMinZero,
  status: z.enum(["active", "inactive"]),
});

export type CreateProductFormValues = z.infer<typeof createProductFormSchema>;
export type EditProductFormValues = z.infer<typeof editProductFormSchema>;

export type ProductThumbnailFormValue = StoredMediaObject & { alt?: string };

export function parseMetaKeywordsInput(input: string): string[] {
  return input
    .split(/[,;\n]/)
    .map((part) => part.trim())
    .filter(Boolean);
}

export function formatMetaKeywordsForInput(keywords: string[]): string {
  return keywords.join(", ");
}