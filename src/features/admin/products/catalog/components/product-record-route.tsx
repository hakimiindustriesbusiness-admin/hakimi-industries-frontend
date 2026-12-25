"use client";

import { useParams, useSearchParams } from "next/navigation";
import { ProductRecordPanel } from "@/features/admin/products/catalog/components/product-record-panel";
import { adminRecordModeFromSearchParam } from "@/types/admin-record.types";

export function ProductRecordRoute() {
  const params = useParams();
  const searchParams = useSearchParams();
  const productId = typeof params.productId === "string" ? params.productId : undefined;
  const mode = adminRecordModeFromSearchParam(searchParams.get("mode"));

  return (
    <ProductRecordPanel
      key={`product-${productId ?? "new"}-${mode}`}
      mode={mode}
      productId={productId}
    />
  );
}