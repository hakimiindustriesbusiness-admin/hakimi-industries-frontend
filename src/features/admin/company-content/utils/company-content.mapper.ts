import type {
  CompanyContent,
  CompanyContentPolicyEntry,
  CompanyContentTermEntry,
  CreateCompanyContentPayload,
  OperationalPrivacySnapshot,
  OperationalTermsSnapshot,
  PublicPrivacyPolicy,
  PublicTermsAndConditions,
  WebsitePublicLegalDocument,
  TermsTemplateOption,
  UpdateCompanyContentPayload,
} from "@/features/admin/company-content/types/company-content.types";
import {
  policyTextFromRaw,
  termTextFromRaw,
} from "@/features/admin/company-content/utils/company-content-display";
import type {
  CompanyContentModuleType,
  CompanyContentStatus,
  CompanyContentType,
} from "@/lib/constants/company-contents.constants";
import { COMPANY_CONTENT_MODULE_TYPES, COMPANY_CONTENT_STATUS_VALUES, COMPANY_CONTENT_TYPES } from "@/lib/constants/company-contents.constants";

function stringOrNull(value: unknown): string | null {
  if (value == null) return null;
  const text = String(value).trim();
  return text || null;
}

function idString(value: unknown): string | undefined {
  if (value == null) return undefined;
  const text = String(value).trim();
  return text || undefined;
}

function normalizeModuleType(value: unknown): CompanyContentModuleType | null {
  if (typeof value !== "string") return null;
  return COMPANY_CONTENT_MODULE_TYPES.includes(value as CompanyContentModuleType)
    ? (value as CompanyContentModuleType)
    : null;
}

function normalizeContentType(value: unknown): CompanyContentType {
  if (typeof value === "string" && COMPANY_CONTENT_TYPES.includes(value as CompanyContentType)) {
    return value as CompanyContentType;
  }
  return "terms_conditions";
}

function normalizeStatus(value: unknown): CompanyContentStatus {
  if (typeof value === "string" && COMPANY_CONTENT_STATUS_VALUES.includes(value as CompanyContentStatus)) {
    return value as CompanyContentStatus;
  }
  return "inactive";
}

function normalizeTermEntry(raw: unknown, index: number): CompanyContentTermEntry | null {
  if (!raw || typeof raw !== "object") return null;
  const record = raw as Record<string, unknown>;
  const text = termTextFromRaw(record);
  if (!text) return null;
  const sortOrder =
    typeof record.sortOrder === "number" ? record.sortOrder : Number(record.sortOrder) || index + 1;
  return {
    _id: idString(record._id),
    text,
    isVisible: record.isVisible !== false,
    sortOrder,
  };
}

function normalizePolicyEntry(raw: unknown, index: number): CompanyContentPolicyEntry | null {
  if (!raw || typeof raw !== "object") return null;
  const record = raw as Record<string, unknown>;
  const text = policyTextFromRaw(record);
  if (!text) return null;
  const sortOrder =
    typeof record.sortOrder === "number" ? record.sortOrder : Number(record.sortOrder) || index + 1;
  return {
    _id: idString(record._id),
    text,
    isVisible: record.isVisible !== false,
    sortOrder,
  };
}

export function normalizeCompanyContent(record: unknown): CompanyContent {
  const raw = record as Record<string, unknown>;
  const moduleType = Array.isArray(raw.moduleType)
    ? raw.moduleType
        .map(normalizeModuleType)
        .filter((value): value is CompanyContentModuleType => value != null)
    : [];
  const terms = Array.isArray(raw.terms)
    ? raw.terms
        .map((row, index) => normalizeTermEntry(row, index))
        .filter((row): row is CompanyContentTermEntry => row != null)
    : [];
  const policies = Array.isArray(raw.policies)
    ? raw.policies
        .map((row, index) => normalizePolicyEntry(row, index))
        .filter((row): row is CompanyContentPolicyEntry => row != null)
    : [];

  return {
    _id: String(raw._id ?? ""),
    contentType: normalizeContentType(raw.contentType),
    title: typeof raw.title === "string" ? raw.title : "",
    description: stringOrNull(raw.description),
    moduleType,
    isDefault: raw.isDefault === true,
    policies,
    terms,
    status: normalizeStatus(raw.status),
    sortOrder: typeof raw.sortOrder === "number" ? raw.sortOrder : Number(raw.sortOrder) || 0,
    isDeleted: raw.isDeleted === true,
    createdBy: idString(raw.createdBy),
    updatedBy: idString(raw.updatedBy),
    createdAt: typeof raw.createdAt === "string" ? raw.createdAt : "",
    updatedAt: typeof raw.updatedAt === "string" ? raw.updatedAt : "",
    totalPolicies: typeof raw.totalPolicies === "number" ? raw.totalPolicies : policies.length,
    totalTerms: typeof raw.totalTerms === "number" ? raw.totalTerms : terms.length,
  };
}

export function normalizeTermsTemplateOption(record: unknown): TermsTemplateOption {
  const raw = record as Record<string, unknown>;
  const terms = Array.isArray(raw.terms)
    ? raw.terms
        .map((row) => {
          if (!row || typeof row !== "object") return null;
          const item = row as Record<string, unknown>;
          const text = termTextFromRaw(item);
          if (!text) return null;
          return { text };
        })
        .filter((row): row is TermsTemplateOption["terms"][number] => row != null)
    : [];

  return {
    _id: String(raw._id ?? ""),
    title: typeof raw.title === "string" ? raw.title : "",
    isDefault: raw.isDefault === true,
    moduleType: Array.isArray(raw.moduleType)
      ? raw.moduleType
          .map(normalizeModuleType)
          .filter((value): value is CompanyContentModuleType => value != null)
      : [],
    terms,
  };
}

