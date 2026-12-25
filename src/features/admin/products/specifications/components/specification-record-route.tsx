"use client";

import { useParams, useSearchParams } from "next/navigation";
import { SpecificationRecordPanel } from "@/features/admin/products/specifications/components/specification-record-panel";
import { adminRecordModeFromSearchParam } from "@/types/admin-record.types";

export function SpecificationRecordRoute() {
  const params = useParams();
  const searchParams = useSearchParams();
  const specificationId =
    typeof params.specificationId === "string" ? params.specificationId : undefined;
  const mode = adminRecordModeFromSearchParam(searchParams.get("mode"));

  return (
    <SpecificationRecordPanel
      key={`specification-${specificationId ?? "new"}-${mode}`}
      mode={mode}
      specificationId={specificationId}
    />
  );
}