"use client";

import { useParams, useSearchParams } from "next/navigation";
import { WebsiteMediaRecordPanel } from "@/features/admin/media-management/website-media/components/website-media-record-panel";
import { adminRecordModeFromSearchParam } from "@/types/admin-record.types";

export function WebsiteMediaRecordRoute() {
  const params = useParams();
  const searchParams = useSearchParams();
  const websiteMediaId =
    typeof params.websiteMediaId === "string" ? params.websiteMediaId : undefined;
  const mode = adminRecordModeFromSearchParam(searchParams.get("mode"));

  return (
    <WebsiteMediaRecordPanel
      key={`website-media-${websiteMediaId ?? "detail"}-${mode}`}
      mode={mode}
      websiteMediaId={websiteMediaId}
    />
  );
}