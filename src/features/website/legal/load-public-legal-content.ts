import { cacheLife } from "next/cache";
import { siteConfig } from "@/config/site.config";
import { apiEndpoints } from "@/lib/api/api-endpoints";
import type { WebsitePublicLegalDocument } from "@/features/admin/company-content/types/company-content.types";
import {
  normalizePublicPrivacyPolicy,
  normalizePublicTermsAndConditions,
  toWebsiteLegalDocumentFromPrivacy,
  toWebsiteLegalDocumentFromTerms,
} from "@/features/admin/company-content/utils/company-content.mapper";

export type WebsiteLegalContentResult =
  | { ok: true; document: WebsitePublicLegalDocument }
  | { ok: false };

async function fetchPublicCompanyContent(path: string): Promise<unknown | null> {
  const url = `${siteConfig.apiBaseUrl}${path}`;
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
  });
  if (!response.ok) return null;

  const body: unknown = await response.json();
  if (!body || typeof body !== "object" || !("data" in body)) return null;
  return (body as { data: unknown }).data;
}

export async function loadPublicPrivacyPolicyDocument(): Promise<WebsiteLegalContentResult> {
  "use cache";
  cacheLife("minutes");

  try {
    const data = await fetchPublicCompanyContent(apiEndpoints.companyContents.privacyPolicy);
    if (!data) return { ok: false };
    const document = toWebsiteLegalDocumentFromPrivacy(normalizePublicPrivacyPolicy(data));
    if (document.entries.length === 0) return { ok: false };
    return { ok: true, document };
  } catch {
    return { ok: false };
  }
}

export async function loadPublicTermsDocument(): Promise<WebsiteLegalContentResult> {
  "use cache";
  cacheLife("minutes");

  try {
    const data = await fetchPublicCompanyContent(apiEndpoints.companyContents.termsAndConditions);
    if (!data) return { ok: false };
    const document = toWebsiteLegalDocumentFromTerms(normalizePublicTermsAndConditions(data));
    if (document.entries.length === 0) return { ok: false };
    return { ok: true, document };
  } catch {
    return { ok: false };
  }
}