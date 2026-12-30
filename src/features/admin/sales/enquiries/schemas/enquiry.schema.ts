import { z } from "zod";
import {
  ENQUIRY_REQUIREMENT_TYPE_OPTIONS,
  ENQUIRY_SOURCE_OPTIONS,
  ENQUIRY_STATUS_OPTIONS,
} from "@/lib/constants/enquiries.constants";
import { DEFAULT_PHONE_COUNTRY_CODE } from "@/lib/constants/phone-country-codes.constants";

const mongoIdRegex = /^[a-f\d]{24}$/i;

const enquirySourceValues = ENQUIRY_SOURCE_OPTIONS.map((option) => option.value) as [
  (typeof ENQUIRY_SOURCE_OPTIONS)[number]["value"],
  ...(typeof ENQUIRY_SOURCE_OPTIONS)[number]["value"][],
];

const enquiryStatusValues = ENQUIRY_STATUS_OPTIONS.map((option) => option.value) as [
  (typeof ENQUIRY_STATUS_OPTIONS)[number]["value"],
  ...(typeof ENQUIRY_STATUS_OPTIONS)[number]["value"][],
];

const requirementTypeValues = ENQUIRY_REQUIREMENT_TYPE_OPTIONS.map((option) => option.value) as [
  (typeof ENQUIRY_REQUIREMENT_TYPE_OPTIONS)[number]["value"],
  ...(typeof ENQUIRY_REQUIREMENT_TYPE_OPTIONS)[number]["value"][],
];

export const enquiryAttachmentFormSchema = z.object({
  key: z.string().min(1),
  url: z.string().min(1),
  fileName: z.string().optional(),
  mimeType: z.string().optional(),
  fileSize: z.number().int().positive().optional(),
});

export const enquiryProductRequirementFormSchema = z.object({
  requirementType: z.enum(requirementTypeValues),
  categoryId: z.string().optional().or(z.literal("")),
  subcategoryId: z.string().optional().or(z.literal("")),
  productId: z.string().optional().or(z.literal("")),
  variantId: z.string().optional().or(z.literal("")),
  packagingId: z.string().optional().or(z.literal("")),
  requestedQuantity: z
    .union([z.number().positive("Quantity must be greater than zero."), z.nan()])
    .optional(),
  unit: z.string().trim().max(32).optional().or(z.literal("")),
  requirementDescription: z.string().trim().max(2000).optional().or(z.literal("")),
});

export const enquiryFormSchema = z
  .object({
    clientMode: z.enum(["existing", "new"]),
    clientId: z.string().optional().or(z.literal("")),
    clientName: z.string().trim().max(200).optional().or(z.literal("")),
    phoneCountryCode: z.literal(DEFAULT_PHONE_COUNTRY_CODE),
    phoneNationalNumber: z.string().trim().optional().or(z.literal("")),
    clientEmail: z
      .string()
      .trim()
      .email("Enter a valid email address.")
      .max(254)
      .optional()
      .or(z.literal("")),
    enquiryDateTime: z.string().optional().or(z.literal("")),
    source: z.enum(enquirySourceValues, { message: "Select an enquiry source." }),
    enquiryStatus: z.enum(enquiryStatusValues).optional(),
    productRequirements: z
      .array(enquiryProductRequirementFormSchema)
      .min(1, "Add at least one product requirement."),
    originalMessage: z.string().trim().max(10000).optional().or(z.literal("")),
    internalNotes: z.string().trim().max(5000).optional().or(z.literal("")),
    attachments: z.array(enquiryAttachmentFormSchema).max(1).optional(),
  })
  .superRefine((values, ctx) => {
    if (values.clientMode === "existing") {
      if (!values.clientId?.trim() || !mongoIdRegex.test(values.clientId)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Select an existing client.",
          path: ["clientId"],
        });
      }
    } else {
      if (!values.clientName?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Client name is required.",
          path: ["clientName"],
        });
      }
      const digits = (values.phoneNationalNumber ?? "").replace(/\D/g, "");
      if (digits.length < 6 || digits.length > 15) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Enter a valid phone number.",
          path: ["phoneNationalNumber"],
        });
      }
    }

    values.productRequirements.forEach((row, index) => {
      if (row.requirementType === "catalogue") {
        if (!row.categoryId?.trim() || !mongoIdRegex.test(row.categoryId)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Select a category.",
            path: ["productRequirements", index, "categoryId"],
          });
        }
        if (!row.subcategoryId?.trim() || !mongoIdRegex.test(row.subcategoryId)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Select a subcategory.",
            path: ["productRequirements", index, "subcategoryId"],
          });
        }
      } else if (!row.requirementDescription?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Describe the requirement.",
          path: ["productRequirements", index, "requirementDescription"],
        });
      }
    });
  });

export type EnquiryFormValues = z.input<typeof enquiryFormSchema>;
export type EnquiryFormOutput = z.output<typeof enquiryFormSchema>;

export const EMPTY_ENQUIRY_PRODUCT_REQUIREMENT: EnquiryFormValues["productRequirements"][number] =
  {
    requirementType: "catalogue",
    categoryId: "",
    subcategoryId: "",
    productId: "",
    variantId: "",
    packagingId: "",
    requestedQuantity: undefined,
    unit: "",
    requirementDescription: "",
  };

export type EnquiryProductRequirementDraft = EnquiryFormValues["productRequirements"][number];

export function validateCatalogueProductRequirementDraft(
  row: EnquiryProductRequirementDraft
): Partial<Record<keyof EnquiryProductRequirementDraft, string>> {
  const errors: Partial<Record<keyof EnquiryProductRequirementDraft, string>> = {};
  if (row.requirementType === "free_text") {
    if (!row.requirementDescription?.trim()) {
      errors.requirementDescription = "Describe the requirement.";
    }
    return errors;
  }
  if (!row.categoryId?.trim() || !mongoIdRegex.test(row.categoryId)) {
    errors.categoryId = "Select a category.";
  }
  if (!row.subcategoryId?.trim() || !mongoIdRegex.test(row.subcategoryId)) {
    errors.subcategoryId = "Select a subcategory.";
  }
  return errors;
}

export function createEnquiryFormDefaults(
  partial?: Partial<EnquiryFormValues>
): EnquiryFormValues {
  const defaults: EnquiryFormValues = {
    clientMode: "existing",
    clientId: "",
    clientName: "",
    phoneCountryCode: DEFAULT_PHONE_COUNTRY_CODE,
    phoneNationalNumber: "",
    clientEmail: "",
    enquiryDateTime: "",
    source: "" as EnquiryFormValues["source"],
    enquiryStatus: "new",
    productRequirements: [],
    originalMessage: "",
    internalNotes: "",
    attachments: [],
  };

  if (!partial) return defaults;

  return {
    ...defaults,
    ...Object.fromEntries(
      Object.entries(partial).filter(([, value]) => value !== undefined)
    ),
  } as EnquiryFormValues;
}