import { WebsiteLegalDocumentView } from "@/features/website/legal/components/website-legal-document-view";
import {
  loadPublicPrivacyPolicyDocument,
  loadPublicTermsDocument,
} from "@/features/website/legal/load-public-legal-content";
import {
  WEBSITE_LEGAL_PAGE_COPY,
  type WebsiteLegalPageVariant,
} from "@/features/website/legal/website-legal-page.config";

interface WebsiteLegalPageProps {
  variant: WebsiteLegalPageVariant;
}

/** Loads default company legal content from the API and renders the shared public page. */
export async function WebsiteLegalPage({ variant }: WebsiteLegalPageProps) {
  const copy = WEBSITE_LEGAL_PAGE_COPY[variant];
  const result =
    variant === "privacy"
      ? await loadPublicPrivacyPolicyDocument()
      : await loadPublicTermsDocument();

  return (
    <WebsiteLegalDocumentView
      pageLabel={copy.pageLabel}
      emptyMessage={copy.emptyMessage}
      document={result.ok ? result.document : null}
    />
  );
}