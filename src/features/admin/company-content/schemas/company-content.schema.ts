import { z } from "zod";
import { COMPANY_CONTENT_STATUS_VALUES } from "@/lib/constants/company-contents.constants";
import type {
  CompanyContentPolicyEntry,
  CompanyContentTermEntry,
} from "@/features/admin/company-content/types/company-content.types";
import {
  policyTextFromApi,
  termTextFromApi,
} from "@/features/admin/company-content/utils/company-content-display";

const mongoIdRegex = /^[a-f\d]{24}$/i;

const termEntrySchema = z.object({
  _id: z.string().optional().or(z.literal("")),
  text: z.string().trim().min(1, "Term is required.").max(20000),
  isVisible: z.boolean(),
});

const policyEntrySchema = z.object({
  _id: z.string().optional().or(z.literal("")),
  text: z.string().trim().min(1, "Policy text is required.").max(20000),
  isVisible: z.boolean(),
});

const baseFields = {
  title: z.string().trim().min(1, "Title is required.").max(200),
  description: z.string().trim().max(5000).optional().or(z.literal("")),
  status: z.enum(COMPANY_CONTENT_STATUS_VALUES),
};

export const termsTemplateFormSchema = z
  .object({
    ...baseFields,
    isDefault: z.boolean(),
    terms: z.array(termEntrySchema),
  })
  .strict();

export const privacyPolicyFormSchema = z
  .object({
    ...baseFields,
    isDefault: z.boolean(),
    policies: z.array(policyEntrySchema),
  })
  .strict();

export type TermsTemplateFormValues = z.infer<typeof termsTemplateFormSchema>;
export type PrivacyPolicyFormValues = z.infer<typeof privacyPolicyFormSchema>;
export type CompanyContentTermFormValues = z.infer<typeof termEntrySchema>;
export type CompanyContentPolicyFormValues = z.infer<typeof policyEntrySchema>;

export const EMPTY_TERM_ENTRY: CompanyContentTermFormValues = {
  _id: "",
  text: "",
  isVisible: true,
};

export function validateTermDraft(values: CompanyContentTermFormValues): string | null {
  const parsed = termEntrySchema.safeParse(values);
  if (parsed.success) return null;
  return parsed.error.issues[0]?.message ?? "Term is invalid.";
}

export function validatePolicyDraft(values: CompanyContentPolicyFormValues): string | null {
  const parsed = policyEntrySchema.safeParse(values);
  if (parsed.success) return null;
  return parsed.error.issues[0]?.message ?? "Policy entry is invalid.";
}

export const EMPTY_POLICY_ENTRY: CompanyContentPolicyFormValues = {
  _id: "",
  text: "",
  isVisible: true,
};

export function mapApiTermsToForm(
  terms: CompanyContentTermEntry[]
): CompanyContentTermFormValues[] {
  return [...terms]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((row) => ({
      _id: row._id ?? "",
      text: termTextFromApi(row),
      isVisible: row.isVisible,
    }));
}

export function mapApiPoliciesToForm(
  policies: CompanyContentPolicyEntry[]
): CompanyContentPolicyFormValues[] {
  return [...policies]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((row) => ({
      _id: row._id ?? "",
      text: policyTextFromApi(row),
      isVisible: row.isVisible,
    }));
}

export function createTermsFormDefaults(
  values?: Partial<TermsTemplateFormValues>
): TermsTemplateFormValues {
  return {
    title: values?.title ?? "",
    description: values?.description ?? "",
    isDefault: values?.isDefault ?? false,
    status: values?.status ?? "active",
    terms: values?.terms?.length ? values.terms : [],
  };
}

export function createPrivacyFormDefaults(
  values?: Partial<PrivacyPolicyFormValues>
): PrivacyPolicyFormValues {
  return {
    title: values?.title ?? "",
    description: values?.description ?? "",
    isDefault: values?.isDefault ?? false,
    status: values?.status ?? "active",
    policies: values?.policies?.length ? values.policies : [],
  };
}

function mapTermRowsToApi(terms: CompanyContentTermFormValues[]): CompanyContentTermEntry[] {
  return terms.map((row, index) => ({
    _id: row._id && mongoIdRegex.test(row._id) ? row._id : undefined,
    text: row.text.trim(),
    isVisible: row.isVisible,
    sortOrder: index + 1,
  }));
}

function mapPolicyRowsToApi(policies: CompanyContentPolicyFormValues[]): CompanyContentPolicyEntry[] {
  return policies.map((row, index) => ({
    _id: row._id && mongoIdRegex.test(row._id) ? row._id : undefined,
    text: row.text.trim(),
    isVisible: row.isVisible,
    sortOrder: index + 1,
  }));
}

export function mapTermsFormToCreatePayload(values: TermsTemplateFormValues) {
  return {
    contentType: "terms_conditions" as const,
    title: values.title,
    description: values.description?.trim() || null,
    isDefault: values.isDefault,
    status: values.status,
    terms: mapTermRowsToApi(values.terms),
    policies: [],
  };
}

export function mapTermsFormToUpdatePayload(values: TermsTemplateFormValues) {
  return {
    title: values.title,
    description: values.description?.trim() || null,
    status: values.status,
    terms: mapTermRowsToApi(values.terms),
  };
}

export function mapPrivacyFormToCreatePayload(values: PrivacyPolicyFormValues) {
  return {
    contentType: "privacy_policy" as const,
    title: values.title,
    description: values.description?.trim() || null,
    isDefault: false,
    status: values.status,
    policies: mapPolicyRowsToApi(values.policies),
    terms: [],
  };
}

export function mapPrivacyFormToUpdatePayload(values: PrivacyPolicyFormValues) {
  return {
    title: values.title,
    description: values.description?.trim() || null,
    status: values.status,
    policies: mapPolicyRowsToApi(values.policies),
  };
}