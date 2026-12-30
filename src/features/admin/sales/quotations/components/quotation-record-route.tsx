"use client";

import { useParams, useSearchParams } from "next/navigation";
import { QuotationRecordPanel } from "@/features/admin/sales/quotations/components/quotation-record-panel";
import type { AdminRecordMode } from "@/types/admin-record.types";
import { adminRecordModeFromSearchParam } from "@/types/admin-record.types";

interface QuotationRecordRouteProps {
  mode?: AdminRecordMode;
}

export function QuotationRecordRoute({ mode: modeOverride }: QuotationRecordRouteProps = {}) {
  const params = useParams();
  const searchParams = useSearchParams();
  const quotationId =
    typeof params.quotationId === "string" ? params.quotationId : undefined;
  const mode: AdminRecordMode =
    modeOverride ??
    (quotationId ? adminRecordModeFromSearchParam(searchParams.get("mode")) : "create");

  return (
    <QuotationRecordPanel
      key={`quotation-${quotationId ?? "new"}-${mode}`}
      mode={mode}
      quotationId={quotationId}
    />
  );
}