"use client";

import { useParams, useSearchParams } from "next/navigation";
import { VariantRecordPanel } from "@/features/admin/products/variants/components/variant-record-panel";
import { adminRecordModeFromSearchParam } from "@/types/admin-record.types";

export function VariantRecordRoute() {
  const params = useParams();
  const searchParams = useSearchParams();
  const variantId = typeof params.variantId === "string" ? params.variantId : undefined;
  const productId = searchParams.get("productId") ?? undefined;
  const mode = adminRecordModeFromSearchParam(searchParams.get("mode"));

  return (
    <VariantRecordPanel
      key={`variant-${variantId ?? "new"}-${productId ?? ""}-${mode}`}
      mode={mode}
      variantId={variantId}
      productId={productId}
    />
  );
}