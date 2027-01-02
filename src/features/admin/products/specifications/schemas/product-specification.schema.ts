import { z } from "zod";
import { adminSortOrderSchemaMinZero } from "@/lib/constants/admin-sort-order.constants";
import { SPECIFICATION_TYPES_WITH_OPTIONS } from "@/lib/constants/product-specifications.constants";
import { SPECIFICATION_UI } from "@/lib/constants/specification-ui.constants";

const specificationOptionSchema = z.object({
  label: z.string().trim().min(1, "Option label is required.").max(120),
  displayLabel: z.string().trim().min(1, "Display label is required.").max(120),
  value: z.string().trim().min(1, "Option value is required.").max(120),
});

export function emptySpecificationOption(): z.infer<typeof specificationOptionSchema> {
  return { label: "", displayLabel: "", value: "" };
}

export const specificationAttributeSchema = z
  .object({
    label: z.string().trim().min(1, "Label is required.").max(120),
    /** Populated from API on edit only — not shown in forms; codes are assigned by the backend. */
    code: z.string().optional(),
    type: z.enum(["text", "number", "select", "multiselect", "boolean", "textarea"]),
    required: z.boolean(),
    isActive: z.boolean(),
    sortOrder: adminSortOrderSchemaMinZero,
    placeholder: z.string().max(200).optional(),
    unit: z.string().max(32).optional(),
    minLength: z.number().int().min(0).optional(),
    maxLength: z.number().int().min(0).optional(),
    min: z.number().optional(),
    max: z.number().optional(),
    options: z.array(specificationOptionSchema).optional(),
  })
  .superRefine((attribute, ctx) => {
    if (attribute.minLength != null && attribute.maxLength != null) {
      if (attribute.minLength > attribute.maxLength) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Minimum length cannot exceed maximum length.",
          path: ["minLength"],
        });
      }
    }
    if (attribute.min != null && attribute.max != null && attribute.min > attribute.max) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Minimum value cannot exceed maximum value.",
        path: ["min"],
      });
    }
    if (SPECIFICATION_TYPES_WITH_OPTIONS.has(attribute.type)) {
      const options = attribute.options ?? [];
      if (options.length < 1) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Add at least one option.",
          path: ["options"],
        });
      }
      const values = new Set<string>();
      options.forEach((option, index) => {
        if (values.has(option.value)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Option values must be unique.",
            path: ["options", index, "value"],
          });
        }
        values.add(option.value);
      });
    }
  });

export const productSpecificationFormSchema = z
  .object({
    categoryId: z.string().trim().min(1, "Main category is required."),
    subcategoryId: z.string().trim().min(1, "Subcategory is required."),
    status: z.enum(["active", "inactive"]),
    attributes: z.array(specificationAttributeSchema),
  })
  .superRefine((data, ctx) => {
    const activeAttributes = data.attributes.filter((attribute) => attribute.isActive);
    if (activeAttributes.length < 1) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: SPECIFICATION_UI.validation.needOneActive,
        path: ["attributes"],
      });
    }
    const labelKeys = new Set<string>();
    data.attributes.forEach((attribute, index) => {
      if (!attribute.isActive) return;
      const key = attribute.label.trim().toLowerCase();
      if (labelKeys.has(key)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: SPECIFICATION_UI.validation.uniqueLabels,
          path: ["attributes", index, "label"],
        });
      }
      labelKeys.add(key);
    });
  });

export type ProductSpecificationFormValues = z.infer<typeof productSpecificationFormSchema>;
export type SpecificationAttributeFormValues = z.infer<typeof specificationAttributeSchema>;

export function emptySpecificationAttribute(sortOrder: number): SpecificationAttributeFormValues {
  return {
    label: "",
    type: "text",
    required: false,
    isActive: true,
    sortOrder,
    placeholder: "",
    unit: "",
    options: [],
  };
}

export function createProductSpecificationFormDefaults(): ProductSpecificationFormValues {
  return {
    categoryId: "",
    subcategoryId: "",
    status: "active",
    attributes: [emptySpecificationAttribute(1)],
  };
}