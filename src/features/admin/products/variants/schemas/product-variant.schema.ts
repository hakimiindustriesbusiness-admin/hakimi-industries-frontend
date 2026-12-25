import { z } from "zod";

export const productVariantMetaSchema = z.object({
  categoryId: z.string().trim().min(1, "Main category is required."),
  subcategoryId: z.string().trim().min(1, "Subcategory is required."),
  name: z.string().trim().min(1, "Variant name is required.").max(160),
  isDefault: z.boolean(),
  sortOrder: z.number().int().min(0).max(9999),
  status: z.enum(["active", "inactive"]),
  productId: z.string().trim().min(1, "Select a product to continue."),
});

export type ProductVariantMetaFormValues = z.infer<typeof productVariantMetaSchema>;

export const productVariantCreateFormSchema = productVariantMetaSchema;

export const productVariantEditFormSchema = productVariantMetaSchema.omit({
  productId: true,
  categoryId: true,
  subcategoryId: true,
});

export type ProductVariantCreateFormValues = z.infer<typeof productVariantCreateFormSchema>;
export type ProductVariantEditFormValues = z.infer<typeof productVariantEditFormSchema>;