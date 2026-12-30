"use client";

import type {
  CompanyContentPolicyEntry,
  CompanyContentTermEntry,
} from "@/features/admin/company-content/types/company-content.types";
import {
  policyDisplayText,
  termDisplayText,
} from "@/features/admin/company-content/utils/company-content-display";

interface TermsViewListProps {
  variant: "terms";
  rows: CompanyContentTermEntry[];
}

interface PoliciesViewListProps {
  variant: "policies";
  rows: CompanyContentPolicyEntry[];
}

type CompanyContentEntriesViewTableProps = TermsViewListProps | PoliciesViewListProps;

export function CompanyContentEntriesViewTable(props: CompanyContentEntriesViewTableProps) {
  if (!props.rows.length) return null;

  const isTerms = props.variant === "terms";
  const sorted = [...props.rows].sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <ul className="admin-company-content-entries-bullet-list admin-company-content-entries-bullet-list--view">
      {sorted.map((row, index) => {
        const line = isTerms
          ? termDisplayText(row as CompanyContentTermEntry)
          : policyDisplayText(row as CompanyContentPolicyEntry);
        return (
          <li
            key={row._id ?? `${props.variant}-${index}`}
            className={[
              "admin-company-content-entries-bullet-list__item",
              row.isVisible ? "" : "admin-company-content-entries-bullet-list__item--hidden",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            <span className="admin-company-content-entries-bullet-list__body whitespace-pre-line break-words">
              {line}
            </span>
          </li>
        );
      })}
    </ul>
  );
}