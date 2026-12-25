"use client";

import { useParams, useSearchParams } from "next/navigation";
import {
  CategoryRecordPanel,
  type CategoryCatalog,
} from "@/features/admin/products/categories/components/category-record-panel";
import { adminRecordModeFromSearchParam } from "@/types/admin-record.types";

interface CategoryRecordRouteProps {
  catalog: CategoryCatalog;
}

export function CategoryRecordRoute({ catalog }: CategoryRecordRouteProps) {
  const params = useParams();
  const searchParams = useSearchParams();
  const categoryId = typeof params.categoryId === "string" ? params.categoryId : undefined;
  const mode = adminRecordModeFromSearchParam(searchParams.get("mode"));

  return (
    <CategoryRecordPanel
      key={`${catalog}-${categoryId ?? "new"}-${mode}`}
      catalog={catalog}
      mode={mode}
      categoryId={categoryId}
    />
  );
}