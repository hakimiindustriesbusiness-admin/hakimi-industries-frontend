import { WebsitePageIntro } from "@/components/website/website-page-intro";
import { LegalListMarker } from "@/features/website/legal/components/legal-list-marker";
import { splitLegalLine } from "@/features/website/legal/utils/split-legal-line";
import type { WebsitePublicLegalDocument } from "@/features/admin/company-content/types/company-content.types";

export interface WebsiteLegalDocumentViewProps {
  pageLabel: string;
  emptyMessage: string;
  document: WebsitePublicLegalDocument | null;
}

/** Shared layout for public privacy policy and terms & conditions pages. */
export function WebsiteLegalDocumentView({
  pageLabel,
  emptyMessage,
  document,
}: WebsiteLegalDocumentViewProps) {
  const hasContent = Boolean(document && document.entries.length > 0);
  const pageTitle = document?.title?.trim() || pageLabel;
  const entries = document?.entries ?? [];

  return (
    <>
      <WebsitePageIntro variant="legal" title={pageTitle} />
      <section className="website-page-body" aria-labelledby="website-legal-document-heading">
        <div className="website-page-body__inner website-page-body__inner--legal">
          <div className="website-legal-document">
            <h2 id="website-legal-document-heading" className="sr-only">
              {pageTitle}
            </h2>
            {!hasContent ? (
              <p className="website-legal-document__empty" role="status">
                {emptyMessage}
              </p>
            ) : (
              <ol className="website-legal-document__list">
                {entries.map((entry, index) => {
                  const { title, body } = splitLegalLine(entry.line);
                  return (
                    <li
                      key={`${index}-${entry.line.slice(0, 48)}`}
                      className="website-legal-document__item"
                    >
                      <span className="website-legal-document__marker" aria-hidden>
                        <LegalListMarker />
                      </span>
                      <div className="website-legal-document__content">
                        <span className="sr-only">{index + 1}. </span>
                        {title ? (
                          <p className="website-legal-document__body">
                            <span className="website-legal-document__point-title">{title}</span>
                            <span className="website-legal-document__point-text">{body}</span>
                          </p>
                        ) : (
                          <p className="website-legal-document__body">{body}</p>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        </div>
      </section>
    </>
  );
}