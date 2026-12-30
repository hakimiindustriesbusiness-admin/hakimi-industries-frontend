"use client";

import { useParams, useSearchParams } from "next/navigation";
import { CompanyContentRecordPanel } from "@/features/admin/company-content/components/company-content-record-panel";
import type { CompanyContentVariant } from "@/features/admin/company-content/types/company-content.types";
import { adminRecordModeFromSearchParam } from "@/types/admin-record.types";

export function CompanyContentRecordRoute({ variant }: { variant: CompanyContentVariant }) {
  const params = useParams();
  const searchParams = useSearchParams();
  const contentId = typeof params.contentId === "string" ? params.contentId : undefined;
  const mode = adminRecordModeFromSearchParam(searchParams.get("mode"));

  return (
    <CompanyContentRecordPanel
      key={`company-content-${variant}-${contentId ?? "detail"}-${mode}`}
      mode={mode}
      variant={variant}
      contentId={contentId}
    />
  );
}
