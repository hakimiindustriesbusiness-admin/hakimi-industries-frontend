import { Suspense } from "react";
import type { Metadata } from "next";
import { CategoryRecordPanel } from "@/features/admin/products/categories/components/category-record-panel";

export const metadata: Metadata = {
  title: "Create category",
};

export default function NewCategoryPage() {
  return (
    <Suspense fallback={null}>
      <CategoryRecordPanel key="main-create" catalog="main" mode="create" />
    </Suspense>
  );
}