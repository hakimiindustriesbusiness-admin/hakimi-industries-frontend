"use client";

import { useParams, useSearchParams } from "next/navigation";
import { EnquiryRecordPanel } from "@/features/admin/sales/enquiries/components/enquiry-record-panel";
import { adminRecordModeFromSearchParam } from "@/types/admin-record.types";

export function EnquiryRecordRoute() {
  const params = useParams();
  const searchParams = useSearchParams();
  const enquiryId = typeof params.enquiryId === "string" ? params.enquiryId : undefined;
  const mode = adminRecordModeFromSearchParam(searchParams.get("mode"));

  return (
    <EnquiryRecordPanel
      key={`enquiry-${enquiryId ?? "new"}-${mode}`}
      mode={mode}
      enquiryId={enquiryId}
    />
  );
}