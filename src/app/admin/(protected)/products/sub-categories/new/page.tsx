import { Suspense } from "react";
import type { Metadata } from "next";
import { CategoryRecordPanel } from "@/features/admin/products/categories/components/category-record-panel";

export const metadata: Metadata = {
  title: "Create subcategory",
};

export default function NewSubCategoryPage() {
  return (
    <Suspense fallback={null}>
      <CategoryRecordPanel key="sub-create" catalog="sub" mode="create" />
    </Suspense>
  );
}