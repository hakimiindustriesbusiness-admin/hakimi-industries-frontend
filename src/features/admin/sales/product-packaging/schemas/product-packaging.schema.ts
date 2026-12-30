import { z } from "zod";
import { adminSortOrderSchemaMinOne } from "@/lib/constants/admin-sort-order.constants";
import {
  PACKAGING_TYPE_VALUES,
  PACKAGING_UNIT_VALUES,
} from "@/lib/constants/product-packaging.constants";

const imageSchema = z
  .object({
    key: z.string().min(1),
    url: z.string().url(),
  })
  .nullable();

const packagingOptionSchema = z
  .string()
  .trim()
  .min(1, "Packaging option is required.")
  .max(200, "Packaging option cannot exceed 200 characters.");

const quantitySchema = z
  .number({ message: "Quantity must be a number." })
  .positive("Quantity must be greater than zero.");

const packagingTypeSchema = z
  .string()
  .refine(
    (value): value is (typeof PACKAGING_TYPE_VALUES)[number] =>
      (PACKAGING_TYPE_VALUES as readonly string[]).includes(value),
    { message: "Select a packaging type." }
  );

const packagingUnitSchema = z
  .string()
  .refine(
    (value): value is (typeof PACKAGING_UNIT_VALUES)[number] =>
      (PACKAGING_UNIT_VALUES as readonly string[]).includes(value),
    { message: "Select a unit." }
  );

const basePackagingFormSchema = z.object({
  packagingOption: packagingOptionSchema,
  packagingType: packagingTypeSchema,
  quantity: quantitySchema,
  unit: packagingUnitSchema,
  sortOrder: adminSortOrderSchemaMinOne,
  status: z.enum(["active", "inactive"]),
  showOnClient: z.boolean().default(false),
  isStandard: z.boolean().default(false),
  image: imageSchema,
});

export const productPackagingCreateFormSchema = basePackagingFormSchema.superRefine(
  (values, ctx) => {
    if (!values.image?.key) {
      ctx.addIssue({
        code: "custom",
        message: "Packaging image is required.",
        path: ["image"],
      });
    }
  }
);

export const productPackagingEditFormSchema = basePackagingFormSchema;

export type ProductPackagingCreateFormValues = z.input<typeof productPackagingCreateFormSchema>;
export type ProductPackagingCreateFormOutput = z.output<typeof productPackagingCreateFormSchema>;
export type ProductPackagingEditFormValues = z.input<typeof productPackagingEditFormSchema>;
export type ProductPackagingEditFormOutput = z.output<typeof productPackagingEditFormSchema>;