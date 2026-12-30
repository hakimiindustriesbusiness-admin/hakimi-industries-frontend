"use client";

import { useParams, useSearchParams } from "next/navigation";
import { BusinessCategoryRecordPanel } from "@/features/admin/contact-management/business-categories/components/business-category-record-panel";
import { adminRecordModeFromSearchParam } from "@/types/admin-record.types";

export function BusinessCategoryRecordRoute() {
  const params = useParams();
  const searchParams = useSearchParams();
  const categoryId = typeof params.categoryId === "string" ? params.categoryId : undefined;
  const mode = adminRecordModeFromSearchParam(searchParams.get("mode"));

  return (
    <BusinessCategoryRecordPanel
      key={`business-category-${categoryId ?? "detail"}-${mode}`}
      mode={mode}
      categoryId={categoryId}
    />
  );
}