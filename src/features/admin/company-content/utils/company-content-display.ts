import type {
  CompanyContentPolicyEntry,
  CompanyContentTermEntry,
} from "@/features/admin/company-content/types/company-content.types";

/** Reads term content from API shape (`line`) or legacy fields. */
export function termTextFromRaw(record: Record<string, unknown>): string {
  if (typeof record.line === "string" && record.line.trim()) {
    return record.line.trim();
  }
  if (typeof record.text === "string" && record.text.trim()) {
    return record.text.trim();
  }
  const description = typeof record.description === "string" ? record.description.trim() : "";
  const title = typeof record.title === "string" ? record.title.trim() : "";
  return description || title;
}

/** Reads policy content from API shape (`line`) or legacy fields. */
export function policyTextFromRaw(record: Record<string, unknown>): string {
  if (typeof record.line === "string" && record.line.trim()) {
    return record.line.trim();
  }
  if (typeof record.text === "string" && record.text.trim()) {
    return record.text.trim();
  }
  const description = typeof record.description === "string" ? record.description.trim() : "";
  const heading = typeof record.heading === "string" ? record.heading.trim() : "";
  return description || heading;
}

export function termDisplayText(term: Pick<CompanyContentTermEntry, "text">): string {
  return term.text?.trim() || "—";
}

export function termTextFromApi(term: Pick<CompanyContentTermEntry, "text">): string {
  return term.text?.trim() || "";
}

export function policyDisplayText(policy: Pick<CompanyContentPolicyEntry, "text">): string {
  return policy.text?.trim() || "—";
}

export function policyTextFromApi(policy: Pick<CompanyContentPolicyEntry, "text">): string {
  return policy.text?.trim() || "";
}