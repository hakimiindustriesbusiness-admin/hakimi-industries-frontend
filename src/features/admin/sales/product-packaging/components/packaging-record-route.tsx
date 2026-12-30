"use client";

import { useParams, useSearchParams } from "next/navigation";
import { PackagingRecordPanel } from "@/features/admin/sales/product-packaging/components/packaging-record-panel";
import { adminRecordModeFromSearchParam } from "@/types/admin-record.types";

export function PackagingRecordRoute() {
  const params = useParams();
  const searchParams = useSearchParams();
  const packagingId =
    typeof params.packagingId === "string" ? params.packagingId : undefined;
  const mode = adminRecordModeFromSearchParam(searchParams.get("mode"));

  return (
    <PackagingRecordPanel
      key={`packaging-${packagingId ?? "new"}-${mode}`}
      mode={mode}
      packagingId={packagingId}
    />
  );
}