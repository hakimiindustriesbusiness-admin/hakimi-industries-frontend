"use client";

import { HiOutlineDocumentText, HiOutlineShieldCheck } from "react-icons/hi2";
import type { IconType } from "react-icons";
import type {
  OperationalPrivacySnapshot,
  OperationalTermsSnapshot,
} from "@/features/admin/company-content/types/company-content.types";

interface QuotationLegalSummaryPanelProps {
  termsSnapshot?: OperationalTermsSnapshot | null;
  privacySnapshot?: OperationalPrivacySnapshot | null;
  termsLoading?: boolean;
  privacyLoading?: boolean;
}

function LegalBlockTitle({
  icon: Icon,
  title,
  subtitle,
}: {
  icon: IconType;
  title: string;
  subtitle?: string | null;
}) {
  return (
    <header className="admin-quotation-legal-summary__block-head">
      <div className="admin-quotation-legal-summary__block-title-row">
        <Icon className="admin-quotation-legal-summary__block-icon" aria-hidden />
        <h3 className="admin-quotation-legal-summary__block-title">{title}</h3>
      </div>
      {subtitle ? <p className="admin-quotation-legal-summary__block-subtitle">{subtitle}</p> : null}
    </header>
  );
}

export function QuotationLegalSummaryPanel({
  termsSnapshot,
  privacySnapshot,
  termsLoading = false,
  privacyLoading = false,
}: QuotationLegalSummaryPanelProps) {
  const termsRows = termsSnapshot?.terms?.length ? [...termsSnapshot.terms] : [];
  const policyRows = privacySnapshot?.policies?.length ? [...privacySnapshot.policies] : [];

  const showTermsEmpty = !termsLoading && termsRows.length === 0;
  const showPrivacyEmpty =
    !privacyLoading &&
    policyRows.length === 0 &&
    !privacySnapshot?.description?.trim();

  return (
    <section
      className="admin-quotation-legal-summary"
      aria-busy={termsLoading || privacyLoading}
      aria-label="Terms and privacy summary"
    >
      <div className="admin-quotation-legal-summary__sheet">
        <div className="admin-quotation-legal-summary__block">
          <LegalBlockTitle
            icon={HiOutlineDocumentText}
            title="Terms & Conditions"
            subtitle={termsSnapshot?.templateName}
          />
          {termsLoading ? (
            <p className="admin-quotation-legal-summary__hint" role="status">
              Loading terms…
            </p>
          ) : null}
          {showTermsEmpty ? (
            <p className="admin-quotation-legal-summary__empty">
              Select terms under Quotation details to preview them here.
            </p>
          ) : null}
          {termsRows.length > 0 ? (
            <ul className="admin-quotation-legal-summary__list">
              {termsRows.map((row, index) => (
                <li key={`${row.line}-${index}`} className="admin-quotation-legal-summary__item">
                  <span className="admin-quotation-legal-summary__item-body">{row.line}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <hr className="admin-quotation-legal-summary__rule" />

        <div className="admin-quotation-legal-summary__block">
          <LegalBlockTitle
            icon={HiOutlineShieldCheck}
            title="Privacy Policy"
            subtitle={privacySnapshot?.templateName}
          />
          {privacyLoading ? (
            <p className="admin-quotation-legal-summary__hint" role="status">
              Loading privacy policy…
            </p>
          ) : null}
          {showPrivacyEmpty ? (
            <p className="admin-quotation-legal-summary__empty">
              Select a privacy policy under Quotation details to preview it here.
            </p>
          ) : null}
          {privacySnapshot?.description?.trim() ? (
            <p className="admin-quotation-legal-summary__intro">{privacySnapshot.description.trim()}</p>
          ) : null}
          {policyRows.length > 0 ? (
            <ul className="admin-quotation-legal-summary__list">
              {policyRows.map((row, index) => (
                <li
                  key={`${row.line}-${index}`}
                  className="admin-quotation-legal-summary__item"
                >
                  <span className="admin-quotation-legal-summary__item-body">{row.line}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </section>
  );
}