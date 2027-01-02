import type {
  CompanyContentModuleType,
  CompanyContentStatus,
  CompanyContentType,
  CompanyContentListSortField,
} from "@/lib/constants/company-contents.constants";

/** UI variant of the shared company content screens. */
export type CompanyContentVariant = "terms" | "privacy";

export interface CompanyContentTermEntry {
  _id?: string;
  text: string;
  isVisible: boolean;
  /** Client ordering when API does not return sortOrder (array index). */
  sortOrder: number;
}

export interface CompanyContentPolicyEntry {
  _id?: string;
  text: string;
  isVisible: boolean;
  sortOrder: number;
}

export interface CompanyContent {
  _id: string;
  contentType: CompanyContentType;
  title: string;
  description: string | null;
  moduleType: CompanyContentModuleType[];
  isDefault: boolean;
  policies: CompanyContentPolicyEntry[];
  terms: CompanyContentTermEntry[];
  status: CompanyContentStatus;
  sortOrder: number;
  isDeleted: boolean;
  createdBy?: string;
  updatedBy?: string;
  createdAt: string;
  updatedAt: string;
  totalPolicies?: number;
  totalTerms?: number;
}

export interface TermsTemplateOption {
  _id: string;
  title: string;
  isDefault: boolean;
  moduleType: CompanyContentModuleType[];
  terms: Pick<CompanyContentTermEntry, "text">[];
}

export interface PublicPrivacyPolicy {
  title: string;
  description: string | null;
  policies: { line: string }[];
}

export interface PublicTermsAndConditions {
  title: string;
  description: string | null;
  terms: { line: string }[];
}

/** Normalized legal copy for public website pages. */
export interface WebsitePublicLegalDocument {
  title: string;
  description: string | null;
  entries: { line: string }[];
}

export interface OperationalTermsSnapshot {
  templateId: string | null;
  templateName: string | null;
  terms: {
    line: string;
  }[];
}

export interface OperationalPrivacySnapshot {
  templateId: string | null;
  templateName: string | null;
  description: string | null;
  policies: {
    line: string;
  }[];
}

export interface ListCompanyContentsQuery {
  page?: number;
  perPage?: number;
  limit?: number;
  search?: string;
  contentType?: CompanyContentType;
  status?: CompanyContentStatus;
  moduleType?: CompanyContentModuleType;
  isDefault?: boolean;
  sort?: CompanyContentListSortField;
  sortBy?: CompanyContentListSortField;
  order?: "asc" | "desc";
  sortOrder?: "asc" | "desc";
}

export interface CreateCompanyContentPayload {
  contentType: CompanyContentType;
  title: string;
  description?: string | null;
  moduleType?: CompanyContentModuleType[];
  isDefault?: boolean;
  policies?: CompanyContentPolicyEntry[];
  terms?: CompanyContentTermEntry[];
  status?: CompanyContentStatus;
  sortOrder?: number;
}

export interface UpdateCompanyContentPayload {
  title?: string;
  description?: string | null;
  moduleType?: CompanyContentModuleType[];
  policies?: CompanyContentPolicyEntry[];
  terms?: CompanyContentTermEntry[];
  status?: CompanyContentStatus;
  sortOrder?: number;
}