"use client";

import { useParams, useSearchParams } from "next/navigation";
import { BusinessContactRecordPanel } from "@/features/admin/contact-management/business-contacts/components/business-contact-record-panel";
import { adminRecordModeFromSearchParam } from "@/types/admin-record.types";

export function BusinessContactRecordRoute() {
  const params = useParams();
  const searchParams = useSearchParams();
  const contactId = typeof params.contactId === "string" ? params.contactId : undefined;
  const mode = adminRecordModeFromSearchParam(searchParams.get("mode"));

  return (
    <BusinessContactRecordPanel
      key={`business-contact-${contactId ?? "detail"}-${mode}`}
      mode={mode}
      contactId={contactId}
    />
  );
}