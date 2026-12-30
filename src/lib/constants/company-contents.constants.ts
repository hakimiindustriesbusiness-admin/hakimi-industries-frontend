export const COMPANY_CONTENTS_MODULE_ID = "company-contents";
export const COMPANY_CONTENTS_QUERY_KEY = "company-contents";

export const COMPANY_CONTENT_TYPES = ["terms_conditions", "privacy_policy"] as const;
export type CompanyContentType = (typeof COMPANY_CONTENT_TYPES)[number];

export const COMPANY_CONTENT_MODULE_TYPES = ["quotation", "order", "invoice", "general"] as const;
export type CompanyContentModuleType = (typeof COMPANY_CONTENT_MODULE_TYPES)[number];

export const COMPANY_CONTENT_STATUS_VALUES = ["active", "inactive"] as const;
export type CompanyContentStatus = (typeof COMPANY_CONTENT_STATUS_VALUES)[number];

export const COMPANY_CONTENT_LIST_SORT_FIELDS = [
  "title",
  "contentType",
  "status",
  "sortOrder",
  "createdAt",
  "updatedAt",
] as const;
export type CompanyContentListSortField = (typeof COMPANY_CONTENT_LIST_SORT_FIELDS)[number];

export const COMPANY_CONTENT_MODULE_OPTIONS: ReadonlyArray<{
  value: CompanyContentModuleType;
  label: string;
}> = [
  { value: "quotation", label: "Quotation" },
  { value: "order", label: "Order" },
  { value: "invoice", label: "Invoice" },
  { value: "general", label: "General" },
];

export const COMPANY_CONTENT_STATUS_OPTIONS: ReadonlyArray<{
  value: CompanyContentStatus;
  label: string;
}> = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

export function companyContentModuleLabel(module: CompanyContentModuleType): string {
  return COMPANY_CONTENT_MODULE_OPTIONS.find((row) => row.value === module)?.label ?? module;
}

export function companyContentStatusLabel(status: CompanyContentStatus): string {
  return status === "active" ? "Active" : "Inactive";
}