export function normalizePublicPrivacyPolicy(record: unknown): PublicPrivacyPolicy {
  const raw = record as Record<string, unknown>;
  const policies = Array.isArray(raw.policies)
    ? raw.policies
        .map((row) => {
          if (!row || typeof row !== "object") return null;
          const item = row as Record<string, unknown>;
          const text = policyTextFromRaw(item);
          if (!text) return null;
          return { line: text };
        })
        .filter((row): row is PublicPrivacyPolicy["policies"][number] => row != null)
    : [];
  return {
    title: typeof raw.title === "string" ? raw.title : "",
    description: stringOrNull(raw.description),
    policies,
  };
}

export function normalizePublicTermsAndConditions(record: unknown): PublicTermsAndConditions {
  const raw = record as Record<string, unknown>;
  const terms = Array.isArray(raw.terms)
    ? raw.terms
        .map((row) => {
          if (!row || typeof row !== "object") return null;
          const item = row as Record<string, unknown>;
          const text = termTextFromRaw(item);
          if (!text) return null;
          return { line: text };
        })
        .filter((row): row is PublicTermsAndConditions["terms"][number] => row != null)
    : [];
  return {
    title: typeof raw.title === "string" ? raw.title : "",
    description: stringOrNull(raw.description),
    terms,
  };
}

export function toWebsiteLegalDocumentFromPrivacy(
  policy: PublicPrivacyPolicy
): WebsitePublicLegalDocument {
  return {
    title: policy.title,
    description: policy.description,
    entries: policy.policies,
  };
}

export function toWebsiteLegalDocumentFromTerms(
  terms: PublicTermsAndConditions
): WebsitePublicLegalDocument {
  return {
    title: terms.title,
    description: terms.description,
    entries: terms.terms,
  };
}

export function normalizeOperationalPrivacySnapshot(
  record: unknown
): OperationalPrivacySnapshot | null {
  if (record == null) return null;
  if (typeof record !== "object") return null;
  const raw = record as Record<string, unknown>;
  const policies = Array.isArray(raw.policies)
    ? raw.policies
        .map((row) => {
          if (!row || typeof row !== "object") return null;
          const item = row as Record<string, unknown>;
          const text = policyTextFromRaw(item);
          if (!text) return null;
          return { line: text };
        })
        .filter((row): row is OperationalPrivacySnapshot["policies"][number] => row != null)
    : [];
  const description = stringOrNull(raw.description);
  if (!policies.length && !description) return null;
  return {
    templateId: idString(raw.templateId) ?? null,
    templateName: stringOrNull(raw.templateName),
    description,
    policies,
  };
}

export function normalizeOperationalTermsSnapshot(
  record: unknown
): OperationalTermsSnapshot | null {
  if (record == null) return null;
  if (typeof record === "string") {
    const text = record.trim();
    if (!text) return null;
    return {
      templateId: null,
      templateName: null,
      terms: [{ line: text }],
    };
  }
  if (typeof record !== "object") return null;
  const raw = record as Record<string, unknown>;
  const terms = Array.isArray(raw.terms)
    ? raw.terms
        .map((row) => {
          if (!row || typeof row !== "object") return null;
          const item = row as Record<string, unknown>;
          const text = termTextFromRaw(item);
          if (!text) return null;
          return { line: text };
        })
        .filter((row): row is OperationalTermsSnapshot["terms"][number] => row != null)
    : [];
  if (!terms.length) return null;
  return {
    templateId: idString(raw.templateId) ?? null,
    templateName: stringOrNull(raw.templateName),
    terms,
  };
}

function termToApi(row: CompanyContentTermEntry) {
  const body: Record<string, unknown> = {
    line: row.text.trim(),
    isVisible: row.isVisible,
  };
  if (row._id) body._id = row._id;
  return body;
}

function policyToApi(row: CompanyContentPolicyEntry) {
  const body: Record<string, unknown> = {
    line: row.text.trim(),
    isVisible: row.isVisible,
  };
  if (row._id) body._id = row._id;
  return body;
}

export function toApiCreateCompanyContentBody(payload: CreateCompanyContentPayload) {
  const body: Record<string, unknown> = {
    contentType: payload.contentType,
    title: payload.title.trim(),
    description: payload.description?.trim() ? payload.description.trim() : null,
    isDefault: payload.isDefault ?? false,
    policies: (payload.policies ?? []).map(policyToApi),
    terms: (payload.terms ?? []).map(termToApi),
    status: payload.status ?? "active",
  };
  if (payload.sortOrder !== undefined) {
    body.sortOrder = payload.sortOrder;
  }
  return body;
}

export function toApiUpdateCompanyContentBody(payload: UpdateCompanyContentPayload) {
  const body: Record<string, unknown> = {};
  if (payload.title !== undefined) body.title = payload.title.trim();
  if (payload.description !== undefined) {
    body.description = payload.description?.trim() ? payload.description.trim() : null;
  }
  if (payload.policies !== undefined) body.policies = payload.policies.map(policyToApi);
  if (payload.terms !== undefined) body.terms = payload.terms.map(termToApi);
  if (payload.status !== undefined) body.status = payload.status;
  if (payload.sortOrder !== undefined) body.sortOrder = payload.sortOrder;
  return body;
}

export function visibleTermCount(content: CompanyContent): number {
  return content.terms.filter((row) => row.isVisible).length;
}

export function hiddenTermCount(content: CompanyContent): number {
  return content.terms.filter((row) => !row.isVisible).length;
}

export function visiblePolicyCount(content: CompanyContent): number {
  return content.policies.filter((row) => row.isVisible).length;
}